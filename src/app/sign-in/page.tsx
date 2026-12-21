import { IconBrandGithub } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { AsciiMark } from '@/components/AsciiMark';
import { signIn } from '@/lib/auth';

export default function SignInPage() {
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
        <form
          action={async () => {
            'use server';
            await signIn('github', { redirectTo: '/' });
          }}
        >
          <Button type="submit" className="w-full">
            <IconBrandGithub aria-hidden="true" />
            Continue with GitHub
          </Button>
        </form>
        <p className="font-mono text-xs text-muted-foreground">one owner, one shelf</p>
      </div>
    </main>
  );
}
