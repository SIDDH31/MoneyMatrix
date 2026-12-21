'use server';

import { isObjectIdOrHexString } from 'mongoose';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongoose';
import { Asset, Profile } from '@/lib/models';
import { revalidatePath } from 'next/cache';
import { editedAmount } from '@/lib/financial-engine/personal-finance';

const money = z.string().trim().min(1).pipe(z.coerce.number<string>().min(0).max(1e12));
const input = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.enum(['CASH_EQUIVALENT', 'INVESTMENT', 'PROPERTY', 'VEHICLE', 'ELECTRONICS', 'JEWELRY', 'OTHER']),
  currency: z.enum(['INR', 'USD']),
  investedAmount: money,
  currentValue: money,
});

function refresh() {
  for (const page of ['/investments', '/dashboard', '/student']) revalidatePath(page);
}

export async function saveAsset(data: FormData, id?: string) {
  const userId = (await auth())?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };
  if (id !== undefined && !isObjectIdOrHexString(id)) return { error: 'Asset not found.' };
  const parsed = input.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { error: 'Check the asset name, category and amounts.' };
  const { name, category, currency, investedAmount, currentValue } = parsed.data;
  try {
    await connectDB();
    if (!(await Profile.exists({ userId }))) return { error: 'Finish setup first.' };
    const existing = id ? await Asset.findOne({ userId, _id: id }).lean() : null;
    if (id && !existing) return { error: 'Asset not found.' };
    const update = {
      name, category,
      investedAmount: editedAmount(existing?.investedAmount ?? existing?.value ?? 0, investedAmount, currency),
      value: editedAmount(existing?.value ?? 0, currentValue, currency),
    };
    if (Math.max(update.investedAmount, update.value) > 1e12) return { error: 'The amount is too large.' };
    if (id) {
      const result = await Asset.updateOne({ userId, _id: id }, { $set: update }, { runValidators: true });
      if (!result.matchedCount) return { error: 'Asset not found.' };
    } else {
      await Asset.create({ userId, ...update });
    }
    refresh();
    return { success: true };
  } catch {
    return { error: 'Could not save the asset. Please try again.' };
  }
}

export async function removeAsset(id: string) {
  const userId = (await auth())?.user?.id;
  if (!userId || !isObjectIdOrHexString(id)) return { error: 'Asset not found.' };
  try {
    await connectDB();
    const result = await Asset.deleteOne({ userId, _id: id });
    if (!result.deletedCount) return { error: 'Asset not found.' };
    refresh();
    return { success: true };
  } catch {
    return { error: 'Could not remove the asset. Please try again.' };
  }
}
