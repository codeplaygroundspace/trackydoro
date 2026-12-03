'use client';

import { FolderPlus, GripVertical, SquarePen, Trash2 } from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';

import {
  getCategoryBackgroundColor,
  getDayData,
  getSquareColor,
  WEEKDAY_HEADERS,
} from '@/lib/category-utils';
import { formatTarget } from '@/lib/date-utils';
import { projectWeek, weekDays } from '@/lib/stats';
import { Category, CategoryData } from '@/types';

import { CategorySquare } from './CategorySquare';

interface CategoryGridProps {
  categories: Category[];
  categoryData: CategoryData[];
  editingCategory: string | null;
  onEdit: (categoryId: string) => void;
  onDelete: (category: Category) => void;
  onReorder: (newOrder: Category[]) => void;
  editForm: (category: Category) => React.ReactNode;
  /** Monday of the week the cards show. */
  weekStart: string;
  today: string;
}

export function CategoryGrid({
  categories,
  categoryData,
  editingCategory,
  onEdit,
  onDelete,
  onReorder,
  editForm,
  weekStart,
  today,
}: CategoryGridProps) {
  const days = weekDays(weekStart);

  if (categories.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FolderPlus aria-hidden="true" className="mx-auto mb-3 size-6 opacity-60" />
        <div className="text-sm font-medium text-foreground/80">No projects yet</div>
        <div className="text-xs mt-1">Add one to start tracking your focus.</div>
      </div>
    );
  }

  return (
    <Reorder.Group axis="y" values={categories} onReorder={onReorder} className="space-y-4">
      {categories.map((category, index) => (
        <CategoryCard
          key={category.id}
          category={category}
          categoryData={categoryData}
          isEditing={editingCategory === category.id}
          days={days}
          weekStart={weekStart}
          today={today}
          onEdit={onEdit}
          onDelete={onDelete}
          editForm={editForm}
          onMove={(direction) => {
            const target = index + direction;
            if (target < 0 || target >= categories.length) return;
            const next = [...categories];
            [next[index], next[target]] = [next[target], next[index]];
            onReorder(next);
          }}
        />
      ))}
    </Reorder.Group>
  );
}

interface CategoryCardProps {
  category: Category;
  categoryData: CategoryData[];
  isEditing: boolean;
  days: string[];
  weekStart: string;
  today: string;
  onEdit: (categoryId: string) => void;
  onDelete: (category: Category) => void;
  onMove: (direction: -1 | 1) => void;
  editForm: (category: Category) => React.ReactNode;
}

function CategoryCard({
  category,
  categoryData,
  isEditing,
  days,
  weekStart,
  today,
  onEdit,
  onDelete,
  onMove,
  editForm,
}: CategoryCardProps) {
  const controls = useDragControls();
  const week = projectWeek(categoryData, category, weekStart, today);

  return (
    <Reorder.Item
      value={category}
      // Only the grip starts a drag. When the whole card was draggable, a
      // swipe on a phone was read as both a scroll and a drag, so neither worked.
      dragListener={false}
      dragControls={controls}
      className="bg-card backdrop-blur rounded-xl p-4 hover:bg-card transition-colors duration-200"
      whileDrag={{
        scale: 1.02,
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        zIndex: 1000,
      }}
    >
      {/* Category Header */}
      <div className="flex items-center justify-between mb-3">
        {isEditing ? (
          editForm(category)
        ) : (
          <>
            <h3 className="text-base font-semibold flex min-w-0 items-center gap-2">
              <span
                className="w-3 h-3 shrink-0 rounded"
                style={{ backgroundColor: getCategoryBackgroundColor(category) }}
              />
              <span className="truncate">{category.name}</span>
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                // touch-none stops the browser from scrolling the page while the grip is held.
                className="-m-2 p-2 touch-none text-muted-foreground hover:text-foreground transition-colors cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                aria-label={`Reorder ${category.name}. Drag, or use the up and down arrow keys.`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  controls.start(e);
                }}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                  e.preventDefault();
                  // Keep the page's own arrow shortcuts from also running.
                  e.stopPropagation();
                  onMove(e.key === 'ArrowUp' ? -1 : 1);
                }}
              >
                <GripVertical className="w-4 h-4" />
              </button>
              <button
                onClick={() => onEdit(category.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEdit(category.id);
                  }
                }}
                className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring rounded"
                aria-label={`Edit ${category.name} project`}
                tabIndex={0}
              >
                <SquarePen className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(category)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onDelete(category);
                  }
                }}
                className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring rounded"
                aria-label={`Delete ${category.name} project`}
                tabIndex={0}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* The week the page is showing, one square a day, coloured by progress to the target. */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, i) => {
          const { minutes, pomodoros } = getDayData(categoryData, category.id, date);
          return (
            <div key={date} className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className="text-[8px] text-muted-foreground/60 font-medium mb-0.5"
              >
                {WEEKDAY_HEADERS[i]}
              </span>
              <CategorySquare
                date={date}
                minutes={minutes}
                pomodoros={pomodoros}
                color={getSquareColor(categoryData, category, date)}
                isToday={date === today}
                isFuture={date > today}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mt-3 pt-3 border-t border-border/20">
        <span>Target {formatTarget(category.target)} a day</span>
        {week.possibleDays > 0 && (
          <span>
            Met {week.goalDays} of {week.possibleDays} {week.possibleDays === 1 ? 'day' : 'days'}
          </span>
        )}
      </div>
    </Reorder.Item>
  );
}
