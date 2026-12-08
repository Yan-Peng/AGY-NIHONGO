import { lesson01 } from "@/data/lesson-01";
import { createAppStore } from "@/store";
import {
  resetStudyState,
  saveQuizScore,
  selectMasteredCountForLesson,
  selectMasteredVocab,
  selectQuizScoreByLesson,
  selectStudyPrefs,
  toggleMastered,
  togglePref,
} from "@/store/studySlice";
import { loadStudyState } from "@/utils/storage";

describe("studySlice & persistence middleware", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles study preferences and persists them to localStorage", () => {
    const store = createAppStore();
    expect(selectStudyPrefs(store.getState())).toEqual({
      showFurigana: true,
      showRomaji: true,
      slowSpeech: false,
    });

    store.dispatch(togglePref("slowSpeech"));
    expect(selectStudyPrefs(store.getState()).slowSpeech).toBe(true);
    expect(loadStudyState().prefs.slowSpeech).toBe(true);

    store.dispatch(togglePref("showFurigana"));
    expect(selectStudyPrefs(store.getState()).showFurigana).toBe(false);
    expect(loadStudyState().prefs.showFurigana).toBe(false);
  });

  it("toggles mastered vocabulary items and counts mastered words per lesson", () => {
    const store = createAppStore();
    const firstWordId = lesson01.vocab[0].id;
    const secondWordId = lesson01.vocab[1].id;

    store.dispatch(toggleMastered(firstWordId));
    store.dispatch(toggleMastered(secondWordId));
    expect(selectMasteredVocab(store.getState())).toEqual([
      firstWordId,
      secondWordId,
    ]);
    expect(selectMasteredCountForLesson(store.getState(), lesson01)).toBe(2);

    store.dispatch(toggleMastered(firstWordId));
    expect(selectMasteredVocab(store.getState())).toEqual([secondWordId]);
    expect(selectMasteredCountForLesson(store.getState(), lesson01)).toBe(1);
    expect(loadStudyState().masteredVocab).toEqual([secondWordId]);
  });

  it("saves only strictly higher quiz best scores per lesson", () => {
    const store = createAppStore();

    expect(selectQuizScoreByLesson(store.getState(), 1)).toBeNull();

    store.dispatch(saveQuizScore({ lessonId: 1, score: 6, total: 8 }));
    expect(selectQuizScoreByLesson(store.getState(), 1)).toEqual({
      best: 6,
      total: 8,
    });

    // Lower or equal score should not overwrite best
    store.dispatch(saveQuizScore({ lessonId: 1, score: 5, total: 8 }));
    expect(selectQuizScoreByLesson(store.getState(), 1)).toEqual({
      best: 6,
      total: 8,
    });

    // Higher score updates best and persists
    store.dispatch(saveQuizScore({ lessonId: 1, score: 8, total: 8 }));
    expect(selectQuizScoreByLesson(store.getState(), 1)).toEqual({
      best: 8,
      total: 8,
    });
    expect(loadStudyState().quizBestScores[1]).toEqual({ best: 8, total: 8 });
  });

  it("resets study state back to defaults", () => {
    const store = createAppStore();
    store.dispatch(toggleMastered("l1-v1"));
    store.dispatch(togglePref("slowSpeech"));
    store.dispatch(saveQuizScore({ lessonId: 1, score: 7, total: 8 }));

    store.dispatch(resetStudyState());

    expect(selectMasteredVocab(store.getState())).toEqual([]);
    expect(selectQuizScoreByLesson(store.getState(), 1)).toBeNull();
    expect(selectStudyPrefs(store.getState())).toEqual({
      showFurigana: true,
      showRomaji: true,
      slowSpeech: false,
    });
  });
});
