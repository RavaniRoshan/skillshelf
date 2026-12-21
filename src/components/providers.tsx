'use client';

import { MotionConfig } from 'motion/react';
import { ToastProvider } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <ToastProvider position="bottom-right">{children}</ToastProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}
