import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { SYLLABUS } from "@/data";
import type { ModuleTab } from "@/types/lesson";

export interface RoutePayload {
  lessonId: number;
  activeTab: ModuleTab;
}

export interface NavigationState {
  lessonId: number;
  activeTab: ModuleTab;
  sidebarOpen: boolean;
}

export function parseLocationHash(hash?: string): RoutePayload {
  const source =
    hash ?? (typeof window !== "undefined" ? window.location.hash : "");
  const raw = source.replace(/^#/, "");
  const match = raw.match(/^lesson-(\d+)(?:\/(vocab|grammar|quiz))?$/);
  if (!match) {
    return { lessonId: 1, activeTab: "vocab" };
  }

  const parsedId = Number(match[1]);
  const lessonId = SYLLABUS.some((s) => s.id === parsedId) ? parsedId : 1;
  const activeTab = (match[2] as ModuleTab | undefined) ?? "vocab";
  return { lessonId, activeTab };
}

const initialRoute = parseLocationHash();

const initialState: NavigationState = {
  lessonId: initialRoute.lessonId,
  activeTab: initialRoute.activeTab,
  sidebarOpen: false,
};

const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    setRoute(state, action: PayloadAction<RoutePayload>) {
      state.lessonId = action.payload.lessonId;
      state.activeTab = action.payload.activeTab;
    },
    selectLesson(state, action: PayloadAction<number>) {
      state.lessonId = action.payload;
      state.sidebarOpen = false;
    },
    jumpToLesson(state, action: PayloadAction<number>) {
      state.lessonId = action.payload;
      state.activeTab = "vocab";
      state.sidebarOpen = false;
    },
    selectTab(state, action: PayloadAction<ModuleTab>) {
      state.activeTab = action.payload;
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
  },
});

export const {
  jumpToLesson,
  selectLesson,
  selectTab,
  setRoute,
  setSidebarOpen,
  toggleSidebar,
} = navigationSlice.actions;

export const selectLessonId = (state: {
  navigation: NavigationState;
}): number => state.navigation.lessonId;

export const selectActiveTab = (state: {
  navigation: NavigationState;
}): ModuleTab => state.navigation.activeTab;

export const selectSidebarOpen = (state: {
  navigation: NavigationState;
}): boolean => state.navigation.sidebarOpen;

export default navigationSlice.reducer;
