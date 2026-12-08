import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  LessonContent,
  PersistedStudyState,
  QuizScoreRecord,
  StudyPrefs,
} from "@/types/lesson";
import { DEFAULT_STUDY_STATE, loadStudyState } from "@/utils/storage";

export interface SaveQuizScorePayload {
  lessonId: number;
  score: number;
  total: number;
}

const initialState: PersistedStudyState = loadStudyState();

const studySlice = createSlice({
  name: "study",
  initialState,
  reducers: {
    togglePref(state, action: PayloadAction<keyof StudyPrefs>) {
      const key = action.payload;
      state.prefs[key] = !state.prefs[key];
    },
    toggleMastered(state, action: PayloadAction<string>) {
      const vocabId = action.payload;
      const idx = state.masteredVocab.indexOf(vocabId);
      if (idx !== -1) {
        state.masteredVocab.splice(idx, 1);
      } else {
        state.masteredVocab.push(vocabId);
      }
    },
    saveQuizScore(state, action: PayloadAction<SaveQuizScorePayload>) {
      const { lessonId, score, total } = action.payload;
      const existing = state.quizBestScores[lessonId];
      if (existing && score <= existing.best) {
        return;
      }
      state.quizBestScores[lessonId] = { best: score, total };
    },
    resetStudyState() {
      return {
        masteredVocab: [],
        quizBestScores: {},
        prefs: { ...DEFAULT_STUDY_STATE.prefs },
      };
    },
  },
});

export const { resetStudyState, saveQuizScore, toggleMastered, togglePref } =
  studySlice.actions;

export const selectStudyPrefs = (state: {
  study: PersistedStudyState;
}): StudyPrefs => state.study.prefs;

export const selectMasteredVocab = (state: {
  study: PersistedStudyState;
}): string[] => state.study.masteredVocab;

export const selectQuizScoreByLesson = (
  state: { study: PersistedStudyState },
  lessonId: number,
): QuizScoreRecord | null => state.study.quizBestScores[lessonId] ?? null;

export const selectMasteredCountForLesson = (
  state: { study: PersistedStudyState },
  lesson: LessonContent | undefined,
): number => {
  if (!lesson) return 0;
  return lesson.vocab.filter((v) => state.study.masteredVocab.includes(v.id))
    .length;
};

export default studySlice.reducer;
