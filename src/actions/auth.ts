'use server';

import type { z } from 'zod';
import bcrypt from 'bcryptjs';
import { loginDestination, loginSchema, registerSchema } from '@/lib/validations/auth';
import { signIn, signOut } from '@/lib/auth';
import { AuthError } from 'next-auth';
import { createAccount } from '@/lib/mongodb';

const unavailable = process.env.NODE_ENV === 'development'
  ? 'Cannot reach the account database. Run npm run db:start in a second terminal, then retry.'
  : 'The account service is temporarily unavailable. Please try again shortly.';

export async function logoutUser() {
  await signOut({ redirectTo: '/login' });
}

export async function loginUser(values: z.infer<typeof loginSchema>, student = false, callback?: string) {
  const validated = loginSchema.safeParse(values);
  if (!validated.success) return { error: 'Check your email and password.' };

  const { email, password } = validated.data;
  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: student ? '/onboarding?mode=student' : loginDestination(callback),
    });
  } catch (error) {
    // Next.js uses a thrown redirect for successful sign-in.
    if (!(error instanceof AuthError)) throw error;
    if (error.type === 'CredentialsSignin') return { error: 'Incorrect email or password.' };
    if (error.type === 'CallbackRouteError') return { error: unavailable };
    return { error: 'Could not sign in. Please try again shortly.' };
  }
}

export async function registerUser(values: z.infer<typeof registerSchema>) {
  const validated = registerSchema.safeParse(values);
  if (!validated.success) return { error: 'Check your name, email and password.' };

  const { email, password, name } = validated.data;
  const cleanEmail = email.toLowerCase();
  const duplicate = { error: 'Email already in use. Log in with your existing account.' };

  try {
    await createAccount(name, cleanEmail, await bcrypt.hash(password, 10));
    return { success: 'Account created. Please log in.' };
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) return duplicate;
    console.error('Registration failed', error instanceof Error ? error.name : 'Unknown error');
    return { error: unavailable };
  }
}
