'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// shadcn-style Select built on Radix, styled as dark frosted glass.

export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;

export function SelectTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        'group inline-flex h-10 min-w-48 items-center justify-between gap-3 rounded-full px-4',
        'glass text-sm font-medium text-foreground outline-none cursor-pointer',
        'hover:border-glass-border-hover hover:bg-glass-hover',
        'focus-visible:ring-2 focus-visible:ring-ring',
        'data-[state=open]:border-glass-border-hover data-[state=open]:bg-glass-hover',
        'data-[placeholder]:text-muted-foreground',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-muted-foreground',
            'transition-[rotate,translate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            // Nudges down on hover, flips smoothly when open.
            'group-enabled:group-hover:translate-y-0.5 group-enabled:group-hover:text-foreground',
            'group-data-[state=open]:rotate-180 group-data-[state=open]:translate-y-0 group-data-[state=open]:text-foreground',
            'motion-reduce:transition-none',
          )}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({
  className,
  children,
  position = 'popper',
  sideOffset = 8,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        sideOffset={sideOffset}
        className={cn(
          'select-content relative z-50 max-h-[var(--radix-select-content-available-height)] overflow-hidden',
          'min-w-[var(--radix-select-trigger-width)] rounded-2xl p-1.5',
          'border border-glass-border bg-glass-popover backdrop-blur-xl backdrop-saturate-150',
          'shadow-[inset_0_1px_0_var(--glass-highlight),0_24px_60px_-16px_var(--glass-shadow)]',
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center gap-2.5 rounded-xl py-2 pl-3 pr-9',
        'text-sm text-muted-foreground outline-none',
        'data-[highlighted]:bg-glass-item-hover data-[highlighted]:text-foreground',
        'data-[state=checked]:text-foreground',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex">
        <Check className="size-4 text-foreground" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
