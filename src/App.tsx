import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { LessonHero } from "./components/LessonHero";
import { Sidebar } from "./components/Sidebar";
import { VocabView } from "./components/VocabView";
import { GrammarView } from "./components/GrammarView";
import { QuizView } from "./components/QuizView";
import { UpcomingLesson } from "./components/UpcomingLesson";
import { LESSONS, SYLLABUS, getLessonContent } from "./data";
import { useStudyStore } from "./hooks/useStudyStore";
import type { ModuleTab } from "./types/lesson";
import { stopSpeaking } from "./utils/speech";

interface RouteState {
  lessonId: number;
  activeTab: ModuleTab;
}

function parseLocationHash(): RouteState {
  const raw = window.location.hash.replace(/^#/, "");
  const match = raw.match(/^lesson-(\d+)(?:\/(vocab|grammar|quiz))?$/);
  if (!match) {
    return { lessonId: 1, activeTab: "vocab" };
  }

  const parsedId = Number(match[1]);
  const lessonId = SYLLABUS.some((s) => s.id === parsedId) ? parsedId : 1;
  const activeTab = (match[2] as ModuleTab | undefined) ?? "vocab";
  return { lessonId, activeTab };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseLocationHash());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    prefs,
    togglePref,
    isMastered,
    toggleMastered,
    getMasteredCount,
    saveQuizScore,
    getQuizScore,
  } = useStudyStore();

  const meta =
    SYLLABUS.find((item) => item.id === route.lessonId) ?? SYLLABUS[0];
  const lessonData = getLessonContent(meta.id);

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

  // 同步網頁標題與 URL Hash
  useEffect(() => {
    document.title = `第 ${meta.id} 課：${meta.title}｜大家說日語 學習工坊`;
    const targetHash = `#lesson-${route.lessonId}/${route.activeTab}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
  }, [meta.id, meta.title, route.lessonId, route.activeTab]);

  // 監聽瀏覽器 Hash 變化
  useEffect(() => {
    const onHashChange = () => {
      stopSpeaking();
      setRoute(parseLocationHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleSelectLesson = useCallback((lessonId: number) => {
    stopSpeaking();
    setRoute((prev) => ({ ...prev, lessonId }));
    setSidebarOpen(false);
  }, []);

  const handleJumpToLesson = useCallback((lessonId: number) => {
    stopSpeaking();
    setRoute({ lessonId, activeTab: "vocab" });
    setSidebarOpen(false);
  }, []);

  const handleSelectTab = useCallback((activeTab: ModuleTab) => {
    stopSpeaking();
    setRoute((prev) => ({ ...prev, activeTab }));
  }, []);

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
        onTogglePref={togglePref}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onGoHome={() => handleJumpToLesson(1)}
      />

      <div
        className="sidebar-backdrop"
        id="sidebar-backdrop"
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />

      <div className="app-shell">
        <Sidebar
          syllabus={SYLLABUS}
          lessons={LESSONS}
          activeLessonId={meta.id}
          onSelectLesson={handleSelectLesson}
        />

        <main className="main-workspace" id="main-workspace">
          <LessonHero
            meta={meta}
            lesson={lessonData}
            masteredCount={getMasteredCount(lessonData)}
            bestQuiz={getQuizScore(meta.id)}
          />

          {lessonData && (
            <div
              className="module-tabs"
              id="module-tabs"
              role="tablist"
              aria-label="課程學習模組"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  className="module-tab-btn"
                  aria-selected={route.activeTab === tab.id}
                  onClick={() => handleSelectTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="tab-count">{tab.count}</span>
                </button>
              ))}
            </div>
          )}

          <section id="module-content" aria-live="polite">
            {!lessonData ? (
              <UpcomingLesson meta={meta} onJumpToLesson={handleJumpToLesson} />
            ) : route.activeTab === "vocab" ? (
              <VocabView
                key={`vocab-${lessonData.id}`}
                lesson={lessonData}
                slowSpeech={prefs.slowSpeech}
                isMastered={isMastered}
                onToggleMastered={toggleMastered}
              />
            ) : route.activeTab === "grammar" ? (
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
                onSaveScore={saveQuizScore}
              />
            )}
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
