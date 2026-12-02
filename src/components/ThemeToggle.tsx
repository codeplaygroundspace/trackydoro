'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useSyncExternalStore } from 'react';

import { MoonIcon, SunIcon } from '@/components/icons';
import { getTheme, setTheme, subscribeTheme, type Theme } from '@/lib/theme';

// Glass light switch: a glowing yellow knob means light mode is on.
// Slide it across and it dims to dark glass with a moon for dark mode.

const KNOB_TRAVEL = 24; // track 56px - knob 24px - 2 x 4px padding

export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, getTheme, () => 'dark');
  const reduceMotion = useReducedMotion();
  const isLight = theme === 'light';

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 520, damping: 34, mass: 0.8 };
  const fade = { duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' as const };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label="Light mode"
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      className="glass relative h-8 w-14 shrink-0 cursor-pointer overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Warm ambient spill across the track when the light is on */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse 80% 120% at 25% 50%, rgb(255 214 10 / 0.35), transparent 70%)',
        }}
        initial={false}
        animate={{ opacity: isLight ? 1 : 0 }}
        transition={fade}
      />

      <motion.span
        aria-hidden="true"
        className="absolute left-1 top-1 size-6 rounded-full"
        initial={false}
        animate={{ x: isLight ? 0 : KNOB_TRAVEL }}
        transition={spring}
      >
        {/* Dark knob: glossy black glass */}
        <span
          className="absolute inset-0 flex items-center justify-center rounded-full text-neutral-300"
          style={{
            background:
              'radial-gradient(circle at 35% 30%, oklch(0.5 0 0) 0%, oklch(0.27 0 0) 55%, oklch(0.16 0 0) 100%)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.25), 0 2px 6px rgb(0 0 0 / 0.5)',
          }}
        >
          <MoonIcon className="size-3" />
        </span>

        {/* Light knob: glowing yellow, fades in over the dark one */}
        <motion.span
          className="absolute inset-0 flex items-center justify-center rounded-full text-amber-800"
          style={{
            background:
              'radial-gradient(circle at 35% 30%, #fffbe6 0%, #ffe76a 32%, #ffcc00 68%, #e6a700 100%)',
            boxShadow:
              'inset 0 1px 1px rgb(255 255 255 / 0.9), 0 0 10px 2px rgb(255 204 0 / 0.65), 0 0 24px 6px rgb(255 204 0 / 0.3)',
          }}
          initial={false}
          animate={{ opacity: isLight ? 1 : 0, scale: isLight ? 1 : 0.85 }}
          transition={fade}
        >
          <SunIcon className="size-3" />
        </motion.span>
      </motion.span>
    </button>
  );
}
