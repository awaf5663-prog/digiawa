"use client";

import { create } from "zustand";

export type CursorMode = "default" | "view" | "explore" | "open";

type UIState = {
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;

  cursorMode: CursorMode;
  setCursorMode: (v: CursorMode) => void;

  /** Service pre-selected when the request modal opens. */
  requestOpen: boolean;
  requestService: string | null;
  openRequest: (service?: string | null) => void;
  closeRequest: () => void;
};

export const useUI = create<UIState>((set) => ({
  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),

  cursorMode: "default",
  setCursorMode: (cursorMode) => set({ cursorMode }),

  requestOpen: false,
  requestService: null,
  openRequest: (service = null) => set({ requestOpen: true, requestService: service }),
  closeRequest: () => set({ requestOpen: false }),
}));
