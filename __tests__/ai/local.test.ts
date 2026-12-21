import { describe, expect, it, vi } from 'vitest';
import { lookupFigures } from '../../src/lib/ai/figures';
import { advisorSnapshot } from '../../src/lib/ai/snapshot';
import { chatRequest, recentTurns } from '../../src/lib/ai/chat-input';
import { localStream } from '../../src/lib/ai/local-stream';
import { summarizePlan } from '../../src/lib/financial-engine/summary';

describe('local advisor', () => {
  const plan = {
    profile: { monthlyIncome: 8300, currency: 'USD', occupation: 'private job' },
    bankAccounts: [{ balance: 830, name: 'private account' }],
    assets: [{ value: 830, category: 'INVESTMENT' }], liabilities: [{ amount: 83 }],
    budgets: [{ category: 'Food', limit: 4150 }],
    goals: [
      { name: 'Reserve', status: 'ACTIVE', targetAmount: 8300, currentAmount: 4150 },
      { name: 'private goal', status: 'PAUSED', targetAmount: 8300, currentAmount: 0 },
    ],
  };
  it('uses dashboard math, isolates actuals and omits private fields', () => {
    const text = advisorSnapshot(plan, { Income: 830, Expenses: 1660 });
    const result = text;
    expect(JSON.stringify(text)).not.toContain('private');
    expect(result.netWorth).toBe('$19');
    expect(result.recordedThisMonth).toMatchObject({ expenses: '$20', savingsRate: '-100.0%' });
    expect(result.monthlyPlan).toMatchObject({ income: '$100', budget: '$50' });
    expect(result.healthScore).toBe(summarizePlan(plan).healthScore.score + '/100');
    expect(result.recentActiveGoals).toHaveLength(1);
    expect(result.recentActiveGoals[0].monthsIfAllPotentialSavingsGoHere).toBe(1);
  });
  it('reports the budget instead of planned income for direct lookups', () => {
    const snapshot = advisorSnapshot(plan, { Income: 0, Expenses: 830 });
    const answer = lookupFigures('What is my net worth and my total planned monthly budget? Give just these two values.', snapshot);
    expect(answer).toContain('$19');
    expect(answer).toContain('$50');
    expect(answer).not.toContain('$100');
    expect(lookupFigures('How much did I spend this month?', snapshot)).toContain('$10');
    expect(lookupFigures('How can I improve my budget?', snapshot)).toBeUndefined();
    expect(lookupFigures('What was my income last month?', snapshot)).toBeUndefined();
  });
  it('marks missing income and budget as unknown', () => {
    const snapshot = advisorSnapshot({ ...plan, budgets: [] }, { Income: 0, Expenses: 0 });
    expect(snapshot.monthsOfBudgetCovered).toBeNull();
    expect(snapshot.recordedThisMonth.savingsRate).toBeNull();
  });
  it('requires a user question and drops old turns before sending a long question', () => {
    const assistant = { role: 'assistant' as const, content: 'a'.repeat(1500) };
    const question = { role: 'user' as const, content: 'q'.repeat(1900) };
    expect(chatRequest.safeParse({ messages: [assistant] }).success).toBe(false);
    expect(chatRequest.safeParse({ messages: [question] }).success).toBe(true);
    expect(recentTurns([question, assistant, question])).toEqual([question]);
  });
  it('blocks overlapping generations and recovers after cancellation and failure', async () => {
    const ctrl = new AbortController();
    const cancel = vi.fn();
    const start = async () => new ReadableStream<Uint8Array>({ cancel });
    const response = await localStream(start, ctrl.signal);
    await expect(localStream(start, ctrl.signal)).rejects.toMatchObject({ status: 429 });
    await response.cancel();
    await vi.waitFor(() => expect(cancel).toHaveBeenCalledOnce());
    const fail = async () => { throw new Error('offline'); };
    await expect(localStream(fail, ctrl.signal)).rejects.toThrow('offline');
    await expect(localStream(fail, ctrl.signal)).rejects.toThrow('offline');
  });
});
