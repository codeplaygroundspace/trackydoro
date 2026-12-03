'use client';

import { motion, useReducedMotion } from 'motion/react';
import { type ComponentProps, useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/**
 * A single-line text input whose caret is a soft glowing line. It glides to
 * each new position as you type and gently breathes instead of blinking.
 * The native caret is hidden. When text is selected, the glow hides and the
 * normal selection highlight shows.
 */
export function GlowCaretInput({
  className,
  onFocus,
  onBlur,
  onChange,
  onSelect,
  onScroll,
  ...props
}: ComponentProps<'input'>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState<{ x: number; visible: boolean }>({ x: 0, visible: false });
  // Bumped on every move so the breathing restarts and the caret stays solid while typing.
  const [moveCount, setMoveCount] = useState(0);

  const measure = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    if (start !== end) {
      setCaret((c) => ({ ...c, visible: false }));
      return;
    }
    const style = getComputedStyle(input);
    canvasRef.current ??= document.createElement('canvas');
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.font = style.font;
    const textWidth = ctx.measureText(input.value.slice(0, start)).width;
    const left = parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth);
    const right = input.clientWidth - parseFloat(style.paddingRight);
    const x = Math.min(Math.max(left + textWidth - input.scrollLeft, left), right);
    setCaret({ x, visible: true });
    setMoveCount((n) => n + 1);
  }, []);

  // Re-measure once fonts finish loading, so the first position is exact.
  useEffect(() => {
    if (!focused) return;
    document.fonts?.ready.then(measure);
  }, [focused, measure]);

  return (
    <div className="relative">
      <input
        ref={inputRef}
        className={cn('caret-transparent', className)}
        onFocus={(e) => {
          setFocused(true);
          requestAnimationFrame(measure);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onChange={(e) => {
          onChange?.(e);
          requestAnimationFrame(measure);
        }}
        onSelect={(e) => {
          measure();
          onSelect?.(e);
        }}
        onScroll={(e) => {
          measure();
          onScroll?.(e);
        }}
        {...props}
      />
      {focused && caret.visible && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 h-[1.15em] w-0.5 -translate-y-1/2"
          initial={false}
          animate={{ x: caret.x - 1 }}
          transition={
            reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 900, damping: 50 }
          }
        >
          <span key={moveCount} className="glow-caret block h-full w-full rounded-full" />
        </motion.span>
      )}
    </div>
  );
}
