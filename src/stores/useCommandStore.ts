"use client";

import { create } from "zustand";

interface CommandStore {
  isOpen: boolean;
  query: string;
  history: string[];
  open: () => void;
  close: () => void;
  toggle: () => void;
  setQuery: (query: string) => void;
  addToHistory: (command: string) => void;
}

export const useCommandStore = create<CommandStore>()((set) => ({
  isOpen: false,
  query: "",
  history: [],

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false, query: "" }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen, query: "" })),

  setQuery: (query) => set({ query }),

  addToHistory: (command) =>
    set((state) => ({
      history: [command, ...state.history].slice(0, 50),
    })),
}));
