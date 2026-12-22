import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { ToastHost } from '@/shared/ui';
import { queryClient } from './queryClient';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <div className="app-shell">
          {children}
          <ToastHost />
        </div>
      </MotionConfig>
    </QueryClientProvider>
  );
}
