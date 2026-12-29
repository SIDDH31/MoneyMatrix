import { calculateSavingsRate, calculateTotalExpenses, calculateEmergencyFundCoverage } from './personal-finance';

export interface Plan {
  profile: { monthlyIncome?: number; additionalIncome?: number };
  bankAccounts: { balance: number }[];
  assets: { category: string; value: number }[];
  liabilities: { amount: number }[];
  goals: { currentAmount: number; targetAmount: number }[];
  budgets: { limit: number }[];
}

// One calculation for the dashboard and advisor. Monthly estimates come from the plan.
export function summarizePlan({ profile, bankAccounts, assets, liabilities, budgets }: Plan) {
  const totalBankBalance = bankAccounts.reduce((sum, a) => sum + a.balance, 0);
  const totalInvestments = assets
    .filter((a) => a.category === 'INVESTMENT')
    .reduce((sum, a) => sum + a.value, 0);
  const totalSavings = assets
    .filter((a) => a.category === 'CASH_EQUIVALENT')
    .reduce((sum, a) => sum + a.value, 0);
  const totalOtherAssets = assets
    .filter((a) => !['INVESTMENT', 'CASH_EQUIVALENT'].includes(a.category))
    .reduce((sum, a) => sum + a.value, 0);
  const totalAssetValue = totalBankBalance + assets.reduce((sum, a) => sum + a.value, 0);
  const totalLiabilityValue = liabilities.reduce((sum, l) => sum + l.amount, 0);

  const monthlyIncome = (profile.monthlyIncome ?? 0) + (profile.additionalIncome ?? 0);
  const monthlyExpenses = calculateTotalExpenses(budgets);
  const savingsRate = calculateSavingsRate(monthlyIncome, monthlyExpenses);
  const monthlySavingCapacity = Math.max(0, monthlyIncome - monthlyExpenses);

  const liquid = totalSavings + totalBankBalance;
  const coverage = calculateEmergencyFundCoverage(liquid, monthlyExpenses);

  return {
    totalBankBalance, totalInvestments, totalSavings, totalOtherAssets, totalAssetValue,
    totalLiabilityValue, monthlyIncome, monthlyExpenses, savingsRate, monthlySavingCapacity,
    coverage, liquid,
  };
}

export function recordedSavingsRate(income: number, expenses: number) {
  return income > 0 ? (((income - expenses) / income) * 100).toFixed(1) + '%' : null;
}
