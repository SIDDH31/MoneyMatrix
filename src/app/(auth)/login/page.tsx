import { LoginForm } from '@/components/auth/login-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login | MoneyMatrix',
  description: 'Log in to your MoneyMatrix account',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  return <LoginForm student={(await searchParams).mode === 'student'} />;
}
