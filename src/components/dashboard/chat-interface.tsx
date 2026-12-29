'use client';

import { Bot, User, Send, Trash2, AlertCircle, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

const SUGGESTED_QUESTIONS = [
  "How does compound interest work?",
  "How many months of expenses do my savings cover?",
  "What does diversification mean?",
  "What is my net worth and monthly budget?",
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

let idCounter = 0;
const newId = () => `${Date.now()}-${idCounter++}`;

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<{ provider: string }>();
  const [approval, setApproval] = useState<{ text: string; provider: string }>();
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const check = async () => {
      const res = await fetch('/api/chat', { signal: ctrl.signal, cache: 'no-store' });
      if (res.ok) setStatus(await res.json());
    };
    void check().catch(() => {});
    return () => ctrl.abort();
  }, []);

  // Auto-scroll to bottom as tokens stream in
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Abort any in-flight request when the panel unmounts
  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = useCallback(
    async (text: string, consent?: string) => {
      const content = text.trim();
      if (!content || isLoading) return;

      const userMessage: Message = { id: newId(), role: 'user', content };
      const assistantId = newId();
      setApproval(undefined);
      const history = [...messages, userMessage];

      setMessages([...history, { id: assistantId, role: 'assistant', content: '' }]);
      setInput('');
      setError(null);
      setIsLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content }], consent,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          if (res.status === 409 && data?.consentRequired) {
            if (controller.signal.aborted) return;
            setMessages(messages);
            setInput(content);
            setApproval({ text: content, provider: data.provider });
            return;
          }
          throw new Error(data?.error ?? 'Failed to get a response. Please try again.');
        }

        const source = res.headers.get('X-AI-Provider');
        if (source && source !== 'dashboard') setStatus({ provider: source });
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let reply = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: source === 'dashboard' ? reply : '**AI explanation**\n\n' + reply } : m)));
        }

        if (!reply.trim()) {
          throw new Error('The AI returned an empty response. Please try again.');
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          // User pressed stop: keep whatever streamed so far, drop an empty bubble
          setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content));
        } else {
          setError((err as Error).message);
          setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content));
        }
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [isLoading, messages]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const clearChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setApproval(undefined);
    setInput('');
    setError(null);
  };

  const lastMessage = messages[messages.length - 1];
  const waitingForFirstToken = isLoading && lastMessage?.role === 'assistant' && !lastMessage.content;

  return (
    <div className="flex flex-col h-full min-h-0 w-full max-w-md mx-auto bg-card border rounded-xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">AI Financial Advisor</h3>
            <p className="text-xs text-muted-foreground" role="status">
              {!status ? 'MoneyMatrix' : status.provider === 'dashboard' ? 'Dashboard figures only' : status.provider === 'gemini'
                ? 'Google Gemini · Cloud' : 'External AI · ' + status.provider}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={clearChat} title="Clear conversation">
          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !error && !approval ? (
          <div className="flex flex-col items-center justify-center min-h-full text-center space-y-6">
            <div className="bg-primary/5 p-4 rounded-full">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">How can I help you today?</h4>
              <p className="text-sm text-muted-foreground max-w-[250px]">
                Look up dashboard figures privately or ask a general question. Cloud answers require permission each time.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-[300px]">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="text-xs bg-muted hover:bg-primary/10 hover:text-primary text-muted-foreground px-3 py-1.5 rounded-full transition-colors border text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages
              .filter((m) => m.content)
              .map((m) => (
                <div
                  key={m.id}
                  className={cn('flex gap-3 max-w-[85%]', m.role === 'user' ? 'ml-auto flex-row-reverse' : '')}
                >
                  <div
                    className={cn(
                      'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                      m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                    )}
                  >
                    {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div
                    className={cn(
                      'rounded-2xl px-4 py-3 text-sm',
                      m.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-none'
                        : 'bg-muted text-foreground rounded-tl-none prose prose-sm dark:prose-invert'
                    )}
                  >
                    {m.role === 'user' ? m.content : <ReactMarkdown disallowedElements={['img', 'a']} unwrapDisallowed>{m.content}</ReactMarkdown>}
                  </div>
                </div>
              ))}

            {waitingForFirstToken && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="rounded-2xl rounded-tl-none px-4 py-3 bg-muted text-foreground flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="flex items-start gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg mt-4">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t">
        {approval && (
          <div className="mb-3 space-y-2 rounded-xl border bg-muted/40 p-3 text-xs" role="group" aria-label="Cloud permission">
            <strong>Share this question with {approval.provider === 'gemini' ? 'Google Gemini' : approval.provider}?</strong>
            <p>Only this question is shared from your chat. Leave out personal or financial details. The provider may retain or review prompts. You must be 18 or older.</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={() => void sendMessage(approval.text, approval.provider)}>Send to cloud</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setApproval(undefined)}>Cancel</Button>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => { setApproval(undefined); setInput(e.target.value); }}
            aria-label="Your question" placeholder="Ask about your finances..."
            className="flex-1 rounded-full px-4"
            disabled={isLoading}
            maxLength={1000}
          />
          {isLoading ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="rounded-full shrink-0"
              onClick={() => abortRef.current?.abort()}
              title="Stop generating"
            >
              <Square className="w-4 h-4" />
            </Button>
          ) : (
            <Button aria-label="Send message" type="submit" size="icon" className="rounded-full shrink-0" disabled={!input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          )}
        </form>
        <p className="text-[10px] text-muted-foreground text-center mt-3">
          AI can make mistakes. Check figures and sources before acting.
        </p>
      </div>
    </div>
  );
}
