'use client';

import { Plus } from 'lucide-react';

import { ColorSquare } from '@/components/categories';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui';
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
    <Select
      value={selectedCategory || undefined}
      onValueChange={handleValueChange}
      disabled={timerState !== 'idle'}
    >
      <SelectTrigger aria-label="Select project for timer">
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
  );
}
