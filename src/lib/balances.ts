import { Types } from 'mongoose';
import { BankAccount, Liability } from './models';
import { editedAmount } from './financial-engine/personal-finance';

export async function readBalances(userId: string) {
  const [banks, debts] = await Promise.all([
    BankAccount.find({ userId, isActive: true }).select('name balance').sort({ _id: 1 }).lean(),
    Liability.find({ userId }).select('name amount').sort({ _id: 1 }).lean(),
  ]);
  // A zero opening balance creates no document during onboarding. Use a stable
  // ID per collection so saving the first balance twice cannot create duplicates.
  return [
    ...(banks.length ? banks.map(b => ({
      id: String(b._id), name: b.name, amount: b.balance, existing: true,
    })) : [{ id: userId, name: 'Main Account', amount: 0, existing: false }])
      .map(b => ({ ...b, kind: 'bank' as const })),
    ...(debts.length ? debts.map(d => ({
      id: String(d._id), name: d.name, amount: d.amount, existing: true,
    })) : [{ id: userId, name: 'General Debt', amount: 0, existing: false }])
      .map(d => ({ ...d, kind: 'debt' as const })),
  ];
}

// Build the write list from this account's records only. Validate the entire
// form before starting any writes and preserve sub-cent conversion differences.
export function balanceChanges(userId: string, rows: Awaited<ReturnType<typeof readBalances>>, data: FormData, currency: string) {
  const writes: (() => Promise<void>)[] = [];
  for (const row of rows) {
    const key = row.kind + '.' + row.id;
    const raw = data.get(key);
    if (raw === null) continue;
    if (typeof raw !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(raw)) return { error: 'Check the amount for ' + row.name };
    const original = Number(data.get(key + '.original'));
    const amount = editedAmount(original, Number(raw), currency);
    if (!Number.isFinite(amount) || amount < 0 || amount > 1e12) return { error: 'Check the amount for ' + row.name };
    if (amount === original || amount === row.amount) continue;
    if (row.amount !== original) return { error: 'A balance changed. Refresh the page before saving.' };
    writes.push(async () => {
      const filter = { userId, _id: new Types.ObjectId(row.id) };
      const options = { upsert: !row.existing, runValidators: true };
      const result = row.kind === 'bank'
        ? await BankAccount.updateOne({ ...filter, isActive: true, balance: original },
            { $set: { balance: amount }, $setOnInsert: { name: row.name, type: 'CHECKING' } }, options)
        : await Liability.updateOne({ ...filter, amount: original },
            { $set: { amount }, $setOnInsert: { name: row.name, category: 'OTHER' } }, options);
      if (!result.matchedCount && !result.upsertedCount) throw new Error('Balance changed');
    });
  }
  return { writes };
}
