'use client';

import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Plus,
  Target,
  Timer,
} from 'lucide-react';
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';

import {
  FocusCalendar,
  panelClass,
  PeakProductivityTimes,
  ProjectsThisWeek,
  StatCard,
  WeeklyChart,
} from '@/components/analytics';
import { AddProjectModal, CategoryForm, CategoryGrid } from '@/components/categories';
import { AppLayout, PageContainer } from '@/components/layouts';
import { ConfirmDialog } from '@/components/ui';
import { CategoryGridSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAppLoading } from '@/hooks';
import { useGlobalKeyboardShortcuts, useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import {
  addDays,
  compareWeeks,
  currentStreak,
  daysElapsed,
  firstActiveDay,
  formatDuration,
  heatmap,
  localDayKey,
  projectWeek,
  shortDate,
  summarizeWeek,
  weekByDay,
  weekdayName,
  weekStart,
} from '@/lib/stats';
import { categoryColor } from '@/lib/theme-colors';
import { useStore } from '@/store/useStore';
import { Category } from '@/types';

const noSubscribe = () => () => {};

export default function AnalyticsPage() {
  // Get state and actions from Zustand store
  const categories = useStore((state) => state.categories);
  const categoryData = useStore((state) => state.categoryData);
  const selectedCategory = useStore((state) => state.selectedCategory);
  const setSelectedCategory = useStore((state) => state.setSelectedCategory);
  const updateCategory = useStore((state) => state.updateCategory);
  const deleteCategory = useStore((state) => state.deleteCategory);
  const reorderCategories = useStore((state) => state.reorderCategories);
  const logs = useStore((state) => state.logs);

  // Use consolidated loading hook
  const isLoading = useAppLoading();

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const handleDeleteCategory = () => {
    if (deletingCategory) {
      deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
    }
  };

  // "Today" comes from the browser's clock and time zone, so it's set after
  // mount: the server would render a different day for some people.
  const today = useSyncExternalStore(noSubscribe, localDayKey, () => null);
  const [pickedWeek, setWeek] = useState<string | null>(null);
  const week = pickedWeek ?? (today ? weekStart(today) : null);

  const stats = useMemo(() => {
    if (!today || !week) return null;
    const thisWeek = weekStart(today);
    const first = firstActiveDay(categoryData);
    const possibleDays = daysElapsed(week, today);

    const summary = summarizeWeek(categoryData, categories, week);
    const comparison = compareWeeks(categoryData, week, today);
    const projects = categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: categoryColor(category.colorKey),
      ...projectWeek(categoryData, category, week, today),
    }));
    const goalDays = projects.reduce((sum, p) => sum + p.goalDays, 0);
    const goalChances = projects.reduce((sum, p) => sum + p.possibleDays, 0);

    // When pomodoros happen, from the session log (the hour each one started,
    // in local time). Only sessions finished since logging began are counted.
    const counts = new Array<number>(24).fill(0);
    for (const log of logs) {
      const started = new Date(new Date(log.completedAt).getTime() - log.minutes * 60_000);
      counts[started.getHours()]++;
    }
    const hourly = logs.length === 0 ? [] : counts.map((count, hour) => ({ hour, count }));

    return {
      isCurrentWeek: week === thisWeek,
      canGoBack: first !== null && week > weekStart(first),
      canGoForward: week < thisWeek,
      possibleDays,
      summary,
      comparison,
      projects,
      goalDays,
      goalChances,
      streak: currentStreak(categoryData, today),
      days: weekByDay(categoryData, week),
      calendar: heatmap(categoryData, categories, today, 26),
      hourly,
    };
  }, [categories, categoryData, logs, today, week]);

  // Handle category navigation with arrow keys
  const handleCategoryNavigation = useCallback(
    (direction: 'up' | 'down') => {
      if (categories.length === 0) return;

      const currentIndex = categories.findIndex((cat) => cat.id === selectedCategory);
      let newIndex: number;

      if (direction === 'up') {
        newIndex = currentIndex <= 0 ? categories.length - 1 : currentIndex - 1;
      } else {
        newIndex = currentIndex >= categories.length - 1 ? 0 : currentIndex + 1;
      }

      setSelectedCategory(categories[newIndex].id);
    },
    [categories, selectedCategory, setSelectedCategory],
  );

  const { modifierKey } = useGlobalKeyboardShortcuts();

  // Keyboard shortcuts for category management
  useKeyboardShortcuts(
    [
      {
        key: 'n',
        ctrl: modifierKey === 'ctrl',
        cmd: modifierKey === 'cmd',
        handler: () => setShowAddCategory(true),
      },
      {
        key: 'ArrowUp',
        handler: () => handleCategoryNavigation('up'),
      },
      {
        key: 'ArrowDown',
        handler: () => handleCategoryNavigation('down'),
      },
      // Number keys for quick category selection
      ...Array.from({ length: 9 }, (_, i) => ({
        key: String(i + 1),
        handler: () => {
          if (categories[i]) {
            setSelectedCategory(categories[i].id);
          }
        },
      })),
    ],
    !isLoading,
  );

  return (
    <AppLayout background="plain">
      <PageContainer>
        <h1 className="mb-6 text-2xl font-bold text-foreground">Analytics</h1>

        {!isLoading && stats && week && today ? (
          <div className="space-y-6">
            <WeekSummary
              summary={stats.summary}
              isCurrentWeek={stats.isCurrentWeek}
              streak={stats.streak}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
              {/* The week: which one it is, its days with today circled, and each project under them. */}
              <section className={`${panelClass} lg:col-span-1 lg:self-start`}>
                <WeekNavigator
                  label={
                    stats.isCurrentWeek
                      ? 'This week'
                      : week === addDays(weekStart(today), -7)
                        ? 'Last week'
                        : `Week of ${shortDate(week)}`
                  }
                  range={`${shortDate(week)} to ${shortDate(addDays(week, 6))}`}
                  canGoBack={stats.canGoBack}
                  canGoForward={stats.canGoForward}
                  onBack={() => setWeek(addDays(week, -7))}
                  onForward={() => setWeek(addDays(week, 7))}
                  onToday={stats.isCurrentWeek ? undefined : () => setWeek(weekStart(today))}
                />
                <CategoryGrid
                  categories={categories}
                  categoryData={categoryData}
                  editingCategory={editingCategory}
                  onEdit={setEditingCategory}
                  onDelete={setDeletingCategory}
                  onReorder={reorderCategories}
                  weekStart={week}
                  today={today}
                  editForm={(category: Category) => (
                    <CategoryForm
                      initialValues={category}
                      onSubmit={(name, colorKey, target) => {
                        updateCategory(category.id, name, colorKey, target);
                        setEditingCategory(null);
                      }}
                      onCancel={() => setEditingCategory(null)}
                    />
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowAddCategory(true)}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border/60 py-2.5 text-sm text-muted-foreground transition-colors hover:border-border hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Add a project (Cmd/Ctrl+N)"
                >
                  <Plus className="size-4" />
                  Add project
                </button>
              </section>

              <div className="space-y-6 lg:col-span-2">
                {/* One panel for the four numbers instead of four more boxes. */}
                <div className={`${panelClass} grid grid-cols-2 gap-6 md:grid-cols-4`}>
                  <StatCard
                    title="Focus time"
                    value={formatDuration(stats.summary.minutes)}
                    icon={Timer}
                    {...comparisonDetail(stats.comparison.change, stats.isCurrentWeek)}
                  />
                  <StatCard
                    title="Pomodoros"
                    value={stats.summary.pomodoros.toString()}
                    icon={Clock}
                  />
                  <StatCard
                    title="Active days"
                    value={`${stats.summary.activeDays}/${stats.possibleDays}`}
                    icon={CalendarCheck}
                  />
                  <StatCard
                    title="Targets met"
                    value={stats.goalDays.toString()}
                    icon={Target}
                    detail={
                      stats.goalChances > 0
                        ? `of ${stats.goalChances} possible${stats.isCurrentWeek ? ' so far' : ''}`
                        : undefined
                    }
                  />
                </div>

                <WeeklyChart days={stats.days} projects={stats.projects} today={today} />
                <ProjectsThisWeek rows={stats.projects} />
                <FocusCalendar
                  weeks={stats.calendar}
                  today={today}
                  selectedWeek={week}
                  onSelectWeek={setWeek}
                />
                <PeakProductivityTimes data={stats.hourly} />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <CategoryGridSkeleton />
          </div>
        )}
      </PageContainer>

      {/* Add Project Modal */}
      <AddProjectModal isOpen={showAddCategory} onClose={() => setShowAddCategory(false)} />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategory}
        title={`Delete "${deletingCategory?.name}" project?`}
        message={
          <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-muted-foreground">
            <li>This cannot be undone</li>
            <li>Deletion will remove all tracking data for this project</li>
          </ul>
        }
        confirmText="Delete"
      />
    </AppLayout>
  );
}

/** "+40% vs last week", coloured, or nothing when there's no week to compare with. */
function comparisonDetail(
  change: number | null,
  isCurrentWeek: boolean,
): { detail?: string; trend?: 'up' | 'down' } {
  if (change === null) return {};
  const before = isCurrentWeek ? 'last week' : 'the week before';
  const percent = Math.round(change * 100);
  if (Math.abs(percent) < 5) return { detail: `About the same as ${before}` };
  return {
    detail: `${percent > 0 ? '+' : ''}${percent}% vs ${before}`,
    trend: percent > 0 ? 'up' : 'down',
  };
}

interface WeekNavigatorProps {
  label: string;
  /** "Nov 30 to Dec 6". */
  range: string;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  /** Shown when looking at an earlier week. */
  onToday?: () => void;
}

function WeekNavigator({
  label,
  range,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onToday,
}: WeekNavigatorProps) {
  const arrow =
    'grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <div aria-live="polite" className="min-w-0">
        <h2 className="text-base font-semibold text-foreground">{label}</h2>
        <p className="text-xs text-muted-foreground tabular-nums">{range}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {onToday && (
          <button
            type="button"
            onClick={onToday}
            className="mr-1 rounded-lg border border-border/60 px-2.5 py-1 text-xs text-foreground hover:bg-muted cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Today
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          aria-label="Previous week"
          className={arrow}
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward}
          aria-label="Next week"
          className={arrow}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

interface WeekSummaryProps {
  summary: ReturnType<typeof summarizeWeek>;
  isCurrentWeek: boolean;
  streak: number;
}

/** The week in one or two sentences, so the page answers "how did it go?" at a glance. */
function WeekSummary({ summary, isCurrentWeek, streak }: WeekSummaryProps) {
  let text: string;
  if (summary.minutes === 0) {
    text = isCurrentWeek
      ? 'Nothing tracked yet this week. One pomodoro gets it going.'
      : 'No focus tracked this week.';
  } else {
    const days = `${summary.activeDays} ${summary.activeDays === 1 ? 'day' : 'days'}`;
    const parts = [`${formatDuration(summary.minutes)} of focus over ${days}.`];
    if (summary.best && summary.activeDays > 1) {
      parts.push(`Best day: ${weekdayName(summary.best.date)}.`);
    }
    if (summary.top && summary.top.share < 1) {
      const percent = Math.round(summary.top.share * 100);
      parts.push(
        summary.top.share > 0.5
          ? `Most of it on ${summary.top.name} (${percent}%).`
          : `Top project: ${summary.top.name} (${percent}%).`,
      );
    }
    text = parts.join(' ');
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-base text-foreground md:text-lg">{text}</p>
      {isCurrentWeek && streak > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          <Flame aria-hidden="true" className="size-3.5" />
          {streak}-day streak
        </span>
      )}
    </div>
  );
}
