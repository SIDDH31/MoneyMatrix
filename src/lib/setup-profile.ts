import { Types } from 'mongoose';
import { accounts } from './mongodb';
import { Profile, BankAccount, Asset, Liability, FinancialGoal, Budget, RiskProfile } from './models';
import type { OnboardingData } from './validations/onboarding';
import { calculateRiskScore } from './utils/risk-calculator';

// Standalone MongoDB has no multi-document transactions. Reserve IDs for this
// account's initial records so an interrupted setup can be retried safely.
const recordKeys = ['bank', 'investments', 'savings', 'assets', 'debt', 'goal'] as const;
type InitialIds = Record<typeof recordKeys[number], Types.ObjectId>;

export async function setupProfile(userId: string, data: OnboardingData) {
  const users = await accounts();
  const _id = new Types.ObjectId(userId);
  const lease = new Types.ObjectId();
  const locked = await users.findOneAndUpdate(
    { _id, $or: [{ setupUntil: { $exists: false } }, { setupUntil: { $lt: new Date() } }] },
    { $set: { setupLease: lease, setupUntil: new Date(Date.now() + 180_000) } },
    { projection: { setupIds: 1 }, returnDocument: 'after' },
  );
  if (!locked) return { error: 'Setup is already in progress. Please try again shortly.' };

  let complete = false;
  try {
    if (await Profile.exists({ userId })) {
      complete = true;
      return;
    }
    const ids: InitialIds = locked.setupIds ??
      Object.fromEntries(recordKeys.map(key => [key, new Types.ObjectId()]));
    if (!locked.setupIds) {
      const reserved = await users.updateOne({ _id, setupLease: lease }, { $set: { setupIds: ids } });
      if (!reserved.matchedCount) throw new Error('Setup reservation expired');
    }

    const { basicInfo, income, expenses, financialPosition: funds, initialGoal, riskQuiz } = data;
    const options = { upsert: true, runValidators: true };
    if (funds.bankBalance > 0) {
      await BankAccount.updateOne({ _id: ids.bank, userId }, { $set: {
        name: 'Main Account', type: 'CHECKING', balance: funds.bankBalance,
      } }, options);
    } else if (locked.setupIds) {
      await BankAccount.deleteOne({ _id: ids.bank, userId });
    }

    const assets = [
      ['investments', 'Investments', 'INVESTMENT'],
      ['savings', 'Savings', 'CASH_EQUIVALENT'],
      ['assets', 'Other Assets', 'OTHER'],
    ] as const;
    for (const [key, name, category] of assets) {
      const filter = { _id: ids[key], userId };
      if (funds[key] > 0) {
        await Asset.updateOne(filter, { $set: { name, category, value: funds[key] } }, options);
      } else if (locked.setupIds) {
        await Asset.deleteOne(filter);
      }
    }
    if (funds.liabilities > 0) {
      await Liability.updateOne({ _id: ids.debt, userId }, { $set: {
        name: 'General Debt', category: 'OTHER', amount: funds.liabilities,
      } }, options);
    } else if (locked.setupIds) {
      await Liability.deleteOne({ _id: ids.debt, userId });
    }

    if (initialGoal) {
      const { goalName, currentAmount, targetAmount } = initialGoal;
      await FinancialGoal.updateOne({ _id: ids.goal, userId }, { $set: {
        name: goalName, targetAmount, currentAmount, priority: 'HIGH',
        status: currentAmount >= targetAmount ? 'COMPLETED' : 'ACTIVE',
      } }, options);
    } else if (locked.setupIds) {
      await FinancialGoal.deleteOne({ _id: ids.goal, userId });
    }

    await Budget.bulkWrite(Object.entries(expenses).map(([key, limit]) => ({
      updateOne: {
        filter: { userId, category: key[0].toUpperCase() + key.slice(1), period: 'MONTHLY' },
        update: { $set: { limit, isActive: limit > 0 } },
        upsert: true,
      },
    })));
    await RiskProfile.updateOne({ userId }, { $set: {
      riskTolerance: calculateRiskScore(riskQuiz).tolerance, answers: riskQuiz,
    } }, options);

    // The dashboard and onboarding routes use the profile as the completion marker.
    await Profile.create({ userId, ...basicInfo, ...income, currency: 'INR' });
    complete = true;
  } finally {
    await users.updateOne({ _id, setupLease: lease }, {
      $unset: { setupLease: '', setupUntil: '', ...(complete ? { setupIds: '' } : {}) },
    });
  }
}
