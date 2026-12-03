'use client';

import { Pause, Play, RotateCcw } from 'lucide-react';

import { cn } from '@/lib/utils';
import { TimerState } from '@/types';

// Glossy glass circle with a silver light travelling around its edge.
const mainButton =
  'glass-gloss glass-sweep border text-foreground rounded-full w-16 h-16 flex items-center justify-center cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

interface TimerControlButtonsProps {
  timerState: TimerState;
  hasCategories: boolean;
  selectedCategory: string;
  /** Brief celebration when a session ends: 'rest' (sage) after focus, 'focus' (silver) after a break. */
  celebrate?: 'rest' | 'focus' | null;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

export function TimerControlButtons({
  timerState,
  hasCategories,
  selectedCategory,
  celebrate,
  onStart,
  onPause,
  onResume,
  onReset,
}: TimerControlButtonsProps) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-4">
        {/* Main control button. One element for start, pause and resume, so
            the edge light keeps its place: pausing freezes it where it is. */}
        {(timerState !== 'idle' || hasCategories) && (
          <button
            onClick={
              timerState === 'running' ? onPause : timerState === 'paused' ? onResume : onStart
            }
            disabled={timerState === 'idle' && !selectedCategory}
            className={cn(
              mainButton,
              'disabled:opacity-50 disabled:cursor-not-allowed',
              timerState === 'paused' && 'glass-sweep-paused',
              celebrate && 'glass-sweep-celebrate',
              celebrate === 'rest' && 'glass-sweep-rest',
            )}
            aria-label={
              timerState === 'running'
                ? 'Pause timer (Spacebar)'
                : timerState === 'paused'
                  ? 'Resume timer (Spacebar)'
                  : 'Start timer (Spacebar)'
            }
          >
            {timerState === 'running' ? (
              <Pause className="size-7" fill="currentColor" />
            ) : (
              <Play className="size-7 translate-x-0.5" fill="currentColor" />
            )}
          </button>
        )}

        {/* Reset button */}
        {timerState === 'paused' && (
          <button
            onClick={onReset}
            className={
              'glass hover:bg-glass-hover text-foreground rounded-full transition-all duration-200 transform cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring w-12 h-12 flex items-center justify-center'
            }
            aria-label="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
