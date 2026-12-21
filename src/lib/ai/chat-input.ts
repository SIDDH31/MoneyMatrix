import { z } from 'zod';
import type { ChatMessage } from './provider';

export const chatRequest = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(4000),
  })).min(1).max(12),
}).refine(input => input.messages.at(-1)?.role === 'user');

// Keep the current question intact and drop old turns before filling Qwen's 4096-token window.
export function recentTurns(messages: ChatMessage[]) {
  let remaining = 3200;
  let start = messages.length - 1;
  remaining -= messages[start].content.length;
  while (start > 0 && remaining >= messages[start - 1].content.length) {
    remaining -= messages[--start].content.length;
  }
  if (messages[start].role === 'assistant') start++;
  return messages.slice(start);
}
