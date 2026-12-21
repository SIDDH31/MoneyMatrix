import { calculateEmergencyFundCoverage, formatCurrency } from '../financial-engine/personal-finance';
import { calculateGoalProgress } from '../financial-engine/goal-planning';
import { type Plan, recordedSavingsRate, summarizePlan } from '../financial-engine/summary';

type SnapshotInput = Omit<Plan, 'profile' | 'goals' | 'budgets'> & {
  profile: Plan['profile'] & { currency: string };
  goals: { name: string; status: string; currentAmount: number; targetAmount: number }[];
  budgets: { category: string; limit: number }[];
};

// Explicit allowlist. Never serialize raw database documents or transaction descriptions.
export function advisorSnapshot(plan: SnapshotInput, actual: { Income: number; Expenses: number }) {
  const s = summarizePlan(plan);
  const currency = plan.profile.currency === 'USD' ? 'USD' : 'INR';
  const money = (amount: number) => formatCurrency(amount, currency);
  const active = plan.goals.filter(g => g.status === 'ACTIVE');
  const liquid = s.totalBankBalance + s.totalSavings;
  return {
    currency,
    recordedThisMonth: {
      income: money(actual.Income), expenses: money(actual.Expenses),
      net: money(actual.Income - actual.Expenses),
      savingsRate: recordedSavingsRate(actual.Income, actual.Expenses),
    },
    monthlyPlan: {
      income: money(s.monthlyIncome), budget: money(s.monthlyExpenses),
      potentialSavings: money(s.monthlySavingCapacity),
      largestBudgets: [...plan.budgets].sort((a,b) => b.limit - a.limit).slice(0,3)
        .map(b => [b.category.slice(0,32), money(b.limit)]),
    },
    netWorth: money(s.totalAssetValue - s.totalLiabilityValue),
    assets: money(s.totalAssetValue), debt: money(s.totalLiabilityValue),
    investments: money(s.totalInvestments),
    investmentCount: plan.assets.filter(a => a.category === 'INVESTMENT').length,
    liquidSavings: money(liquid),
    monthsOfBudgetCovered: s.monthlyExpenses > 0 ? calculateEmergencyFundCoverage(liquid, s.monthlyExpenses) : null,
    healthScore: s.healthScore.score + '/100',
    healthFactors: s.healthScore.factors.map(f => [f.name, f.score + '/' + f.maxScore]),
    activeGoalCount: active.length,
    recentActiveGoals: active.slice(0,5).map(g => ({
      name: g.name.slice(0,60), saved: money(g.currentAmount), target: money(g.targetAmount),
      progress: calculateGoalProgress(g.currentAmount, g.targetAmount) + '%',
      monthsIfAllPotentialSavingsGoHere: s.monthlySavingCapacity > 0
        ? Math.ceil(Math.max(0, g.targetAmount - g.currentAmount) / s.monthlySavingCapacity) : null,
    })),
  };
}
