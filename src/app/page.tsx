'use client';

import { useCallback, useState } from 'react';

import { AppMenu } from '@/components/AppMenu';
import { AddProjectModal } from '@/components/categories';
import { AppLayout } from '@/components/layouts';
import { PomodoroTimer } from '@/components/pomodoro/PomodoroTimer';
import { Settings } from '@/components/Settings';
import { KeyboardShortcuts, Modal } from '@/components/ui';
import { TimerSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAppLoading } from '@/hooks';
import { useGlobalKeyboardShortcuts, useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useStore } from '@/store/useStore';
import { TimerState } from '@/types';

export default function Home() {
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
  const [showAddProject, setShowAddProject] = useState(false);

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
      menu={
        currentTimerState !== 'running' && (
          <AppMenu
            onSettings={() => setShowSettings(true)}
            onKeyboardShortcuts={() => setShowKeyboardShortcuts(true)}
          />
        )
      }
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
              onAddProject={() => setShowAddProject(true)}
              onPomodoroComplete={handlePomodoroComplete}
              onTimerStateChange={setCurrentTimerState}
            />
          )}
        </div>
      </div>

      <Modal isOpen={showKeyboardShortcuts} onClose={() => setShowKeyboardShortcuts(false)}>
        <KeyboardShortcuts onClose={() => setShowKeyboardShortcuts(false)} />
      </Modal>
      <AddProjectModal
        isOpen={showAddProject}
        onClose={() => setShowAddProject(false)}
        onAdded={setSelectedCategory}
      />
      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)}>
        <Settings onClose={() => setShowSettings(false)} />
      </Modal>
    </AppLayout>
  );
}
