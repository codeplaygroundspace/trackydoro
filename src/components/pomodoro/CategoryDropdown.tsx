'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui';
import { Category, TimerState } from '@/types';

interface CategoryDropdownProps {
  categories: Category[];
  selectedCategory: string;
  timerState: TimerState;
  onCategoryChange: (categoryId: string) => void;
}

export function CategoryDropdown({
  categories,
  selectedCategory,
  timerState,
  onCategoryChange,
}: CategoryDropdownProps) {
  if (categories.length === 0) {
    return <div className="text-muted-foreground text-xs">Add a project to get started</div>;
  }

  return (
    <Select
      value={selectedCategory || undefined}
      onValueChange={onCategoryChange}
      disabled={timerState !== 'idle'}
    >
      <SelectTrigger aria-label="Select project for timer">
        <SelectValue placeholder="What're you going to be working on?" />
      </SelectTrigger>
      <SelectContent>
        {categories.map((cat) => (
          <SelectItem key={cat.id} value={cat.id}>
            {cat.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
