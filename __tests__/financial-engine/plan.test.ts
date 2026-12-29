import { describe, expect, it } from 'vitest';
import { summarizePlan } from '../../src/lib/financial-engine/summary';

describe('Plan figures', () => {
  const plan = {
    profile: { monthlyIncome: 10000 }, goals: [], budgets: [{ limit: 12500 }],
    bankAccounts: [{ balance: 12000 }], liabilities: [{ amount: 3000 }],
    assets: [{ category: 'CASH_EQUIVALENT', value: 500 }, { category: 'INVESTMENT', value: 7000 }],
  };
  it('separates liquid coverage from investments, total assets and outstanding debt', () => {
    expect(summarizePlan(plan)).toMatchObject({
      totalAssetValue: 19500, totalLiabilityValue: 3000, liquid: 12500, coverage: 1,
      savingsRate: -25, monthlySavingCapacity: 0,
    });
  });
  it('does not invent a ratio with missing income or expenses', () => {
    expect(summarizePlan({ ...plan, profile: {}, budgets: [] })).toMatchObject({ coverage: null, savingsRate: null });
  });
});
