import type { Metadata } from 'next';
import { Fira_Mono, Geist, Geist_Mono } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const firaMono = Fira_Mono({
  variable: '--font-fira-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'SkillShelf',
  description: 'A personal shelf for agent skills from skills.sh',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} ${firaMono.variable}`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <div className="relative isolate flex min-h-svh flex-col">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
