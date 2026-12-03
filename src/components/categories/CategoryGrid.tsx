'use client';

import { FolderPlus, GripVertical, SquarePen, Trash2 } from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';

import { getCategoryBackgroundColor, getDayData, getSquareColor } from '@/lib/category-utils';
import { formatTarget } from '@/lib/date-utils';
import { dayKeyToDate, projectWeek, shortWeekday, weekDays } from '@/lib/stats';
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
  /** Monday of the week the rows show. */
  weekStart: string;
  today: string;
}

/**
 * The week as a small habit tracker: one header row with the days (today
 * circled, like Google Calendar), then a row of squares per project lined up
 * under it.
 */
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
    <div>
      <WeekHeader days={days} today={today} />
      <Reorder.Group
        axis="y"
        values={categories}
        onReorder={onReorder}
        className="divide-y divide-border/30"
      >
        {categories.map((category, index) => (
          <ProjectRow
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
    </div>
  );
}

function WeekHeader({ days, today }: { days: string[]; today: string }) {
  return (
    <div className="grid grid-cols-7 gap-1.5 border-b border-border/30 pb-3">
      {days.map((date) => {
        const isToday = date === today;
        return (
          <div
            key={date}
            className="flex flex-col items-center gap-1"
            aria-current={isToday ? 'date' : undefined}
          >
            <span
              className={`text-[10px] font-medium uppercase tracking-wide ${
                isToday ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              {shortWeekday(date)}
            </span>
            <span
              className={`grid size-7 place-items-center rounded-full text-sm tabular-nums ${
                isToday
                  ? 'bg-primary font-semibold text-primary-foreground'
                  : date > today
                    ? 'text-muted-foreground/60'
                    : 'text-foreground'
              }`}
            >
              {dayKeyToDate(date).getDate()}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface ProjectRowProps {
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

function ProjectRow({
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
}: ProjectRowProps) {
  const controls = useDragControls();
  const week = projectWeek(categoryData, category, weekStart, today);
  const iconButton =
    'rounded p-1 text-muted-foreground transition-colors hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <Reorder.Item
      value={category}
      // Only the grip starts a drag. When the whole card was draggable, a
      // swipe on a phone was read as both a scroll and a drag, so neither worked.
      dragListener={false}
      dragControls={controls}
      className="relative bg-transparent py-4"
      whileDrag={{ scale: 1.02, zIndex: 1000 }}
    >
      {isEditing ? (
        <div className="mb-3">{editForm(category)}</div>
      ) : (
        <div className="mb-3 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-sm"
            style={{ backgroundColor: getCategoryBackgroundColor(category) }}
          />
          <h3 className="min-w-0 truncate text-sm font-semibold text-foreground">
            {category.name}
          </h3>
          <span className="shrink-0 text-xs text-muted-foreground">
            {formatTarget(category.target)} a day
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              // touch-none stops the browser from scrolling the page while the grip is held.
              className={`${iconButton} touch-none cursor-grab active:cursor-grabbing`}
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
              <GripVertical className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(category.id)}
              className={iconButton}
              aria-label={`Edit ${category.name} project`}
            >
              <SquarePen className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(category)}
              className={`${iconButton} hover:text-destructive`}
              aria-label={`Delete ${category.name} project`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Lined up under the day header: one square a day, coloured by progress to the target. */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((date) => {
          const { minutes, pomodoros } = getDayData(categoryData, category.id, date);
          return (
            <CategorySquare
              key={date}
              date={date}
              minutes={minutes}
              pomodoros={pomodoros}
              color={getSquareColor(categoryData, category, date)}
              isToday={date === today}
              isFuture={date > today}
            />
          );
        })}
      </div>

      {week.possibleDays > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          Target met {week.goalDays} of {week.possibleDays}{' '}
          {week.possibleDays === 1 ? 'day' : 'days'}
        </p>
      )}
    </Reorder.Item>
  );
}
