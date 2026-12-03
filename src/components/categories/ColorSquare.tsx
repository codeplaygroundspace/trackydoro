import { categoryColor, type CategoryColorKey } from '@/lib/theme-colors';
import { cn } from '@/lib/utils';

interface ColorSquareProps {
  colorKey: CategoryColorKey;
  className?: string;
}

/** A project's colour as a small rounded square. Size it with a `size-*` class. */
export function ColorSquare({ colorKey, className }: ColorSquareProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block size-3 shrink-0 rounded-[4px]', className)}
      style={{ backgroundColor: categoryColor(colorKey) }}
    />
  );
}
