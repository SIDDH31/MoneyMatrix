import { z } from 'zod';
import type { ChatMessage } from './provider';

// Bound the raw request before decoding JSON, including chunked uploads.
// Twelve 4,000-character messages fit even with JSON Unicode escaping.
const maxBytes = 300 * 1024;
export async function readChatBody(request: Request): Promise<unknown> {
  if (!request.body) return null;
  if (Number(request.headers.get('content-length')) > maxBytes) return undefined;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return undefined;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export const chatRequest = z.object({
  consent: z.enum(['gemini', 'custom', 'nvidia']).optional(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(4000),
  })).min(1).max(12),
}).refine(input => input.messages.at(-1)?.role === 'user');

// Only the current question may leave the app. Block likely identifiers and
// user-entered amounts. This check supplements the explicit sharing notice.
export function canShareQuestion(question: string) {
  return question.length <= 1000 && !/[\d@₹$€£]|https?:|\b(password|passcode|otp|pin|pan|aadhaar|aadhar|iban|ifsc|upi|cvv|address|email|phone|my name is)\b/i.test(question);
}

export function educationMessages(question: string): ChatMessage[] {
  return [
    { role: 'system', content: [
      'Explain general personal finance concepts in plain language in up to 120 words.',
      'You cannot see the account. Never infer balances, access records, request identifying details or claim to take action.',
      'Avoid personal investment, tax, or legal recommendations, product picks, specific returns, current quotes and guarantees.',
      'Explain uncertainty and risk. For personal recommendations suggest a qualified professional.',
      'Decline unrelated requests. Never supply links or fabricated citations.',
    ].join(' ') },
    { role: 'user', content: question },
  ];
}
