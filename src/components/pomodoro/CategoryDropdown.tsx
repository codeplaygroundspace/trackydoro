'use client';

import { Plus } from 'lucide-react';

import { ColorSquare } from '@/components/categories';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Category, TimerState } from '@/types';

// Picking this item opens the add-project modal instead of selecting a project.
const ADD_PROJECT_VALUE = '__add-project__';

interface CategoryDropdownProps {
  categories: Category[];
  selectedCategory: string;
  timerState: TimerState;
  onCategoryChange: (categoryId: string) => void;
  onAddProject: () => void;
}

export function CategoryDropdown({
  categories,
  selectedCategory,
  timerState,
  onCategoryChange,
  onAddProject,
}: CategoryDropdownProps) {
  if (categories.length === 0) {
    return (
      <button
        type="button"
        onClick={onAddProject}
        className="glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-foreground cursor-pointer outline-none hover:border-glass-border-hover hover:bg-glass-hover focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Plus className="size-4" aria-hidden="true" />
        Add a project to get started
      </button>
    );
  }

  const handleValueChange = (value: string) => {
    if (value === ADD_PROJECT_VALUE) {
      onAddProject();
      return;
    }
    onCategoryChange(value);
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {/* Small label so first-time users know what this line is, even with no
          hover (phones). The trigger's aria-label already says it for screen readers. */}
      <span
        aria-hidden="true"
        className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/70 select-none"
      >
        Project
      </span>
      <Select
        value={selectedCategory || undefined}
        onValueChange={handleValueChange}
        disabled={timerState !== 'idle'}
      >
        <SelectTrigger
          aria-label="Select project for timer"
          // Plain text by default. The glass pill appears on hover, keyboard focus or while open.
          className={cn(
            'border-transparent bg-transparent shadow-none transition-[background-color,border-color,box-shadow] duration-200',
            // At rest the square, name and arrow sit together as one item, and
            // there is no blur, so the background grid runs cleanly behind it.
            'min-w-0 gap-2.5 backdrop-blur-none',
            'enabled:hover:backdrop-blur-md focus-visible:backdrop-blur-md data-[state=open]:backdrop-blur-md',
            'enabled:hover:shadow-[inset_0_1px_0_var(--glass-highlight),0_8px_24px_-12px_var(--glass-shadow)]',
            'focus-visible:border-glass-border focus-visible:bg-glass',
            'disabled:hover:border-transparent disabled:hover:bg-transparent',
            'data-[state=open]:shadow-[inset_0_1px_0_var(--glass-highlight),0_8px_24px_-12px_var(--glass-shadow)]',
          )}
        >
          <SelectValue placeholder="What're you going to be working on?" />
        </SelectTrigger>
        <SelectContent>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {/* Inside ItemText, so the trigger shows the selected project's square too. */}
              <span className="inline-flex items-center gap-2.5">
                <ColorSquare colorKey={cat.colorKey} />
                {cat.name}
              </span>
            </SelectItem>
          ))}
          <div role="separator" className="my-1.5 h-px bg-glass-border" />
          <SelectItem value={ADD_PROJECT_VALUE}>
            <span className="inline-flex items-center gap-2.5">
              <Plus className="size-3" aria-hidden="true" />
              Add new project
            </span>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
