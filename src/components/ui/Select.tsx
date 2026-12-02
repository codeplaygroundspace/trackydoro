'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// shadcn-style Select built on Radix, styled as dark frosted glass.

export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

const ChevronDown = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M4 6l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Check = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M3.5 8.5l3 3 6-7"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function SelectTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        'group inline-flex h-10 min-w-48 items-center justify-between gap-3 rounded-full px-4',
        'border border-white/10 bg-white/[0.04] backdrop-blur-md',
        'shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_8px_24px_-12px_rgb(0_0_0/0.8)]',
        'text-sm font-medium text-neutral-100 outline-none cursor-pointer',
        'hover:border-white/20 hover:bg-white/[0.07]',
        'focus-visible:ring-2 focus-visible:ring-white/50',
        'data-[state=open]:border-white/20 data-[state=open]:bg-white/[0.07]',
        'data-[placeholder]:text-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="size-4 shrink-0 text-neutral-400 transition-transform duration-200 group-data-[state=open]:rotate-180" />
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
          'border border-white/10 bg-neutral-900/70 backdrop-blur-xl backdrop-saturate-150',
          'shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_24px_60px_-16px_rgb(0_0_0/0.9)]',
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
        'text-sm text-neutral-300 outline-none',
        'data-[highlighted]:bg-white/[0.08] data-[highlighted]:text-white',
        'data-[state=checked]:text-white',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex">
        <Check className="size-4 text-white" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
