import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongoose';
import { cashHistory, topExpenses } from '@/lib/cash-history';
import { Profile, Transaction } from '@/lib/models';
import { TransactionManager, type TransactionRow } from '@/components/dashboard/transactions/transaction-manager';

export const metadata: Metadata = {
  title: 'Transactions | MoneyMatrix',
  description: 'Log and review your income and expenses.',
};

export default async function TransactionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');
  const userId = session.user.id;

  await connectDB();
  if (!(await Profile.exists({ userId }))) redirect('/onboarding');

  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 89));
  const [transactions, [actual], categories] = await Promise.all([
    Transaction.find({ userId, type: { $in: ['INCOME', 'EXPENSE'] }, date: { $gte: since } })
      .select('type amount category description date')
      .sort({ date: -1, createdAt: -1 })
      .limit(500)
      .lean(),
    cashHistory(userId, now, 1),
    topExpenses(userId, now),
  ]);
  const monthName = now.toLocaleDateString('en-IN', { timeZone: 'UTC', month: 'long' });

  const rows: TransactionRow[] = transactions.map((t) => ({
    id: t._id.toString(),
    type: t.type as 'INCOME' | 'EXPENSE',
    amount: t.amount,
    category: t.category,
    description: t.description ?? null,
    date: new Date(t.date).toISOString(),
  }));

  return <TransactionManager transactions={rows} actual={actual} topCategories={categories} monthName={monthName} />;
}
