import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: ReactNode;
  /** wide: dashboards (analytics). prose: pages to read (about, privacy, terms). */
  width?: 'wide' | 'prose';
  className?: string;
}

/**
 * The one content column every page uses. Same side padding as the header
 * and the floating buttons, so edges line up, and room at the bottom so the
 * floating + and theme buttons never cover the last lines.
 */
export function PageContainer({ children, width = 'wide', className }: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 pb-24 md:px-8',
        width === 'prose' ? 'max-w-3xl' : 'max-w-7xl',
        className,
      )}
    >
      {children}
    </div>
  );
}
