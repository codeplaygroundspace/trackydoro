'use client';

import {
  ArrowUpRight,
  ChartNoAxesColumn,
  Clock3,
  FileText,
  GitPullRequest,
  Info,
  Keyboard,
  type LucideIcon,
  Plus,
  Settings as SettingsIcon,
  Shield,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { Settings } from '@/components/Settings';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Modal,
} from '@/components/ui';

const pages: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/', label: 'Timer', icon: Clock3 },
  { href: '/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
];

const links: { href: string; label: string; icon: LucideIcon; external?: boolean }[] = [
  {
    href: 'https://github.com/codeplaygroundspace/trackydoro',
    label: 'Contribute',
    icon: GitPullRequest,
    external: true,
  },
  { href: '/privacy', label: 'Privacy', icon: Shield },
  { href: '/terms', label: 'Terms', icon: FileText },
  { href: '/about', label: 'About', icon: Info },
];

interface AppMenuProps {
  /** Opens the page's own settings modal. Without it the menu opens its own. */
  onSettings?: () => void;
  /** Shown only where shortcuts apply (the timer page). */
  onKeyboardShortcuts?: () => void;
}

/**
 * Floating bottom right controls on every page: the + menu (pages, settings,
 * info links) and the light/dark switch. The page you're on is left out.
 */
export function AppMenu({ onSettings, onKeyboardShortcuts }: AppMenuProps) {
  const pathname = usePathname();
  const [ownSettingsOpen, setOwnSettingsOpen] = useState(false);
  const openSettings = onSettings ?? (() => setOwnSettingsOpen(true));

  // + icon motion: a quarter turn on hover, on to 135deg (an x) when open.
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const iconRotate = menuOpen ? 135 : hovered ? 90 : 0;
  const iconSpring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 18, mass: 0.9 };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-20 py-6 px-4 md:px-8 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-end gap-2 [&>*]:pointer-events-auto">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger
              className="glass flex size-10 items-center justify-center rounded-full text-foreground cursor-pointer outline-none transition-colors hover:bg-glass-hover focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-glass-hover"
              aria-label="Open menu"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
              onPointerLeave={() => setHovered(false)}
            >
              <motion.span
                aria-hidden="true"
                className="flex"
                initial={false}
                animate={{ rotate: iconRotate }}
                whileTap={reduceMotion ? undefined : { scale: 0.85 }}
                transition={iconSpring}
              >
                <Plus className="size-5" />
              </motion.span>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end">
              {pages
                .filter(({ href }) => href !== pathname)
                .map(({ href, label, icon: Icon }) => (
                  <DropdownMenuItem key={href} asChild>
                    <Link href={href}>
                      <Icon />
                      {label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              <DropdownMenuItem onSelect={openSettings}>
                <SettingsIcon />
                Settings
                {onSettings && <DropdownMenuShortcut>S</DropdownMenuShortcut>}
              </DropdownMenuItem>
              {onKeyboardShortcuts && (
                <DropdownMenuItem className="hidden sm:flex" onSelect={onKeyboardShortcuts}>
                  <Keyboard />
                  Keyboard shortcuts
                  <DropdownMenuShortcut>?</DropdownMenuShortcut>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {links
                .filter(({ href }) => href !== pathname)
                .map(({ href, label, icon: Icon, external }) => (
                  <DropdownMenuItem key={href} asChild>
                    {external ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <Icon />
                        {label}
                        <DropdownMenuShortcut>
                          <ArrowUpRight />
                        </DropdownMenuShortcut>
                      </a>
                    ) : (
                      <Link href={href}>
                        <Icon />
                        {label}
                      </Link>
                    )}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <ThemeToggle />
        </div>
      </div>

      {!onSettings && (
        <Modal isOpen={ownSettingsOpen} onClose={() => setOwnSettingsOpen(false)}>
          <Settings onClose={() => setOwnSettingsOpen(false)} />
        </Modal>
      )}
    </>
  );
}
