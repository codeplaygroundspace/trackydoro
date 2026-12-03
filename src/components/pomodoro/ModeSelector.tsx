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
    'px-4 py-2 text-xs font-medium rounded-full border transition-colors',
    active
      ? 'glass-gloss text-foreground'
      : 'text-secondary-foreground/70 hover:bg-secondary/90 hover:text-secondary-foreground border-foreground/10',
    disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
  );

export function ModeSelector({ currentMode, timerState, onSwitchMode }: ModeSelectorProps) {
  const disabled = timerState !== 'idle';

  return (
    <div className="flex flex-wrap justify-center gap-2 mb-8">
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
        displayLabel="Looooong Break"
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
  displayLabel = label,
  active,
  disabled,
  onClick,
}: {
  mode: 'shortBreak' | 'longBreak';
  label: string;
  /** Text shown on the button. The aria-label keeps the plain label. */
  displayLabel?: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const minutes = useSettingsStore((s) => s[mode]);
  const reduceMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState<{ from: number; endsAt: string } | null>(null);
  // Keeps this button above its neighbours while the pill is open or closing,
  // so the next button never draws on top of it.
  const [raised, setRaised] = useState(false);

  const open = () => {
    if (disabled || !buttonRef.current) return;
    setRaised(true);
    setExpanded({
      from: buttonRef.current.offsetWidth,
      endsAt: formatClock(new Date(Date.now() + minutes * 60_000)),
    });
  };
  const close = () => setExpanded(null);

  // Soft ease-out, no bounce. The pill stays solid so nothing shows through it:
  // it grows first, then its contents fade in. On close it shrinks back over
  // the button and only fades out at the very end.
  const ease = [0.22, 1, 0.36, 1] as const;
  const grow = reduceMotion
    ? { duration: 0 }
    : { width: { duration: 0.42, ease }, opacity: { duration: 0 } };
  const shrink = reduceMotion
    ? { duration: 0 }
    : { width: { duration: 0.28, ease }, opacity: { duration: 0.12, delay: 0.22 } };
  const contents = reduceMotion ? { duration: 0 } : { duration: 0.3, ease, delay: 0.1 };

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
        // The long break is twice as wide as the short one.
        mode === 'shortBreak' ? 'w-26' : 'w-52 max-w-full',
        raised && 'z-20',
        expanded && 'border-transparent bg-transparent hover:bg-transparent',
      )}
      aria-label={`Switch to ${label} mode, ${minutes} minutes`}
    >
      <span className={cn('transition-opacity duration-200 ease-out', expanded && 'opacity-0')}>
        {displayLabel}
      </span>

      <AnimatePresence onExitComplete={() => setRaised(false)}>
        {expanded && (
          <motion.span
            aria-hidden="true"
            className={cn(
              'glass absolute -inset-y-px -left-px z-10 flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full pl-3 pr-3.5 text-sm',
              // Soft sage edge and glow: green for rest
              'border-(--break-border) shadow-[inset_0_1px_0_var(--glass-highlight),0_8px_24px_-12px_var(--glass-shadow),0_0_16px_-4px_var(--break-glow)]',
            )}
            style={{ backgroundColor: 'var(--popover)', minWidth: expanded.from + 2 }}
            initial={{ width: expanded.from, opacity: 1 }}
            animate={{ width: 'auto', opacity: 1, transition: grow }}
            exit={{ width: expanded.from, opacity: 0, transition: shrink }}
          >
            <motion.span
              className="flex items-center gap-2.5"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={contents}
            >
              <Timer className="size-4 shrink-0 text-(--break-icon)" />
              <span className="font-semibold text-foreground">{minutes} min</span>
              <span className="text-muted-foreground/60">·</span>
              <span className="tabular-nums text-muted-foreground">{expanded.endsAt}</span>
              <Coffee className="ml-1.5 size-4 shrink-0 text-(--break-icon)" />
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
