// Server-only. Never send the provider key to the browser.
export type AIProviderName = 'nvidia' | 'gemini' | 'custom';

export interface AIProviderConfig {
  provider: AIProviderName;
  baseURL: string;
  apiKey?: string;
  model: string;
  /** Tried in order when the main model is overloaded or unavailable. */
  fallbackModels?: string[];
}

const DEFAULTS: Record<Exclude<AIProviderName, 'custom'>, { baseURL: string; model: string }> = {
  nvidia: {
    baseURL: 'https://integrate.api.nvidia.com/v1',
    model: 'meta/llama-3.1-70b-instruct',
  },
  gemini: {
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-3.5-flash-lite',
  },
};

/** Backup models used when the main one is overloaded (HTTP 429/5xx). */
const FALLBACKS: Record<Exclude<AIProviderName, 'custom'>, string[]> = {
  nvidia: ['meta/llama-3.1-8b-instruct'],
  gemini: [],
};

/** How long to wait for the provider to start responding before trying the next model. Streaming itself is not time-limited. */
const CONNECT_TIMEOUT_MS = 25_000;

/** Treat empty strings and copied placeholder values as "not set". */
function clean(value: string | undefined): string {
  const v = (value ?? '').trim().replace(/^["']|["']$/g, '');
  if (!v || /^your[-_]/i.test(v) || v.includes('<')) return '';
  return v;
}

export function getAIConfig(): AIProviderConfig | null {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase() || 'gemini';
  const nvidiaKey = clean(process.env.NVIDIA_API_KEY);
  const geminiKey = clean(process.env.GEMINI_API_KEY);
  const customKey = clean(process.env.AI_API_KEY);
  const customBase = clean(process.env.AI_BASE_URL);
  const modelOverride = clean(process.env.AI_MODEL);

  if (provider === 'nvidia' && nvidiaKey) {
    return { provider, apiKey: nvidiaKey, baseURL: DEFAULTS.nvidia.baseURL, model: modelOverride || DEFAULTS.nvidia.model, fallbackModels: modelOverride ? [] : FALLBACKS.nvidia };
  }
  if (provider === 'gemini' && geminiKey) {
    return { provider, apiKey: geminiKey, baseURL: DEFAULTS.gemini.baseURL, model: modelOverride || DEFAULTS.gemini.model, fallbackModels: modelOverride ? [] : FALLBACKS.gemini };
  }
  if (provider === 'custom' && customKey && customBase.startsWith('https://')) {
    return { provider, apiKey: customKey, baseURL: customBase.replace(/\/+$/, ''), model: modelOverride || 'gpt-4o-mini' };
  }
  return null;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class AIProviderError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'AIProviderError';
    this.status = status;
  }
}

/** Map an upstream HTTP failure to a message that is safe and useful to show the user. */
function describeUpstreamError(status: number): string {
  if (status === 401 || status === 403) return 'AI access is unavailable. Contact the site administrator.';
  if (status === 404) return 'The selected AI model is unavailable.';
  if (status === 429) return 'The AI provider is rate-limiting requests or your free credits ran out. Try again in a minute.';
  if (status >= 500) return 'The AI provider is having problems right now. Please try again shortly.';
  return `The AI provider returned an error (HTTP ${status}).`;
}

/**
 * Call the provider's /chat/completions endpoint with streaming enabled and
 * return a ReadableStream of plain-text tokens (Server-Sent Events are parsed here).
 */
export async function streamChatCompletion(
  config: AIProviderConfig,
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number; signal?: AbortSignal } = {}
): Promise<ReadableStream<Uint8Array>> {
  const deadline = AbortSignal.timeout(60_000);
  const models = [config.model, ...(config.fallbackModels ?? [])];
  let upstream: Response | null = null;
  let lastError: AIProviderError | null = null;

  for (let i = 0; i < models.length; i++) {
    if (options.signal?.aborted) throw new AIProviderError('Request cancelled.', 499);
    if (i > 0) await new Promise((r) => setTimeout(r, 800));

    // Abort only if response headers don't arrive in time; once streaming starts, the timer is cleared.
    const connect = new AbortController();
    const timer = setTimeout(() => connect.abort(), CONNECT_TIMEOUT_MS);
    const signal = AbortSignal.any([deadline, connect.signal, ...(options.signal ? [options.signal] : [])]);

    let res: Response;
    try {
      res = await fetch(`${config.baseURL}/chat/completions`, {
        method: 'POST',
        redirect: 'error',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: models[i],
          messages,
          stream: true,
          temperature: options.temperature ?? 0.2,
          max_tokens: options.maxTokens ?? 800,
          // Gemini 3 models always "think" first; keep it light so the token budget goes to the answer.
          ...(config.provider === 'gemini' ? { reasoning_effort: 'low' } : {}),
        }),
        signal,
      });
    } catch {
      clearTimeout(timer);
      if (options.signal?.aborted) throw new AIProviderError('Request cancelled.', 499);
      lastError = connect.signal.aborted
        ? new AIProviderError('The AI provider took too long to respond. Please try again.', 504)
        : new AIProviderError('Could not reach the AI provider. Check your internet connection.', 502);
      continue;
    }
    clearTimeout(timer);

    if (res.ok && res.body) {
      upstream = res;
      break;
    }

    await res.body?.cancel().catch(() => {});
    lastError = new AIProviderError(describeUpstreamError(res.status), res.status);

    // Only overloads and outages are worth retrying on another model; bad keys and bad requests are not.
    if (!(res.status === 429 || res.status >= 500)) break;
  }

  if (!upstream?.body) {
    throw lastError ?? new AIProviderError('The AI provider returned no response.', 502);
  }

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = upstream.body.getReader();
  let buffer = '';

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        if (done) buffer += '\n';
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        let emitted = false;
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') {
            controller.close();
            await reader.cancel().catch(() => {});
            return;
          }
          try {
            const json = JSON.parse(data);
            const choice = json?.choices?.[0];
            const token: string | undefined = choice?.delta?.content;
            if (token) {
              controller.enqueue(encoder.encode(token));
              emitted = true;
            }
            if (choice?.finish_reason === 'length') {
              // Tell the user instead of silently ending mid-sentence.
              controller.enqueue(encoder.encode('\n\n_(Reply cut short. Ask me to continue.)_'));
              emitted = true;
            }
          } catch {
            // Ignore keep-alive comments and partial frames
          }
        }
        if (done) {
          controller.close();
          return;
        }
        if (emitted) return;
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
