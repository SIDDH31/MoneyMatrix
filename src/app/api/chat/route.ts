import { auth } from '@/lib/auth';
import { buildFinancialContext } from '@/lib/ai/financial-context';
import { AIProviderError, getAIConfig, streamChatCompletion } from '@/lib/ai/provider';
import { canShareQuestion, chatRequest, educationMessages, readChatBody } from '@/lib/ai/chat-input';
import { lookupFigures } from '@/lib/ai/figures';
import { reserveQuestion } from '@/lib/ai/quota';

export const runtime = 'nodejs';
export const maxDuration = 120;

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET() {
  if (!(await auth())?.user?.id) return jsonError('Sign in first.', 401);
  const config = getAIConfig();
  return Response.json({ provider: config?.provider ?? 'dashboard' }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  const userId = (await auth())?.user?.id;
  if (!userId) return jsonError('Please sign in to use the AI advisor.', 401);
  const config = getAIConfig();
  const body = await readChatBody(req);
  if (body === undefined) return jsonError('Conversation too large. Clear the chat and try again.', 413);
  const parsed = chatRequest.safeParse(body);
  if (!parsed.success) return jsonError('Please send a question of up to 4,000 characters.', 400);
  const turns = parsed.data.messages;
  const question = turns[turns.length - 1].content;
  try {
    const context = await buildFinancialContext(userId);
    if (!context) return jsonError('Finish setting up your profile first.', 409);
    const figures = lookupFigures(question, context.snapshot);
    const headers = {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'private, no-store, no-transform',
      'X-AI-Provider': figures ? 'dashboard' : config?.provider ?? 'dashboard',
    };
    if (figures) return new Response(figures, { headers });
    if (!config) return jsonError('Only dashboard figures are available. Check the AI provider configuration.', 503);
    if (!context.adult) return jsonError('Cloud explanations require an age of 18 or over in Settings.', 403);
    if (!canShareQuestion(question)) return jsonError('Ask a general question without amounts, numbers, links or personal details (1,000 characters maximum).', 400);
    if (parsed.data.consent !== config.provider) {
      return Response.json({ provider: config.provider, consentRequired: true }, { status: 409, headers: { 'Cache-Control': 'no-store' } });
    }
    if (!await reserveQuestion(userId)) return jsonError('Cloud question limit reached (5 per minute, 50 per UTC day). Dashboard lookups still work.', 429);
    const stream = await streamChatCompletion(config, educationMessages(question), { signal: req.signal });
    return new Response(stream, { headers });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return jsonError(error.message, [429, 499, 503, 504].includes(error.status) ? error.status : 502);
    }
    console.error('[advisor]', error instanceof Error ? error.name : 'Unknown error');
    return jsonError('Could not load your financial summary. Please try again.', 500);
  }
}
