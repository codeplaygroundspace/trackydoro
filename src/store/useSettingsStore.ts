'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  notificationsEnabled: boolean;
  setPomodoro: (duration: number) => void;
  setShortBreak: (duration: number) => void;
  setLongBreak: (duration: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      pomodoro: 25,
      shortBreak: 5,
      longBreak: 15,
      notificationsEnabled: false,
      setPomodoro: (duration) => set({ pomodoro: duration }),
      setShortBreak: (duration) => set({ shortBreak: duration }),
      setLongBreak: (duration) => set({ longBreak: duration }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
    }),
    {
      name: 'timer-settings',
    },
  ),
);
