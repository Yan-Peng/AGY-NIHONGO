import * as stylex from "@stylexjs/stylex";
import type {
  LessonContent,
  QuizScoreRecord,
  SyllabusItem,
} from "../types/lesson";
import { layoutStyles } from "../styles/layout";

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
    <section
      {...stylex.props(layoutStyles.lessonHero)}
      id="lesson-hero"
      aria-live="polite"
    >
      <div {...stylex.props(layoutStyles.lessonHeroTop)}>
        <div>
          <div {...stylex.props(layoutStyles.lessonKicker)}>
            <span>初級 I</span>
            <span>·</span>
            <span>第 {meta.id} 課</span>
            <span>·</span>
            <span className="jp">{meta.jpTitle}</span>
          </div>
          <h1 {...stylex.props(layoutStyles.lessonHeading)}>{meta.title}</h1>
          <p {...stylex.props(layoutStyles.lessonSummary)}>{meta.summary}</p>
        </div>
      </div>

      {lesson && (
        <div {...stylex.props(layoutStyles.lessonStatsStrip)}>
          <div {...stylex.props(layoutStyles.statItem)}>
            <span {...stylex.props(layoutStyles.statLabel)}>核心單字進度</span>
            <span {...stylex.props(layoutStyles.statValue)}>
              {masteredCount} / {lesson.vocab.length} 個已熟記
            </span>
          </div>
          <div {...stylex.props(layoutStyles.statItem)}>
            <span {...stylex.props(layoutStyles.statLabel)}>文法重點</span>
            <span {...stylex.props(layoutStyles.statValue)}>
              {lesson.grammar.length} 項句型
            </span>
          </div>
          <div {...stylex.props(layoutStyles.statItem)}>
            <span {...stylex.props(layoutStyles.statLabel)}>測驗最佳成績</span>
            <span {...stylex.props(layoutStyles.statValue)}>{quizText}</span>
          </div>
        </div>
      )}
    </section>
  );
}
