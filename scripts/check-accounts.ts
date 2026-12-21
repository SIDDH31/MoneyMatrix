import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createAccount, getUserByEmail } from '../src/lib/mongodb';
import { setupProfile } from '../src/lib/setup-profile';
import { onboardingSchema } from '../src/lib/validations/onboarding';
import { Asset, BankAccount, Budget, FinancialGoal, Profile, RiskProfile, Transaction } from '../src/lib/models';
import { cashHistory, topExpenses } from '../src/lib/cash-history';

// A fresh database on an ephemeral port. Never load application credentials.
async function run() {
  const server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri('accountchecks');
  try {
    const attempts = await Promise.allSettled([
      createAccount('Example', 'test@example.invalid', 'fixture'),
      createAccount('Example', 'TEST@example.invalid', 'fixture'),
    ]);
    assert.equal(attempts.filter(a => a.status === 'fulfilled').length, 1);
    const user = await getUserByEmail('Test@Example.invalid');
    assert.ok(user);
    const userId = user._id.toString();
    const input = onboardingSchema.parse({
      basicInfo: { age: 25, occupation: 'Designer' },
      income: { monthlyIncome: 30000, incomeType: 'SALARY' },
      expenses: { food: 2500, housing: 8000 },
      financialPosition: { savings: 4000, investments: 2500, bankBalance: 1000 },
      initialGoal: { goalName: 'Laptop', currentAmount: 20, targetAmount: 1000 },
      riskQuiz: { reactionToDrop: 'do_nothing', timeHorizon: '3_to_7', primaryObjective: 'growth' },
    });

    // Interrupt the last setup write, then retry with a corrected balance.
    const updateRisk = RiskProfile.updateOne;
    try {
      RiskProfile.updateOne = () => { throw new Error('simulated outage'); };
      await assert.rejects(setupProfile(userId, input), /simulated outage/);
    } finally {
      RiskProfile.updateOne = updateRisk;
    }
    assert.equal(await Profile.exists({ userId }), null);
    input.financialPosition.savings = 0;
    input.expenses.food = 3500;
    await setupProfile(userId, input);
    await setupProfile(userId, input);
    assert.equal(await Profile.countDocuments({ userId }), 1);
    assert.equal(await Asset.countDocuments({ userId }), 1);
    assert.equal(await BankAccount.countDocuments({ userId }), 1);
    assert.equal(await FinancialGoal.countDocuments({ userId }), 1);
    assert.equal(await Budget.countDocuments({ userId, isActive: true }), 2);
    assert.equal((await Budget.findOne({ userId, category: 'Food' }))?.limit, 3500);
    assert.equal(await RiskProfile.countDocuments({ userId }), 1);
    const now = new Date();
    const row = { userId, category: 'Food', amount: 10, date: now, type: 'EXPENSE' };
    await Transaction.insertMany([
      ...Array.from({ length: 501 }, () => ({ ...row })),
      { ...row, userId: 'someone-else' }, { ...row, type: 'INCOME', amount: 7000 },
    ]);
    const [month] = await cashHistory(userId, now, 1);
    assert.equal(month.Expenses, 5010);
    assert.equal(month.Income, 7000);
    assert.deepEqual(await topExpenses(userId, now), [['Food', 5010]]);
    console.log('Registration race, setup recovery, repeat setup and transaction isolation passed.');
  } finally {
    await mongoose.disconnect();
    await server.stop();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
