import type { NextAuthConfig } from 'next-auth';

// The proxy reads the JWT only. Credential verification lives in auth.ts.
export const authConfig = {
  providers: [],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
} satisfies NextAuthConfig;
