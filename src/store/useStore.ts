/**
 * Defines the global Zustand store for the application.
 *
 * This store serves as the single source of truth for shared application state
 * that needs to be accessed by multiple, often unrelated, components. It
 * handles state related to categories, user progress data, and selections.
 *
 * It uses the `persist` middleware from Zustand to automatically save the
 * store's state to `localStorage`, ensuring data persistence across browser
 * sessions.
 *
 * State that is local to a specific component or feature (e.g., the active
 * timer's second-by-second countdown) is intentionally kept out of this store
 * to optimize performance and maintain a clear separation of concerns.
 */
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { auth } from '@/lib/firebase';
import { localDayKey } from '@/lib/stats';
import { type CategoryColorKey, COLOR_MIGRATION_MAP, normalizeColorKey } from '@/lib/theme-colors';
import {
  loadUserProjectsFromCloud,
  markLocalDataTimestamp,
  mergeLocalWithCloud,
  saveUserProjectsToCloud,
} from '@/lib/userSync';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { Category, CategoryData, PomodoroLog } from '@/types';

interface PomodoroStore {
  // State
  categories: Category[];
  categoryData: CategoryData[];
  selectedCategory: string;
  pomodoroCount: number;
  /** One entry per finished pomodoro, newest last. Capped at MAX_LOGS. */
  logs: PomodoroLog[];
  isLoading: boolean;
  isCloudSynced: boolean;

  // Actions
  /** Adds a project and returns its id. */
  addCategory: (name: string, colorKey: CategoryColorKey, target: number) => string;
  updateCategory: (id: string, name: string, colorKey: CategoryColorKey, target: number) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (newOrder: Category[]) => void;
  setSelectedCategory: (id: string) => void;
  recordPomodoro: (categoryId: string) => void;
  incrementPomodoroCount: () => void;
  setLoading: (loading: boolean) => void;

  // Cloud sync actions
  syncToCloud: () => Promise<void>;
  loadFromCloud: (userId: string) => Promise<void>;
}

/** Enough for about a year of daily use, small enough for localStorage and one Firestore doc. */
const MAX_LOGS = 2000;

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Study', colorKey: 'blue', target: 90 },
  { id: '2', name: 'Work', colorKey: 'purple', target: 120 },
  { id: '3', name: 'Exercise', colorKey: 'emerald', target: 60 },
  { id: '4', name: 'Reading', colorKey: 'amber', target: 30 },
];

export const useStore = create<PomodoroStore>()(
  persist(
    (set, get) => ({
      // Initial state
      categories: DEFAULT_CATEGORIES,
      categoryData: [],
      selectedCategory: '',
      pomodoroCount: 0,
      logs: [],
      isLoading: false,
      isCloudSynced: false,

      // Cloud sync actions
      syncToCloud: async () => {
        const user = auth.currentUser;
        if (!user) {
          console.log('No authenticated user, skipping cloud sync');
          return;
        }

        try {
          const state = get();
          await saveUserProjectsToCloud(user.uid, {
            categories: state.categories,
            categoryData: state.categoryData,
            selectedCategory: state.selectedCategory,
            pomodoroCount: state.pomodoroCount,
            logs: state.logs,
          });
          set({ isCloudSynced: true });
          markLocalDataTimestamp();
        } catch (error) {
          console.error('Cloud sync failed:', error);
          set({ isCloudSynced: false });
        }
      },

      loadFromCloud: async (userId: string) => {
        try {
          const cloudData = await loadUserProjectsFromCloud(userId);
          if (!cloudData) return;

          const state = get();
          const localData = {
            categories: state.categories,
            categoryData: state.categoryData,
            logs: state.logs,
          };

          const mergedData = mergeLocalWithCloud(localData, cloudData);
          set({
            categories: mergedData.categories,
            categoryData: mergedData.categoryData,
            logs: mergedData.logs,
            isCloudSynced: true,
          });
          markLocalDataTimestamp();
        } catch (error) {
          console.error('Cloud load failed:', error);
          set({ isCloudSynced: false });
        }
      },

      // Actions
      addCategory: (name, colorKey, target) => {
        const newCategory: Category = {
          id: Date.now().toString(),
          name,
          colorKey,
          target,
        };

        set((state) => ({
          categories: [...state.categories, newCategory],
          selectedCategory: state.categories.length === 0 ? newCategory.id : state.selectedCategory,
        }));

        // Auto-sync to cloud after critical changes
        get().syncToCloud();

        return newCategory.id;
      },

      updateCategory: (id, name, colorKey, target) => {
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, name, colorKey, target } : cat,
          ),
        }));

        // Auto-sync to cloud after critical changes
        get().syncToCloud();
      },

      deleteCategory: (id) => {
        set((state) => {
          const newCategories = state.categories.filter((cat) => cat.id !== id);
          const newCategoryData = state.categoryData.filter((data) => data.categoryId !== id);

          let newSelectedCategory = state.selectedCategory;
          if (state.selectedCategory === id && newCategories.length > 0) {
            newSelectedCategory = newCategories[0].id;
          }

          return {
            categories: newCategories,
            categoryData: newCategoryData,
            selectedCategory: newSelectedCategory,
          };
        });

        // Auto-sync to cloud after critical changes
        get().syncToCloud();
      },

      reorderCategories: (newOrder) => {
        set({ categories: newOrder });

        // Debounced cloud sync after reordering
        setTimeout(() => get().syncToCloud(), 1000);
      },

      setSelectedCategory: (id) => set({ selectedCategory: id }),

      recordPomodoro: (categoryId) => {
        const now = new Date();
        const today = localDayKey(now);
        const { pomodoro } = useSettingsStore.getState();
        const log: PomodoroLog = {
          id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          date: today,
          categoryId,
          completedAt: now.toISOString(),
          minutes: pomodoro,
        };

        set((state) => {
          // Copy the day objects instead of changing them in place, so
          // components reading categoryData see a new value and re-render.
          const existing = state.categoryData.find((c) => c.categoryId === categoryId);
          const days = existing?.days ?? [];
          const hasToday = days.some((d) => d.date === today);
          const nextDays = hasToday
            ? days.map((d) =>
                d.date === today
                  ? { ...d, minutes: d.minutes + pomodoro, pomodoros: d.pomodoros + 1 }
                  : d,
              )
            : [...days, { date: today, minutes: pomodoro, pomodoros: 1 }];

          const categoryData = existing
            ? state.categoryData.map((c) =>
                c.categoryId === categoryId ? { ...c, days: nextDays } : c,
              )
            : [...state.categoryData, { categoryId, days: nextDays }];

          return { categoryData, logs: [...state.logs, log].slice(-MAX_LOGS) };
        });

        // Background sync analytics (non-critical, will batch sync)
        setTimeout(() => get().syncToCloud(), 5000);
      },

      incrementPomodoroCount: () => {
        set((state) => ({ pomodoroCount: state.pomodoroCount + 1 }));
      },

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'pomodoro-storage',
      version: 2,
      migrate: (persistedState: any) => {
        if (!persistedState || !Array.isArray(persistedState.categories)) return persistedState;

        const migratedCategories = persistedState.categories.map((cat: any) => {
          if (cat && typeof cat === 'object') {
            if ('colorKey' in cat) return { ...cat, colorKey: normalizeColorKey(cat.colorKey) };
            const hex: string | undefined = cat.color;
            const colorKey: CategoryColorKey =
              (hex && COLOR_MIGRATION_MAP[hex.toLowerCase() as keyof typeof COLOR_MIGRATION_MAP]) ||
              'blue';
            const { color: _omit, ...rest } = cat;
            return { ...rest, colorKey };
          }
          return cat;
        });

        return {
          ...persistedState,
          categories: migratedCategories,
        };
      },
    },
  ),
);

export const selectTodaySummary = (state: PomodoroStore) => {
  const today = localDayKey();
  let totalPomodoros = 0;
  let totalMinutes = 0;

  state.categoryData.forEach((category) => {
    const todayData = category.days.find((day) => day.date === today);
    if (todayData) {
      totalPomodoros += todayData.pomodoros;
      totalMinutes += todayData.minutes;
    }
  });

  return { totalPomodoros, totalMinutes };
};
