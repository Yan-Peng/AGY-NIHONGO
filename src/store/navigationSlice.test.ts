import { createAppStore } from "@/store";
import {
  jumpToLesson,
  parseLocationHash,
  selectActiveTab,
  selectLesson,
  selectLessonId,
  selectSidebarOpen,
  selectTab,
  setRoute,
  setSidebarOpen,
  toggleSidebar,
} from "@/store/navigationSlice";

describe("navigationSlice", () => {
  it("parses valid and invalid URL hashes safely", () => {
    expect(parseLocationHash("#lesson-5/grammar")).toEqual({
      lessonId: 5,
      activeTab: "grammar",
    });
    expect(parseLocationHash("#lesson-12")).toEqual({
      lessonId: 12,
      activeTab: "vocab",
    });
    expect(parseLocationHash("#lesson-999/quiz")).toEqual({
      lessonId: 1,
      activeTab: "quiz",
    });
    expect(parseLocationHash("")).toEqual({
      lessonId: 1,
      activeTab: "vocab",
    });
  });

  it("handles lesson selection, tab switching, jumpToLesson, and sidebar state", () => {
    const store = createAppStore({
      navigation: { lessonId: 1, activeTab: "vocab", sidebarOpen: false },
    });

    store.dispatch(toggleSidebar());
    expect(selectSidebarOpen(store.getState())).toBe(true);

    store.dispatch(selectTab("quiz"));
    expect(selectActiveTab(store.getState())).toBe("quiz");

    // selectLesson preserves activeTab and closes sidebar
    store.dispatch(selectLesson(3));
    expect(selectLessonId(store.getState())).toBe(3);
    expect(selectActiveTab(store.getState())).toBe("quiz");
    expect(selectSidebarOpen(store.getState())).toBe(false);

    // jumpToLesson resets activeTab to vocab and closes sidebar
    store.dispatch(setSidebarOpen(true));
    store.dispatch(jumpToLesson(1));
    expect(selectLessonId(store.getState())).toBe(1);
    expect(selectActiveTab(store.getState())).toBe("vocab");
    expect(selectSidebarOpen(store.getState())).toBe(false);

    store.dispatch(setRoute({ lessonId: 8, activeTab: "grammar" }));
    expect(selectLessonId(store.getState())).toBe(8);
    expect(selectActiveTab(store.getState())).toBe("grammar");
  });
});
