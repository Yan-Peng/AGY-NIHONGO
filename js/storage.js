/**
 * LocalStorage 本機學習紀錄與偏好設定管理
 */
window.MinnaStorage = (() => {
  const STORAGE_KEY = "minna_nihongo_study_v1";

  const DEFAULT_STATE = {
    masteredVocab: [],
    quizBestScores: {},
    prefs: {
      showFurigana: true,
      showRomaji: true,
      slowSpeech: false
    }
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        masteredVocab: Array.isArray(parsed.masteredVocab) ? parsed.masteredVocab : [],
        quizBestScores: parsed.quizBestScores && typeof parsed.quizBestScores === "object" ? parsed.quizBestScores : {},
        prefs: {
          ...DEFAULT_STATE.prefs,
          ...(parsed.prefs || {})
        }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // 忽略無痕模式或配額限制錯誤
    }
  }

  let cache = load();

  return {
    getPrefs() {
      return { ...cache.prefs };
    },
    setPref(key, value) {
      cache.prefs[key] = value;
      save(cache);
      return { ...cache.prefs };
    },
    isMastered(vocabId) {
      return cache.masteredVocab.includes(vocabId);
    },
    toggleMastered(vocabId) {
      const idx = cache.masteredVocab.indexOf(vocabId);
      if (idx >= 0) {
        cache.masteredVocab.splice(idx, 1);
      } else {
        cache.masteredVocab.push(vocabId);
      }
      save(cache);
      return idx < 0;
    },
    getMasteredCountForLesson(lesson) {
      if (!lesson || !lesson.vocab) return 0;
      return lesson.vocab.filter((v) => cache.masteredVocab.includes(v.id)).length;
    },
    saveQuizScore(lessonId, score, total) {
      const prev = cache.quizBestScores[lessonId];
      if (!prev || score > prev.best) {
        cache.quizBestScores[lessonId] = { best: score, total };
        save(cache);
      }
      return cache.quizBestScores[lessonId];
    },
    getQuizScore(lessonId) {
      return cache.quizBestScores[lessonId] || null;
    }
  };
})();
