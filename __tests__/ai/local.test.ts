import { describe, expect, it } from 'vitest';
import { lookupFigures } from '../../src/lib/ai/figures';
import { advisorSnapshot } from '../../src/lib/ai/snapshot';
import { chatRequest, educationMessages, canShareQuestion, readChatBody } from '../../src/lib/ai/chat-input';
import { summarizePlan } from '../../src/lib/financial-engine/summary';

describe('dashboard and cloud separation', () => {
  const plan = {
    profile: { monthlyIncome: 9284, currency: 'USD', occupation: 'private job' },
    bankAccounts: [{ balance: 928.4000000000001, name: 'private account' }],
    assets: [{ value: 928.4000000000001, category: 'INVESTMENT' }], liabilities: [{ amount: 92.84 }],
    budgets: [{ category: 'Food', limit: 4642 }],
    goals: [
      { name: 'Reserve', status: 'ACTIVE', targetAmount: 9284, currentAmount: 4642 },
      { name: 'private goal', status: 'PAUSED', targetAmount: 9284, currentAmount: 0 },
    ],
  };
  it('uses dashboard math, isolates actuals and omits private fields', () => {
    const text = advisorSnapshot(plan, { Income: 928.4000000000001, Expenses: 1856.8000000000002 });
    const result = text;
    expect(JSON.stringify(text)).not.toContain('private');
    expect(result.netWorth).toBe('$19');
    expect(result.recordedThisMonth).toMatchObject({ expenses: '$20', savingsRate: '-100.0%' });
    expect(result.monthlyPlan).toMatchObject({ income: '$100', budget: '$50' });
    expect(result.monthsOfBudgetCovered).toBe(summarizePlan(plan).coverage);
    expect(lookupFigures('How many months of expenses do my savings cover?', result)).toContain('0.2');
    expect(result.recentActiveGoals).toHaveLength(1);
    expect(result.recentActiveGoals[0].monthsIfAllPotentialSavingsGoHere).toBe(1);
  });
  it('reports the budget instead of planned income for direct lookups', () => {
    const snapshot = advisorSnapshot(plan, { Income: 0, Expenses: 928.4000000000001 });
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
  it('requires a user question and sends only the new general question', () => {
    const assistant = { role: 'assistant' as const, content: 'a'.repeat(1500) };
    const question = { role: 'user' as const, content: 'q'.repeat(1900) };
    expect(chatRequest.safeParse({ messages: [assistant] }).success).toBe(false);
    expect(chatRequest.safeParse({ messages: [question] }).success).toBe(true);
    const prompt = educationMessages('Explain budgeting');
    expect(prompt.map(m => m.role)).toEqual(['system', 'user']);
    expect(prompt[1].content).toBe('Explain budgeting');
    expect(canShareQuestion('What is compound interest?')).toBe(true);
    for (const text of ['My balance is ₹500', 'my name is Sam', 'id@example.com', 'OTP', '1'.repeat(1100)]) {
      expect(canShareQuestion(text)).toBe(false);
    }
  });
  it('reads UTF-8 chat, rejects malformed JSON and bounds the bytes read before parsing', async () => {
    const request = (body: string) => new Request('http://localhost/api/chat', { method: 'POST', body });
    expect(await readChatBody(request('{"amount":"₹12"}'))).toEqual({ amount: '₹12' });
    expect(await readChatBody(request('{'))).toBeNull();
    expect(await readChatBody(request(JSON.stringify('₹'.repeat(110000))))).toBeUndefined();
  });
});
