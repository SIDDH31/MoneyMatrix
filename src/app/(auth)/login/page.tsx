import { LoginForm } from '@/components/auth/login-form';
import { Metadata } from 'next';
import { loginDestination } from '@/lib/validations/auth';

export const metadata: Metadata = {
  title: 'Login | MoneyMatrix',
  description: 'Log in to your MoneyMatrix account',
};

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { mode, callbackUrl } = await searchParams;
  return <LoginForm student={mode === 'student'} destination={loginDestination(callbackUrl)} />;
}
