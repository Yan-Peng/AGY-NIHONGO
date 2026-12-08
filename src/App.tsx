import * as stylex from "@stylexjs/stylex";
import { useCallback, useEffect } from "react";

import { GrammarView } from "@/components/GrammarView";
import { Header } from "@/components/Header";
import { LessonHero } from "@/components/LessonHero";
import { QuizView } from "@/components/QuizView";
import { Sidebar } from "@/components/Sidebar";
import { UpcomingLesson } from "@/components/UpcomingLesson";
import { VocabView } from "@/components/VocabView";
import { getLessonContent, LESSONS, SYLLABUS } from "@/data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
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
import {
  saveQuizScore,
  selectMasteredCountForLesson,
  selectMasteredVocab,
  selectQuizScoreByLesson,
  selectStudyPrefs,
  toggleMastered,
  togglePref,
} from "@/store/studySlice";
import { withClass } from "@/styles/cx";
import { layoutStyles } from "@/styles/layout";
import type { ModuleTab, StudyPrefs } from "@/types/lesson";
import { stopSpeaking } from "@/utils/speech";

export function App() {
  const dispatch = useAppDispatch();
  const lessonId = useAppSelector(selectLessonId);
  const activeTab = useAppSelector(selectActiveTab);
  const sidebarOpen = useAppSelector(selectSidebarOpen);
  const prefs = useAppSelector(selectStudyPrefs);
  const masteredVocab = useAppSelector(selectMasteredVocab);

  const currentIdx = Math.max(
    0,
    SYLLABUS.findIndex((item) => item.id === lessonId),
  );
  const meta = SYLLABUS[currentIdx] ?? SYLLABUS[0];
  const prevLesson = currentIdx > 0 ? SYLLABUS[currentIdx - 1] : null;
  const nextLesson =
    currentIdx < SYLLABUS.length - 1 ? SYLLABUS[currentIdx + 1] : null;
  const lessonData = getLessonContent(meta.id);

  const masteredCount = useAppSelector((state) =>
    selectMasteredCountForLesson(state, lessonData),
  );
  const bestQuiz = useAppSelector((state) =>
    selectQuizScoreByLesson(state, meta.id),
  );

  const isMastered = useCallback(
    (vocabId: string) => masteredVocab.includes(vocabId),
    [masteredVocab],
  );

  // 同步閱讀偏好與行動裝置側邊欄 class 至 body
  useEffect(() => {
    document.body.classList.toggle("hide-furigana", !prefs.showFurigana);
    document.body.classList.toggle("hide-romaji", !prefs.showRomaji);
  }, [prefs.showFurigana, prefs.showRomaji]);

  useEffect(() => {
    document.body.classList.toggle("sidebar-open", sidebarOpen);
    return () => {
      document.body.classList.remove("sidebar-open");
    };
  }, [sidebarOpen]);

  // 按下 Escape 關閉行動裝置／平板側邊欄
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(setSidebarOpen(false));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch, sidebarOpen]);

  // 同步網頁標題與 URL Hash
  useEffect(() => {
    document.title = `第 ${meta.id} 課：${meta.title}｜大家說日語 學習工坊`;
    const targetHash = `#lesson-${lessonId}/${activeTab}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
  }, [meta.id, meta.title, lessonId, activeTab]);

  // 監聽瀏覽器 Hash 變化
  useEffect(() => {
    const onHashChange = () => {
      stopSpeaking();
      dispatch(setRoute(parseLocationHash()));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [dispatch]);

  const handleTogglePref = useCallback(
    (key: keyof StudyPrefs) => {
      dispatch(togglePref(key));
    },
    [dispatch],
  );

  const handleToggleMastered = useCallback(
    (vocabId: string) => {
      dispatch(toggleMastered(vocabId));
    },
    [dispatch],
  );

  const handleSaveQuizScore = useCallback(
    (id: number, score: number, total: number) => {
      dispatch(saveQuizScore({ lessonId: id, score, total }));
    },
    [dispatch],
  );

  const handleSelectLesson = useCallback(
    (nextLessonId: number) => {
      stopSpeaking();
      dispatch(selectLesson(nextLessonId));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [dispatch],
  );

  const handleJumpToLesson = useCallback(
    (nextLessonId: number) => {
      stopSpeaking();
      dispatch(jumpToLesson(nextLessonId));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [dispatch],
  );

  const handleSelectTab = useCallback(
    (nextTab: ModuleTab) => {
      stopSpeaking();
      dispatch(selectTab(nextTab));
    },
    [dispatch],
  );

  const tabs: { id: ModuleTab; label: string; count: number }[] = lessonData
    ? [
        { id: "vocab", label: "單字與字卡", count: lessonData.vocab.length },
        { id: "grammar", label: "文法重點", count: lessonData.grammar.length },
        { id: "quiz", label: "隨堂測驗", count: lessonData.quiz.length },
      ]
    : [];

  return (
    <>
      <Header
        prefs={prefs}
        activeLessonId={meta.id}
        sidebarOpen={sidebarOpen}
        onTogglePref={handleTogglePref}
        onToggleSidebar={() => dispatch(toggleSidebar())}
        onGoHome={() => handleJumpToLesson(1)}
      />

      <div
        {...stylex.props(
          layoutStyles.sidebarBackdrop,
          sidebarOpen && layoutStyles.sidebarBackdropOpen,
        )}
        id="sidebar-backdrop"
        aria-hidden="true"
        onClick={() => dispatch(setSidebarOpen(false))}
      />

      <div {...stylex.props(layoutStyles.appShell)}>
        <Sidebar
          syllabus={SYLLABUS}
          lessons={LESSONS}
          activeLessonId={meta.id}
          isOpen={sidebarOpen}
          onSelectLesson={handleSelectLesson}
          onClose={() => dispatch(setSidebarOpen(false))}
        />

        <main {...stylex.props(layoutStyles.mainWorkspace)} id="main-workspace">
          <LessonHero
            meta={meta}
            lesson={lessonData}
            masteredCount={masteredCount}
            bestQuiz={bestQuiz}
          />

          {lessonData && (
            <div
              {...withClass(
                stylex.props(layoutStyles.moduleTabs),
                "no-scrollbar",
              )}
              id="module-tabs"
              role="tablist"
              aria-label="課程學習模組"
            >
              {tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    {...stylex.props(
                      layoutStyles.moduleTabBtn,
                      isSelected && layoutStyles.moduleTabBtnActive,
                    )}
                    aria-selected={isSelected}
                    onClick={() => handleSelectTab(tab.id)}
                  >
                    <span>{tab.label}</span>
                    <span
                      {...stylex.props(
                        layoutStyles.tabCount,
                        isSelected && layoutStyles.tabCountActive,
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <section id="module-content" aria-live="polite">
            {!lessonData ? (
              <UpcomingLesson meta={meta} onJumpToLesson={handleJumpToLesson} />
            ) : activeTab === "vocab" ? (
              <VocabView
                key={`vocab-${lessonData.id}`}
                lesson={lessonData}
                slowSpeech={prefs.slowSpeech}
                isMastered={isMastered}
                onToggleMastered={handleToggleMastered}
              />
            ) : activeTab === "grammar" ? (
              <GrammarView
                key={`grammar-${lessonData.id}`}
                lesson={lessonData}
                slowSpeech={prefs.slowSpeech}
              />
            ) : (
              <QuizView
                key={`quiz-${lessonData.id}`}
                lesson={lessonData}
                slowSpeech={prefs.slowSpeech}
                onSaveScore={handleSaveQuizScore}
              />
            )}
          </section>

          <nav
            {...stylex.props(layoutStyles.lessonPager)}
            aria-label="切換上一課或下一課"
          >
            {prevLesson ? (
              <button
                type="button"
                {...stylex.props(layoutStyles.lessonPagerBtn)}
                id="prev-lesson-btn"
                onClick={() => handleSelectLesson(prevLesson.id)}
              >
                <span {...stylex.props(layoutStyles.lessonPagerLabel)}>
                  ← 上一課
                </span>
                <span {...stylex.props(layoutStyles.lessonPagerTitle)}>
                  第 {prevLesson.id} 課：{prevLesson.title}
                </span>
              </button>
            ) : (
              <div {...stylex.props(layoutStyles.lessonPagerSpacer)} />
            )}

            {nextLesson && (
              <button
                type="button"
                {...stylex.props(
                  layoutStyles.lessonPagerBtn,
                  layoutStyles.lessonPagerBtnNext,
                )}
                id="next-lesson-btn"
                onClick={() => handleSelectLesson(nextLesson.id)}
              >
                <span {...stylex.props(layoutStyles.lessonPagerLabel)}>
                  下一課 →
                </span>
                <span {...stylex.props(layoutStyles.lessonPagerTitle)}>
                  第 {nextLesson.id} 課：{nextLesson.title}
                </span>
              </button>
            )}
          </nav>
        </main>
      </div>
    </>
  );
}

export default App;
