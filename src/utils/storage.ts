import type { PersistedStudyState } from "../types/lesson";

const STORAGE_KEY = "minna_nihongo_study_v1";

export const DEFAULT_STUDY_STATE: PersistedStudyState = {
  masteredVocab: [],
  quizBestScores: {},
  prefs: {
    showFurigana: true,
    showRomaji: true,
    slowSpeech: false,
  },
};

export function loadStudyState(): PersistedStudyState {
  if (typeof window === "undefined") {
    return {
      masteredVocab: [],
      quizBestScores: {},
      prefs: { ...DEFAULT_STUDY_STATE.prefs },
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        masteredVocab: [],
        quizBestScores: {},
        prefs: { ...DEFAULT_STUDY_STATE.prefs },
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedStudyState>;
    return {
      masteredVocab: Array.isArray(parsed.masteredVocab)
        ? parsed.masteredVocab.filter(
            (id): id is string => typeof id === "string",
          )
        : [],
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === "object"
          ? parsed.quizBestScores
          : {},
      prefs: {
        ...DEFAULT_STUDY_STATE.prefs,
        ...(parsed.prefs ?? {}),
      },
    };
  } catch {
    return {
      masteredVocab: [],
      quizBestScores: {},
      prefs: { ...DEFAULT_STUDY_STATE.prefs },
    };
  }
}

export function saveStudyState(state: PersistedStudyState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略無痕模式或儲存空間限制
  }
}
