'use client';

import { Coffee, Timer } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/useSettingsStore';
import { TimerMode, TimerState } from '@/types';

interface ModeSelectorProps {
  currentMode: TimerMode;
  timerState: TimerState;
  onSwitchMode: (mode: TimerMode) => void;
}

const modeButton = (active: boolean, disabled: boolean) =>
  cn(
    'px-4 py-2 text-xs font-medium rounded-lg transition-colors',
    active
      ? 'bg-secondary/50 text-secondary-foreground border border-foreground'
      : 'text-secondary-foreground/70 hover:bg-secondary/90 hover:text-secondary-foreground border border-foreground/10',
    disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
  );

export function ModeSelector({ currentMode, timerState, onSwitchMode }: ModeSelectorProps) {
  const disabled = timerState !== 'idle';

  return (
    <div className="flex justify-center gap-2 mb-8">
      <button
        onClick={() => onSwitchMode('pomodoro')}
        disabled={disabled}
        className={modeButton(currentMode === 'pomodoro', disabled)}
        aria-label="Switch to Focus mode"
      >
        Focus
      </button>
      <BreakButton
        mode="shortBreak"
        label="Short Break"
        active={currentMode === 'shortBreak'}
        disabled={disabled}
        onClick={() => onSwitchMode('shortBreak')}
      />
      <BreakButton
        mode="longBreak"
        label="Long Break"
        active={currentMode === 'longBreak'}
        disabled={disabled}
        onClick={() => onSwitchMode('longBreak')}
      />
    </div>
  );
}

const formatClock = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/**
 * On hover or keyboard focus, a glass pill grows out of the button to the
 * right and shows the break length and the time it would end if started now.
 * It overlays the row, so the other buttons don't move.
 */
function BreakButton({
  mode,
  label,
  active,
  disabled,
  onClick,
}: {
  mode: 'shortBreak' | 'longBreak';
  label: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const minutes = useSettingsStore((s) => s[mode]);
  const reduceMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState<{ from: number; endsAt: string } | null>(null);

  const open = () => {
    if (disabled || !buttonRef.current) return;
    setExpanded({
      from: buttonRef.current.offsetWidth,
      endsAt: formatClock(new Date(Date.now() + minutes * 60_000)),
    });
  };
  const close = () => setExpanded(null);

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 420, damping: 34 };

  return (
    <button
      ref={buttonRef}
      onClick={onClick}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && open()}
      onBlur={close}
      disabled={disabled}
      className={cn(
        'relative',
        modeButton(active, disabled),
        expanded && 'border-transparent bg-transparent hover:bg-transparent',
      )}
      aria-label={`Switch to ${label} mode, ${minutes} minutes`}
    >
      <span className={cn('transition-opacity duration-150', expanded && 'opacity-0')}>
        {label}
      </span>

      <AnimatePresence>
        {expanded && (
          <motion.span
            aria-hidden="true"
            className="glass absolute -inset-y-px -left-px z-10 flex items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full pl-3 pr-3.5 text-sm"
            style={{ backgroundColor: 'var(--popover)' }}
            initial={{ width: expanded.from, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: expanded.from, opacity: 0 }}
            transition={transition}
          >
            <Timer className="size-4 shrink-0 text-muted-foreground" />
            <span className="font-semibold text-foreground">{minutes} min</span>
            <span className="text-muted-foreground/60">·</span>
            <span className="tabular-nums text-muted-foreground">{expanded.endsAt}</span>
            <Coffee className="ml-1.5 size-4 shrink-0 text-muted-foreground" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
