import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import { isAllowedLogin } from './allowed-login';

export { isAllowedLogin } from './allowed-login';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID ?? 'missing-client-id',
      clientSecret: process.env.AUTH_GITHUB_SECRET ?? 'missing-client-secret',
    }),
  ],
  secret: process.env.AUTH_SECRET ?? 'missing-auth-secret',
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/sign-in' },
  callbacks: {
    signIn({ profile }) {
      return isAllowedLogin((profile as { login?: string } | undefined)?.login);
    },
  },
});
