'use client';

import { Check } from 'lucide-react';
import { useId, useState } from 'react';

import { GlowCaretInput } from '@/components/ui';
import { CATEGORY_COLOR_KEYS, normalizeColorKey } from '@/lib/theme-colors';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/useSettingsStore';
import { Category } from '@/types';

import { ColorSquare } from './ColorSquare';

interface CategoryFormProps {
  initialValues?: Category;
  onSubmit: (name: string, colorKey: Category['colorKey'], target: number) => void;
  onCancel: () => void;
}

const MAX_NAME_LENGTH = 40;
const MAX_TARGET_MINUTES = 24 * 60;
const TARGET_PRESETS = [30, 60, 120, 240];

const inputClass =
  'bg-secondary text-secondary-foreground rounded-lg px-3 py-2 outline-none ring-1 ring-inset ring-glass-border focus:ring-2 focus:ring-ring placeholder:text-muted-foreground';

// Shared by Cancel and the submit button: smooth colour and shadow change, no movement.
const buttonBase =
  'px-4 py-2 rounded-lg cursor-pointer outline-none transition-[background-color,box-shadow] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-ring';

function formatPreset(minutes: number) {
  return minutes < 60 ? `${minutes} min` : `${minutes / 60} h`;
}

function clampNumber(value: string, max: number) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n) || n < 0) return 0;
  return Math.min(n, max);
}

/**
 * A form component for creating and editing categories.
 */
export function CategoryForm({ initialValues, onSubmit, onCancel }: CategoryFormProps) {
  const id = useId();
  const pomodoroLength = useSettingsStore((s) => s.pomodoro);

  const initialTarget = initialValues?.target || 60;
  const [name, setName] = useState(initialValues?.name || '');
  const [colorKey, setColorKey] = useState<Category['colorKey']>(
    initialValues ? normalizeColorKey(initialValues.colorKey) : 'emerald',
  );
  const [hours, setHours] = useState(Math.floor(initialTarget / 60));
  const [minutes, setMinutes] = useState(initialTarget % 60);
  const [triedSubmit, setTriedSubmit] = useState(false);

  const totalMinutes = Math.min(hours * 60 + minutes, MAX_TARGET_MINUTES);
  const nameError = name.trim() === '' ? 'Give your project a name.' : null;
  const targetError = totalMinutes === 0 ? 'Set a daily target above 0.' : null;
  const pomodoros = Math.max(1, Math.round(totalMinutes / pomodoroLength));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameError || targetError) {
      setTriedSubmit(true);
      return;
    }
    onSubmit(name.trim(), colorKey, totalMinutes);
  };

  const setTarget = (total: number) => {
    setHours(Math.floor(total / 60));
    setMinutes(total % 60);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Name */}
      <div>
        <label htmlFor={`${id}-name`} className="block text-sm font-medium mb-1.5">
          Name
        </label>
        <GlowCaretInput
          id={`${id}-name`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Thesis writing"
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          autoFocus
          aria-invalid={triedSubmit && !!nameError}
          aria-describedby={triedSubmit && nameError ? `${id}-name-error` : undefined}
          className={cn(
            inputClass,
            'w-full',
            triedSubmit && nameError && 'ring-2 ring-destructive',
          )}
        />
        {triedSubmit && nameError && (
          <p id={`${id}-name-error`} className="text-destructive text-xs mt-1.5">
            {nameError}
          </p>
        )}
      </div>

      {/* Colour */}
      <div>
        <p id={`${id}-color`} className="block text-sm font-medium mb-2">
          Colour
        </p>
        <ColorKeySwatches labelledBy={`${id}-color`} selected={colorKey} onSelect={setColorKey} />
      </div>

      {/* Daily target */}
      <div>
        <p id={`${id}-target`} className="block text-sm font-medium">
          Daily target
        </p>
        <p className="text-xs text-muted-foreground mb-2">
          How long you want to spend on this each day.
        </p>

        <div role="group" aria-labelledby={`${id}-target`} className="flex flex-wrap gap-2 mb-2">
          {TARGET_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTarget(preset)}
              aria-pressed={totalMinutes === preset}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm transition-colors cursor-pointer outline-none',
                'focus-visible:ring-2 focus-visible:ring-ring',
                totalMinutes === preset
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
              )}
            >
              {formatPreset(preset)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={hours}
            onChange={(e) => {
              const h = clampNumber(e.target.value, 24);
              setHours(h);
              if (h === 24) setMinutes(0);
            }}
            onFocus={(e) => e.target.select()}
            className={cn(inputClass, 'w-16 text-center')}
            aria-label="Target hours"
          />
          <span className="text-sm text-muted-foreground">h</span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={minutes}
            onChange={(e) => setMinutes(hours === 24 ? 0 : clampNumber(e.target.value, 59))}
            onFocus={(e) => e.target.select()}
            className={cn(inputClass, 'w-16 text-center')}
            aria-label="Target minutes"
          />
          <span className="text-sm text-muted-foreground">min</span>
          <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">
            {targetError ? null : (
              <>
                <span aria-hidden="true">🍅 </span>
                About {pomodoros} {pomodoros === 1 ? 'pomodoro' : 'pomodoros'}
              </>
            )}
          </span>
        </div>
        {triedSubmit && targetError && (
          <p className="text-destructive text-xs mt-1.5">{targetError}</p>
        )}
      </div>

      <div className="flex gap-2 justify-end pt-2">
        <button
          type="button"
          onClick={onCancel}
          className={cn(
            buttonBase,
            'bg-secondary text-secondary-foreground ring-1 ring-inset ring-transparent hover:bg-foreground/10 hover:ring-glass-border-hover',
          )}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={cn(
            buttonBase,
            'font-semibold bg-primary text-primary-foreground hover:bg-primary/85 hover:shadow-[0_8px_20px_-8px_var(--glass-shadow)]',
          )}
        >
          {initialValues ? 'Save changes' : 'Add project'}
        </button>
      </div>
    </form>
  );
}

type ColorKeySwatchesProps = {
  labelledBy: string;
  selected: Category['colorKey'];
  onSelect: (key: Category['colorKey']) => void;
};

const ColorKeySwatches = ({ labelledBy, selected, onSelect }: ColorKeySwatchesProps) => {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex gap-2 flex-wrap">
      {CATEGORY_COLOR_KEYS.map((key) => {
        const isSelected = selected === key;
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={label}
            title={label}
            onClick={() => onSelect(key)}
            className={cn(
              'relative flex items-center justify-center rounded-lg cursor-pointer outline-none',
              'transition-transform duration-150 hover:scale-110',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
              isSelected && 'ring-2 ring-foreground ring-offset-2 ring-offset-card',
            )}
          >
            <ColorSquare colorKey={key} className="size-8 rounded-lg" />
            {isSelected && (
              <Check className="absolute size-4 text-black/70" strokeWidth={3} aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
};
