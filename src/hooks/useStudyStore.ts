import { useCallback, useEffect, useState } from "react";
import type {
  LessonContent,
  PersistedStudyState,
  QuizScoreRecord,
  StudyPrefs,
} from "../types/lesson";
import { loadStudyState, saveStudyState } from "../utils/storage";

export function useStudyStore() {
  const [state, setState] = useState<PersistedStudyState>(() =>
    loadStudyState(),
  );

  useEffect(() => {
    saveStudyState(state);
  }, [state]);

  const togglePref = useCallback((key: keyof StudyPrefs) => {
    setState((prev) => ({
      ...prev,
      prefs: {
        ...prev.prefs,
        [key]: !prev.prefs[key],
      },
    }));
  }, []);

  const isMastered = useCallback(
    (vocabId: string) => state.masteredVocab.includes(vocabId),
    [state.masteredVocab],
  );

  const toggleMastered = useCallback((vocabId: string) => {
    setState((prev) => {
      const exists = prev.masteredVocab.includes(vocabId);
      return {
        ...prev,
        masteredVocab: exists
          ? prev.masteredVocab.filter((id) => id !== vocabId)
          : [...prev.masteredVocab, vocabId],
      };
    });
  }, []);

  const getMasteredCount = useCallback(
    (lesson: LessonContent | undefined) => {
      if (!lesson) return 0;
      return lesson.vocab.filter((v) => state.masteredVocab.includes(v.id))
        .length;
    },
    [state.masteredVocab],
  );

  const saveQuizScore = useCallback(
    (lessonId: number, score: number, total: number) => {
      setState((prev) => {
        const existing = prev.quizBestScores[lessonId];
        if (existing && score <= existing.best) {
          return prev;
        }
        return {
          ...prev,
          quizBestScores: {
            ...prev.quizBestScores,
            [lessonId]: { best: score, total },
          },
        };
      });
    },
    [],
  );

  const getQuizScore = useCallback(
    (lessonId: number): QuizScoreRecord | null =>
      state.quizBestScores[lessonId] ?? null,
    [state.quizBestScores],
  );

  return {
    prefs: state.prefs,
    masteredVocab: state.masteredVocab,
    togglePref,
    isMastered,
    toggleMastered,
    getMasteredCount,
    saveQuizScore,
    getQuizScore,
  };
}
