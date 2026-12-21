import { RegisterForm } from '@/components/auth/register-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up | MoneyMatrix',
  description: 'Create a new MoneyMatrix account',
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return <RegisterForm student={(await searchParams).mode === 'student'} />;
}
