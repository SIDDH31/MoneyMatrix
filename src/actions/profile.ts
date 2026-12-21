'use server';

import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongoose';
import { Profile } from '@/lib/models';
import { revalidatePath } from 'next/cache';

async function savePreference(fields: { studentMode: boolean } | { currency: string }) {
  const userId = (await auth())?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };

  try {
    await connectDB();
    const result = await Profile.updateOne({ userId }, { $set: fields }, { runValidators: true });
    if (!result.matchedCount) return { error: 'Finish setting up your profile first.' };
    revalidatePath('/', 'layout');
    return { success: true };
  } catch {
    return { error: 'Could not save your preferences. Please try again.' };
  }
}

export async function toggleStudentMode(enabled: boolean) {
  if (typeof enabled !== 'boolean') return { error: 'Invalid student mode.' };
  return savePreference({ studentMode: enabled });
}

export async function updateCurrencyPreference(currency: string) {
  if (currency !== 'USD' && currency !== 'INR') return { error: 'Unsupported currency.' };
  return savePreference({ currency });
}
