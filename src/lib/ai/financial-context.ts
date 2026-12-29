import { connectDB } from '@/lib/mongoose';
import { Profile, BankAccount, Asset, Liability, FinancialGoal, Budget } from '@/lib/models';
import { cashHistory } from '@/lib/cash-history';
import { advisorSnapshot } from './snapshot';

export async function buildFinancialContext(userId: string) {
  await connectDB();
  const [profile, bankAccounts, assets, liabilities, goals, budgets, [actual]] = await Promise.all([
    Profile.findOne({ userId }).select('currency monthlyIncome additionalIncome age').lean(),
    BankAccount.find({ userId, isActive: true }).select('balance').lean(),
    Asset.find({ userId }).select('category value').lean(),
    Liability.find({ userId }).select('amount').lean(),
    FinancialGoal.find({ userId }).sort({ createdAt: -1 }).select('name status currentAmount targetAmount').lean(),
    Budget.find({ userId, isActive: true, period: 'MONTHLY' }).select('category limit').lean(),
    cashHistory(userId, new Date(), 1),
  ]);
  if (!profile) return null;
  return { adult: (profile.age ?? 0) >= 18, snapshot: advisorSnapshot({ profile, bankAccounts, assets, liabilities, goals, budgets }, actual) };
}
