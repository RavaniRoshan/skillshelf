import { IconBrandGithub, IconTerminal2 } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { AsciiMark } from '@/components/AsciiMark';
import { signIn } from '@/lib/auth';
import { devLoginEnabled } from '@/lib/dev-auth';

const MESSAGES: Record<string, string> = {
  AccessDenied: 'That GitHub account is not the owner of this shelf.',
  Configuration: 'GitHub sign-in is not configured. Set AUTH_GITHUB_ID and AUTH_GITHUB_SECRET.',
  OAuthCallback: 'GitHub rejected the callback. Check the OAuth app callback URL.',
  OAuthSignin: 'Could not reach GitHub. Try again in a moment.',
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl?.startsWith('/') ? params.callbackUrl : '/';
  const message = params.error
    ? MESSAGES[params.error] ?? 'Sign-in failed. Check the GitHub OAuth settings and try again.'
    : null;
  const preview = devLoginEnabled();

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6">
      <div className="flex w-full max-w-[360px] flex-col gap-6">
        <div>
          <AsciiMark />
          <h1 className="sr-only">SkillShelf sign in</h1>
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Save, annotate, and compare the skills you find on skills.sh.
        </p>
        {message ? (
          <p role="alert" className="rounded-lg border border-error-foreground/32 bg-error px-3 py-2 text-[13px] text-error-foreground">
            {message}
          </p>
        ) : null}
        <form
          action={async () => {
            'use server';
            await signIn('github', { redirectTo: callbackUrl });
          }}
        >
          <Button type="submit" className="w-full">
            <IconBrandGithub aria-hidden="true" />
            Continue with GitHub
          </Button>
        </form>
        {preview ? (
          <div className="space-y-2">
            <Button variant="outline" className="w-full" render={<a href={`/api/dev-login?callbackUrl=${encodeURIComponent(callbackUrl)}`} />}>
              <IconTerminal2 aria-hidden="true" />
              Preview as owner (dev only)
            </Button>
            <p className="font-mono text-xs text-muted-foreground">
              DEV_AUTH_BYPASS=1 · never active in production
            </p>
          </div>
        ) : null}
        <p className="font-mono text-xs text-muted-foreground">one owner, one shelf</p>
      </div>
    </main>
  );
}
