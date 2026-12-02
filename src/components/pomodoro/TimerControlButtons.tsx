'use client';

import { Pause, Play, RotateCcw } from 'lucide-react';

import { TimerState } from '@/types';

interface TimerControlButtonsProps {
  timerState: TimerState;
  hasCategories: boolean;
  selectedCategory: string;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

export function TimerControlButtons({
  timerState,
  hasCategories,
  selectedCategory,
  onStart,
  onPause,
  onResume,
  onReset,
}: TimerControlButtonsProps) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-4">
        {/* Main control button */}
        <div>
          {timerState === 'idle' && hasCategories && (
            <button
              onClick={onStart}
              disabled={!selectedCategory}
              className={
                'bg-primary hover:bg-primary/85 text-primary-foreground rounded-full font-semibold transition-all duration-200 transform shadow-lg cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none w-16 h-16 flex items-center justify-center'
              }
              aria-label="Start timer (Spacebar)"
            >
              <Play className="size-7 translate-x-0.5" fill="currentColor" />
            </button>
          )}

          {timerState === 'running' && (
            <button
              onClick={onPause}
              className={
                'bg-primary hover:bg-primary/85 text-primary-foreground rounded-full font-semibold transition-all duration-200 transform shadow-lg cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background w-16 h-16 flex items-center justify-center'
              }
              aria-label="Pause timer (Spacebar)"
            >
              <Pause className="size-7" fill="currentColor" />
            </button>
          )}

          {timerState === 'paused' && (
            <button
              onClick={onResume}
              className={
                'bg-primary hover:bg-primary/85 text-primary-foreground rounded-full font-semibold transition-all duration-200 transform shadow-lg cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background w-16 h-16 flex items-center justify-center'
              }
              aria-label="Resume timer (Spacebar)"
            >
              <Play className="size-7 translate-x-0.5" fill="currentColor" />
            </button>
          )}
        </div>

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
