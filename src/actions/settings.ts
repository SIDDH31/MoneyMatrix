'use server';

import { z } from 'zod';
import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongoose';
import { editedAmount } from '@/lib/financial-engine/personal-finance';
import { Profile, Budget } from '@/lib/models';
import { EXPENSE_CATEGORIES } from '@/lib/transaction-categories';
import { balanceChanges, readBalances } from '@/lib/balances';

type Result = { success: true } | { error: string };

const settingsSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  occupation: z.string().trim().max(60).optional(),
  age: z.coerce.number().int().min(18, 'Age must be at least 18').max(100).optional(),
  monthlyIncome: z.coerce.number().min(0).max(1e12),
  additionalIncome: z.coerce.number().min(0).max(1e12),
  incomeType: z.enum(['SALARY', 'STIPEND', 'ALLOWANCE', 'FREELANCE', 'PART_TIME', 'OTHER']),
  incomeCurrency: z.enum(['INR', 'USD']),
  currency: z.enum(['INR', 'USD']),
  studentMode: z.boolean(),
});

export async function updateSettings(formData: FormData): Promise<Result> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };

  const ageRaw = formData.get('age');
  const parsed = settingsSchema.safeParse({
    name: formData.get('name'),
    occupation: (formData.get('occupation') as string) || undefined,
    age: ageRaw ? ageRaw : undefined,
    monthlyIncome: formData.get('monthlyIncome') || 0,
    additionalIncome: formData.get('additionalIncome') || 0,
    incomeType: formData.get('incomeType'),
    incomeCurrency: formData.get('incomeCurrency') ?? 'INR',
    currency: formData.get('currency'),
    studentMode: formData.get('studentMode') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Please check the form.' };

  const { name, incomeCurrency, age, occupation, ...profile } = parsed.data;

  try {
    await connectDB();
    const db = mongoose.connection.db;
    if (!db) return { error: 'Database unavailable.' };

    const [current, budgets, balances] = await Promise.all([
      Profile.findOne({ userId }).select('monthlyIncome additionalIncome').lean(),
      Budget.find({ userId, period: 'MONTHLY' }).select('category limit isActive').lean(),
      readBalances(userId),
    ]);
    if (!current) return { error: 'Finish setting up your profile first.' };
    const updates = balanceChanges(userId, balances, formData, incomeCurrency);
    if ('error' in updates) return { error: updates.error! };
    for (const field of ['monthlyIncome', 'additionalIncome'] as const) {
      profile[field] = editedAmount(current[field] ?? 0, profile[field], incomeCurrency);
      if (profile[field] > 1e12) return { error: 'Income is too large.' };
    }
    const changes = [];
    for (const category of EXPENSE_CATEGORIES) {
      const raw = formData.get('budget.' + category);
      if (raw === null) continue;
      const original = budgets.find(b => b.category === category && b.isActive)?.limit ?? 0;
      const limit = editedAmount(original, Number(raw), incomeCurrency);
      if (typeof raw !== 'string' || !raw.trim() || !Number.isFinite(limit) || limit < 0 || limit > 1e12) {
        return { error: 'Check the budget for ' + category + '.' };
      }
      if (limit !== original) changes.push({
        updateOne: {
          filter: { userId, category, period: 'MONTHLY' as const },
          update: { $set: { limit, isActive: limit > 0 } },
          upsert: true,
        },
      });
    }

    const [account, saved] = await Promise.all([
      db.collection('users').updateOne(
        { _id: new mongoose.Types.ObjectId(userId) },
        { $set: { name, updatedAt: new Date() } }
      ),
      Profile.updateOne({ userId }, {
        $set: { ...profile, ...(age ? { age } : {}), ...(occupation ? { occupation } : {}) },
        $unset: { ...(!age ? { age: '' } : {}), ...(!occupation ? { occupation: '' } : {}) },
      }, { runValidators: true }),
    ]);

    if (!account.matchedCount || !saved.matchedCount) return { error: 'Account not found. Please sign in again.' };
    if (changes.length) await Budget.bulkWrite(changes);
    await Promise.all(updates.writes.map(save => save()));
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    console.error('updateSettings failed:', error instanceof Error ? error.name : 'Unknown error');
    return { error: 'Some changes may not have saved. Refresh to check your settings and try again.' };
  }
}
