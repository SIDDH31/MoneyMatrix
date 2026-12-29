import { z } from 'zod';

const destinations = new Set([
  '/dashboard', '/dashboard/settings', '/dashboard/goals', '/dashboard/news',
  '/dashboard/transactions', '/investments', '/student', '/onboarding',
]);

// Auth.js supplies an absolute callback URL. Rebuild a relative destination
// from known pages and filters without passing the supplied origin to signIn.
export function loginDestination(callback: unknown) {
  if (typeof callback !== 'string' || !URL.canParse(callback, 'https://local.invalid')) return '/dashboard';
  const { pathname, searchParams } = new URL(callback, 'https://local.invalid');
  if (!destinations.has(pathname)) return '/dashboard';
  if (pathname === '/onboarding' && searchParams.get('mode') === 'student') return '/onboarding?mode=student';
  if (pathname !== '/dashboard/transactions') return pathname;
  const filter = searchParams.get('type');
  const page = Number(searchParams.get('page'));
  const query = new URLSearchParams();
  if (filter === 'INCOME' || filter === 'EXPENSE') query.set('type', filter);
  if (Number.isSafeInteger(page) && page > 1) query.set('page', String(page));
  return query.size ? pathname + '?' + query : pathname;
}

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  adult: z.boolean().refine(confirmed => confirmed, 'You must be 18 or older'),
  name: z.string().trim().max(60).min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .refine(value => new TextEncoder().encode(value).length <= 72, 'Password must fit in 72 bytes'),
});
