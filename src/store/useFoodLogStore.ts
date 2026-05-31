"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LogEntry = {
  id: string;
  dishId: string;
  dishName: string;
  dishEmoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  qty: number;
  loggedAt: string;
};

type FoodLogState = {
  entries: LogEntry[];
  dailyGoal: number;
  setDailyGoal: (cal: number) => void;
  logMeal: (entry: Omit<LogEntry, "id" | "loggedAt">) => void;
  removeEntry: (id: string) => void;
  todayEntries: () => LogEntry[];
  todayCalories: () => number;
  todayMacros: () => { protein: number; carbs: number; fat: number };
};

function isToday(dateStr: string) {
  return new Date(dateStr).toDateString() === new Date().toDateString();
}

export const useFoodLogStore = create<FoodLogState>()(
  persist(
    (set, get) => ({
      entries: [],
      dailyGoal: 2000,

      setDailyGoal: (cal) => set({ dailyGoal: cal }),

      logMeal: (entry) =>
        set((state) => ({
          entries: [
            { ...entry, id: crypto.randomUUID(), loggedAt: new Date().toISOString() },
            ...state.entries,
          ],
        })),

      removeEntry: (id) =>
        set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),

      todayEntries: () => get().entries.filter((e) => isToday(e.loggedAt)),

      todayCalories: () =>
        get()
          .todayEntries()
          .reduce((sum, e) => sum + e.calories * e.qty, 0),

      todayMacros: () =>
        get()
          .todayEntries()
          .reduce(
            (acc, e) => ({
              protein: acc.protein + e.protein * e.qty,
              carbs: acc.carbs + e.carbs * e.qty,
              fat: acc.fat + e.fat * e.qty,
            }),
            { protein: 0, carbs: 0, fat: 0 }
          ),
    }),
    { name: "menuverse_food_log" }
  )
);
