'use client';

import { Flame } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

import { currentStreak, formatDuration, localDayKey, minutesForCategoryOnDay } from '@/lib/stats';
import { categoryColor } from '@/lib/theme-colors';
import { useStore } from '@/store/useStore';
import type { Category } from '@/types';

interface TodayStripProps {
  category?: Category;
}

/**
 * The line under the timer: the streak (once there is one), and how far today's focus on the
 * selected project is towards its daily target (once there is some). Hidden until then. Gives a reason to do one
 * more pomodoro today and to come back tomorrow.
 */
export function TodayStrip({ category }: TodayStripProps) {
  const reduceMotion = useReducedMotion();
  const categoryData = useStore((s) => s.categoryData);

  const { streak, minutes } = useMemo(() => {
    const today = localDayKey();
    return {
      streak: currentStreak(categoryData, today),
      minutes: category ? minutesForCategoryOnDay(categoryData, category.id, today) : 0,
    };
  }, [categoryData, category]);

  // Nothing to say before the first pomodoro: "0m of 1h 30m today" is just noise.
  const showProgress = minutes > 0;
  if (!category || (streak === 0 && !showProgress)) return null;

  const target = Math.max(category.target, 1);
  const progress = Math.min(minutes / target, 1);
  const reached = minutes >= target;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-center gap-3 text-xs text-muted-foreground select-none"
    >
      {/* The streak only appears once there is one: "No streak yet" reads as a scolding. */}
      {streak > 0 && (
        <>
          <span
            className="inline-flex items-center gap-1"
            title={`${streak} day${streak === 1 ? '' : 's'} in a row`}
          >
            <Flame aria-hidden="true" className="size-3.5 text-amber-500" />
            {streak}-day streak
          </span>
          {showProgress && (
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
          )}
        </>
      )}

      {showProgress && (
        <span className="inline-flex items-center gap-2">
          <span
            role="progressbar"
            aria-label={`${category.name} today`}
            aria-valuemin={0}
            aria-valuemax={target}
            aria-valuenow={Math.min(minutes, target)}
            className="relative h-1 w-14 overflow-hidden rounded-full bg-muted"
          >
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ backgroundColor: categoryColor(category.colorKey) }}
              initial={false}
              animate={{ width: `${progress * 100}%` }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              }
            />
          </span>
          <span className="tabular-nums">
            {reached
              ? `${category.name} target reached`
              : `${formatDuration(minutes)} of ${formatDuration(target)} today`}
          </span>
        </span>
      )}
    </motion.div>
  );
}
