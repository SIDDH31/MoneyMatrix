'use server';

import { auth } from '@/lib/auth';
import { onboardingSchema, type OnboardingData } from '@/lib/validations/onboarding';
import { setupProfile } from '@/lib/setup-profile';
import { redirect } from 'next/navigation';

export async function submitOnboarding(data: OnboardingData) {
  const userId = (await auth())?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };
  const parsed = onboardingSchema.safeParse(data);
  if (!parsed.success) return { error: 'Check the values in your profile.' };

  try {
    const result = await setupProfile(userId, parsed.data);
    if (result?.error) return result;
  } catch (error) {
    console.error('Profile setup failed', error instanceof Error ? error.name : 'Unknown error');
    return { error: 'Could not finish setup. Your form is still open. Please retry.' };
  }
  redirect('/dashboard');
}
