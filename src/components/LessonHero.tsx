import type {
  LessonContent,
  QuizScoreRecord,
  SyllabusItem,
} from "../types/lesson";

interface LessonHeroProps {
  meta: SyllabusItem;
  lesson?: LessonContent;
  masteredCount: number;
  bestQuiz: QuizScoreRecord | null;
}

export function LessonHero({
  meta,
  lesson,
  masteredCount,
  bestQuiz,
}: LessonHeroProps) {
  const quizText = bestQuiz
    ? `${Math.round((bestQuiz.best / bestQuiz.total) * 100)}%（${bestQuiz.best}/${bestQuiz.total}）`
    : "尚未測驗";

  return (
    <section className="lesson-hero" id="lesson-hero" aria-live="polite">
      <div className="lesson-hero-top">
        <div>
          <div className="lesson-kicker">
            <span>初級 I</span>
            <span>·</span>
            <span>第 {meta.id} 課</span>
            <span>·</span>
            <span className="jp">{meta.jpTitle}</span>
          </div>
          <h1 className="lesson-heading">{meta.title}</h1>
          <p className="lesson-summary">{meta.summary}</p>
        </div>
      </div>

      {lesson && (
        <div className="lesson-stats-strip">
          <div className="stat-item">
            <span className="stat-label">核心單字進度</span>
            <span className="stat-value">
              {masteredCount} / {lesson.vocab.length} 個已熟記
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">文法重點</span>
            <span className="stat-value">{lesson.grammar.length} 項句型</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">測驗最佳成績</span>
            <span className="stat-value">{quizText}</span>
          </div>
        </div>
      )}
    </section>
  );
}
