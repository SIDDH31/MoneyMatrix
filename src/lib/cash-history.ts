import { Transaction } from '@/lib/models';

// Date-only entries are stored at UTC midnight. Use that calendar throughout.
export async function cashHistory(userId: string, now = new Date(), count: 1 | 12 = 12) {
  const month = (offset: number) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const totals = await Transaction.aggregate<{ _id: string; Income: number; Expenses: number }>([
    {
      $match: {
        userId,
        date: { $gte: month(1 - count), $lt: month(1) },
        type: { $in: ['INCOME', 'EXPENSE'] },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
        Income: { $sum: { $cond: [{ $eq: ['$type', 'INCOME'] }, '$amount', 0] } },
        Expenses: { $sum: { $cond: [{ $eq: ['$type', 'EXPENSE'] }, '$amount', 0] } },
      },
    },
  ]);
  const format = new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' });
  return Array.from({ length: count }, (_, i) => {
    const date = month(i + 1 - count);
    const total = totals.find((row) => row._id === date.toISOString().slice(0, 7));
    return { month: format.format(date), Income: total?.Income ?? 0, Expenses: total?.Expenses ?? 0 };
  });
}

// Monthly totals and categories must include entries outside the 500-row list.
export async function topExpenses(userId: string, now: Date): Promise<[string, number][]> {
  const year = now.getUTCFullYear(), month = now.getUTCMonth();
  const rows = await Transaction.aggregate<{ _id: string; total: number }>([
    { $match: {
      userId, type: 'EXPENSE',
      date: { $gte: new Date(Date.UTC(year, month, 1)), $lt: new Date(Date.UTC(year, month + 1, 1)) },
    } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1, _id: 1 } },
    { $limit: 5 },
  ]);
  return rows.map(row => [row._id, row.total]);
}
