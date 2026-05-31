"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  joinedAt: string;
  preferences: string[];
};

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updatePreferences: (prefs: string[]) => void;
};

const FAKE_USERS_KEY = "menuverse_users";

function getUsers(): Record<string, { password: string; user: User }> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(FAKE_USERS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, { password: string; user: User }>) {
  localStorage.setItem(FAKE_USERS_KEY, JSON.stringify(users));
}

const AVATARS = ["🧑‍🍳", "👩‍🍳", "🧑", "👩", "👨", "🧑‍💼", "👩‍💼", "🧑‍🎨"];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        await new Promise((r) => setTimeout(r, 800));
        const users = getUsers();
        const entry = users[email.toLowerCase()];
        if (!entry || entry.password !== password) return false;
        set({ user: entry.user, isAuthenticated: true });
        return true;
      },

      register: async (name, email, password) => {
        await new Promise((r) => setTimeout(r, 1000));
        const users = getUsers();
        if (users[email.toLowerCase()]) return false;
        const user: User = {
          id: crypto.randomUUID(),
          name,
          email: email.toLowerCase(),
          avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
          joinedAt: new Date().toISOString(),
          preferences: [],
        };
        users[email.toLowerCase()] = { password, user };
        saveUsers(users);
        set({ user, isAuthenticated: true });
        return true;
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updatePreferences: (prefs) =>
        set((state) => ({
          user: state.user ? { ...state.user, preferences: prefs } : null,
        })),
    }),
    { name: "menuverse_auth" }
  )
);
