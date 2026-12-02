import {
  DEFAULT_STUDY_STATE,
  loadStudyState,
  saveStudyState,
} from "@/utils/storage";

describe("storage utilities", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns default state when localStorage is empty", () => {
    expect(loadStudyState()).toEqual(DEFAULT_STUDY_STATE);
  });

  it("persists and restores mastered vocab, quiz scores, and preferences", () => {
    const customState = {
      masteredVocab: ["l1-v1", "l2-v3"],
      quizBestScores: { 1: { best: 7, total: 8 } },
      prefs: {
        showFurigana: false,
        showRomaji: true,
        slowSpeech: true,
      },
    };

    saveStudyState(customState);
    expect(loadStudyState()).toEqual(customState);
  });

  it("falls back safely when stored JSON is corrupted", () => {
    window.localStorage.setItem("minna_nihongo_study_v1", "{invalid-json");
    expect(loadStudyState()).toEqual(DEFAULT_STUDY_STATE);
  });

  it("filters out non-string items in masteredVocab and fills missing prefs", () => {
    window.localStorage.setItem(
      "minna_nihongo_study_v1",
      JSON.stringify({
        masteredVocab: ["l1-v1", 123, null],
        prefs: { slowSpeech: true },
      }),
    );

    expect(loadStudyState()).toEqual({
      masteredVocab: ["l1-v1"],
      quizBestScores: {},
      prefs: {
        showFurigana: true,
        showRomaji: true,
        slowSpeech: true,
      },
    });
  });
});
