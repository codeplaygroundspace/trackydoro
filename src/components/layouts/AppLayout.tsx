import { ReactNode } from 'react';

import AppHeader from '@/components/AppHeader';
import { AppMenu } from '@/components/AppMenu';
import Footer from '@/components/Footer';

interface AppLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
  className?: string;
  /** The floating + menu. Defaults to the standard one; pass null to hide it. */
  menu?: ReactNode;
}

/** Shared page shell: grid background, logo header, content, footer and the + menu. */
export const AppLayout = ({
  children,
  showFooter = true,
  className = '',
  menu = <AppMenu />,
}: AppLayoutProps) => (
  <div className={`min-h-screen flex flex-col text-foreground ${className}`}>
    <div className="fixed inset-0 bg-grid" aria-hidden="true" />

    <header className="relative z-10 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <AppHeader />
      </div>
    </header>

    <main className="relative z-10 flex-grow">{children}</main>

    {showFooter && (
      <div className="relative z-10">
        <Footer />
      </div>
    )}

    {menu}
  </div>
);
