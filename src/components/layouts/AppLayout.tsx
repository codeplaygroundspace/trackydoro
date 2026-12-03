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
  /** "plain" drops the grid lines, for pages full of their own grids and cards. */
  background?: 'grid' | 'plain';
}

/** Shared page shell: grid background, logo header, content, footer and the + menu. */
export const AppLayout = ({
  children,
  showFooter = true,
  className = '',
  menu = <AppMenu />,
  background = 'grid',
}: AppLayoutProps) => (
  <div className={`min-h-screen flex flex-col text-foreground ${className}`}>
    <div
      className={`fixed inset-0 bg-grid ${background === 'plain' ? 'bg-grid-plain' : ''}`}
      aria-hidden="true"
    />

    {/* App chrome (logo, footer, floating buttons) sits at the screen edges with
        the same side padding. Page content is centred in PageContainer. */}
    <header className="relative z-10 p-4 md:p-8">
      <AppHeader />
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
