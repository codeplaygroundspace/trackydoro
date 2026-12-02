'use client';

import {
  ArrowUpRight,
  ChartNoAxesColumn,
  ChevronRight,
  FileText,
  GitPullRequest,
  Info,
  Keyboard,
  type LucideIcon,
  Plus,
  Settings as SettingsIcon,
  Shield,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { AppLayout } from '@/components/layouts';
import { navLinks } from '@/components/NavMenu';
import { PomodoroTimer } from '@/components/pomodoro/PomodoroTimer';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui';
import { TimerSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAppLoading } from '@/hooks';
import { useGlobalKeyboardShortcuts, useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useStore } from '@/store/useStore';
import { TimerState } from '@/types';

const navIcons: Record<string, LucideIcon> = {
  Contribute: GitPullRequest,
  Privacy: Shield,
  Terms: FileText,
  About: Info,
};

export default function Home() {
  const router = useRouter();

  // Get state and actions from Zustand store
  const categories = useStore((state) => state.categories);
  const selectedCategory = useStore((state) => state.selectedCategory);
  const setSelectedCategory = useStore((state) => state.setSelectedCategory);
  const recordPomodoro = useStore((state) => state.recordPomodoro);

  // Use consolidated loading hook
  const isLoading = useAppLoading();

  // State to track timer status from the PomodoroTimer component
  const [currentTimerState, setCurrentTimerState] = useState<TimerState>('idle');

  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handlePomodoroComplete = (categoryId: string) => {
    recordPomodoro(categoryId);
  };

  const { modifierKey } = useGlobalKeyboardShortcuts();

  // Handle category navigation with arrow keys
  const handleCategoryNavigation = useCallback(
    (direction: 'up' | 'down') => {
      if (categories.length === 0) return;

      const currentIndex = categories.findIndex((cat) => cat.id === selectedCategory);
      let newIndex: number;

      if (direction === 'up') {
        newIndex = currentIndex <= 0 ? categories.length - 1 : currentIndex - 1;
      } else {
        newIndex = currentIndex >= categories.length - 1 ? 0 : currentIndex + 1;
      }

      setSelectedCategory(categories[newIndex].id);
    },
    [categories, selectedCategory, setSelectedCategory],
  );

  // Keyboard shortcuts for timer
  useKeyboardShortcuts(
    [
      {
        key: 'ArrowUp',
        handler: () => handleCategoryNavigation('up'),
      },
      {
        key: 'ArrowDown',
        handler: () => handleCategoryNavigation('down'),
      },
      {
        key: '?',
        handler: () => setShowKeyboardShortcuts(true),
      },
      {
        key: 's',
        handler: () => setShowSettings(true),
      },
      // Number keys for quick category selection
      ...Array.from({ length: 9 }, (_, i) => ({
        key: String(i + 1),
        handler: () => {
          if (categories[i]) {
            setSelectedCategory(categories[i].id);
          }
        },
      })),
    ],
    !isLoading,
  );

  return (
    <AppLayout
      showFooter={false}
      onKeyboardShortcuts={() => setShowKeyboardShortcuts(true)}
      onSettings={() => setShowSettings(true)}
      showKeyboardShortcutsModal={showKeyboardShortcuts}
      showSettingsModal={showSettings}
      onCloseKeyboardShortcuts={() => setShowKeyboardShortcuts(false)}
      onCloseSettings={() => setShowSettings(false)}
      isHomePage={true}
    >
      {/* Timer section - calculated height excluding header */}
      <div className="flex flex-col items-center">
        <div
          className="flex items-center justify-center w-full"
          style={{
            minHeight: 'calc(100vh - 8rem - 5rem)',
          }}
        >
          {isLoading ? (
            <TimerSkeleton />
          ) : (
            <PomodoroTimer
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onPomodoroComplete={handlePomodoroComplete}
              onTimerStateChange={setCurrentTimerState}
            />
          )}
        </div>

        {currentTimerState !== 'running' && (
          <div className="fixed bottom-0 left-0 right-0 z-10 py-6 px-4 md:px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-end gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="group glass flex size-10 items-center justify-center rounded-full text-foreground cursor-pointer outline-none transition-colors hover:bg-glass-hover focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-glass-hover"
                  aria-label="Open menu"
                >
                  <Plus className="size-5 transition-transform duration-300 ease-out group-data-[state=open]:rotate-45" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="end">
                  <DropdownMenuItem onSelect={() => router.push('/analytics')}>
                    <ChartNoAxesColumn />
                    Analytics
                    <DropdownMenuShortcut>
                      <ChevronRight />
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setShowSettings(true)}>
                    <SettingsIcon />
                    Settings
                    <DropdownMenuShortcut>S</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hidden sm:flex"
                    onSelect={() => setShowKeyboardShortcuts(true)}
                  >
                    <Keyboard />
                    Keyboard shortcuts
                    <DropdownMenuShortcut>?</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {navLinks.map(({ href, label, external }) => {
                    const Icon = navIcons[label];
                    return (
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
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              <ThemeToggle />
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
