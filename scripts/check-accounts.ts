import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createAccount, getUserByEmail } from '../src/lib/mongodb';
import { setupProfile } from '../src/lib/setup-profile';
import { onboardingSchema } from '../src/lib/validations/onboarding';
import { Asset, BankAccount, Budget, FinancialGoal, Profile, Transaction } from '../src/lib/models';
import { cashHistory, topExpenses, transactionHistory } from '../src/lib/cash-history';
import { reserveQuestion } from '../src/lib/ai/quota';
import { balanceChanges, readBalances } from '../src/lib/balances';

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
    const requests = await Promise.all(Array.from({ length: 8 }, () => reserveQuestion(userId, 0)));
    assert.equal(requests.filter(Boolean).length, 5);
    assert.equal(await reserveQuestion(userId, 60000), true);
    const input = onboardingSchema.parse({
      basicInfo: { age: 25, occupation: 'Designer' },
      income: { monthlyIncome: 30000, incomeType: 'SALARY' },
      expenses: { food: 2500, housing: 8000 },
      financialPosition: { savings: 4000, investments: 2500, bankBalance: 1000 },
      initialGoal: { goalName: 'Laptop', currentAmount: 20, targetAmount: 1000 },
    });

    // Interrupt the last setup write, then retry with a corrected balance.
    const createProfile = Profile.create;
    try {
      Profile.create = () => { throw new Error('simulated outage'); };
      await assert.rejects(setupProfile(userId, input), /simulated outage/);
    } finally {
      Profile.create = createProfile;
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
    assert.equal(await mongoose.connection.db!.collection('risk_profiles').countDocuments({ userId }), 0);
    const balances = await readBalances(userId);
    const other = new mongoose.Types.ObjectId().toString();
    const form = new FormData();
    for (const row of balances) {
      const key = row.kind + '.' + row.id;
      form.set(key + '.original', String(row.amount));
      form.set(key, row.kind === 'bank' ? '1250.50' : '450');
    }
    const skipped = balanceChanges(other, await readBalances(other), form, 'INR');
    assert.equal(skipped.writes?.length, 0);
    const changes = balanceChanges(userId, balances, form, 'INR');
    assert.ok(changes.writes);
    await Promise.all(changes.writes.map(write => write()));
    const updated = await readBalances(userId);
    assert.deepEqual(updated.map(row => row.amount), [1250.50, 450]);
    assert.equal(balanceChanges(userId, updated, form, 'INR').writes?.length, 0);
    form.set('bank.' + balances[0].id, '2500');
    assert.match(balanceChanges(userId, updated, form, 'INR').error ?? '', /changed/);
    assert.deepEqual((await readBalances(other)).map(row => row.amount), [0, 0]);
    const now = new Date();
    const row = { userId, category: 'Food', amount: 10, date: now, type: 'EXPENSE' as const };
    await Transaction.insertMany([
      ...Array.from({ length: 501 }, () => ({ ...row })),
      { ...row, userId: 'someone-else' }, { ...row, type: 'INCOME', amount: 7000 },
    ]);
    const [month] = await cashHistory(userId, now, 1);
    assert.equal(month.Expenses, 5010);
    assert.equal(month.Income, 7000);
    assert.deepEqual(await topExpenses(userId, now), [['Food', 5010]]);
    await Transaction.create({ ...row, date: new Date('2001-02-03'), description: 'Earlier entry' });
    const first = await transactionHistory(userId, 'ALL', NaN);
    const last = await transactionHistory(userId, 'EXPENSE', 999);
    assert.equal(first.page, 1);
    assert.equal(first.total, 503);
    assert.equal(first.rows.length, 40);
    assert.equal(last.page, 13);
    assert.equal(last.total, 502);
    assert.equal(last.rows.at(-1)?.description, 'Earlier entry');
    assert.equal((await transactionHistory(userId, 'INCOME', 1)).total, 1);
    console.log('Registration race, setup recovery, balances, pagination and transaction isolation passed.');
  } finally {
    await mongoose.disconnect();
    await server.stop();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
