import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { AudioButton } from "@/components/Icons";
import { withClass } from "@/styles/cx";
import { sharedStyles } from "@/styles/shared";
import {
  breakpoints,
  colors,
  fonts,
  fontSizes,
  radii,
  shadows,
  spacing,
} from "@/styles/tokens.stylex";
import type { LessonContent, QuizQuestion } from "@/types/lesson";

const quizStyles = stylex.create({
  container: {
    maxWidth: 680,
    marginLeft: "auto",
    marginRight: "auto",
  },
  card: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    borderRadius: {
      default: radii.lg,
      [breakpoints.mobile]: radii.md,
    },
    paddingTop: {
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingBottom: {
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingLeft: {
      default: spacing.s8,
      [breakpoints.tabletCompact]: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingRight: {
      default: spacing.s8,
      [breakpoints.tabletCompact]: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
    boxShadow: shadows.sm,
  },
  resultCard: {
    textAlign: "center",
    paddingTop: spacing.s8,
    paddingBottom: spacing.s8,
    paddingLeft: {
      default: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingRight: {
      default: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.s2,
    marginBottom: spacing.s3,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontWeight: 600,
  },
  categoryTag: {
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 10,
    paddingRight: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.indigoSoft,
    color: colors.indigo,
  },
  questionHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.s3,
    marginTop: spacing.s5,
    marginBottom: spacing.s5,
  },
  prompt: {
    fontFamily: fonts.serif,
    fontSize: {
      default: fontSizes.xl,
      [breakpoints.mobile]: "1.12rem",
    },
    lineHeight: 1.55,
    color: colors.textPrimary,
    whiteSpace: "pre-line",
  },
  subprompt: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.s2,
  },
  options: {
    display: "grid",
    gap: spacing.s3,
    marginBottom: spacing.s5,
  },
  optionBtn: {
    width: "100%",
    minHeight: 48,
    display: "flex",
    alignItems: "center",
    gap: spacing.s3,
    paddingTop: {
      default: 13,
      [breakpoints.mobile]: 12,
    },
    paddingBottom: {
      default: 13,
      [breakpoints.mobile]: 12,
    },
    paddingLeft: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    paddingRight: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    borderRadius: radii.md,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.indigo,
    },
    backgroundColor: {
      default: colors.bgSurface,
      ":hover": colors.indigoSoft,
    },
    textAlign: "left",
    fontSize: {
      default: fontSizes.base,
      [breakpoints.mobile]: "0.95rem",
    },
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  optionBtnLocked: {
    cursor: "default",
    borderColor: colors.borderHairline,
    backgroundColor: colors.bgSurface,
  },
  optionBtnCorrect: {
    borderColor: colors.matcha,
    backgroundColor: colors.matchaSoft,
    color: colors.matchaText,
  },
  optionBtnWrong: {
    borderColor: colors.vermilion,
    backgroundColor: colors.vermilionSoft,
    color: colors.vermilionText,
  },
  optionKey: {
    width: 26,
    height: 26,
    borderRadius: "50%",
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textSecondary,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    fontWeight: 700,
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },
  optionKeyCorrect: {
    backgroundColor: colors.matcha,
    color: colors.textInverse,
  },
  optionKeyWrong: {
    backgroundColor: colors.vermilion,
    color: colors.textInverse,
  },
  feedback: {
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.md,
    marginBottom: spacing.s5,
    fontSize: fontSizes.sm,
    lineHeight: 1.65,
  },
  feedbackCorrect: {
    backgroundColor: colors.matchaSoft,
    color: colors.matchaText,
  },
  feedbackWrong: {
    backgroundColor: colors.vermilionSoft,
    color: colors.vermilionText,
  },
  actions: {
    display: "flex",
    flexDirection: {
      default: "row",
      [breakpoints.mobile]: "column",
    },
    justifyContent: "flex-end",
    gap: spacing.s3,
  },
  resultActions: {
    display: "flex",
    flexDirection: {
      default: "row",
      [breakpoints.mobile]: "column",
    },
    justifyContent: "center",
    gap: spacing.s3,
    marginTop: spacing.s6,
    flexWrap: "wrap",
  },
  actionBtnMobileFull: {
    width: {
      default: "auto",
      [breakpoints.mobile]: "100%",
    },
    minHeight: {
      default: 40,
      [breakpoints.mobile]: 44,
    },
  },
  scoreRing: {
    width: 112,
    height: 112,
    marginTop: 0,
    marginBottom: spacing.s4,
    marginLeft: "auto",
    marginRight: "auto",
    borderRadius: "50%",
    backgroundColor: colors.indigoSoft,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: colors.indigo,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNum: {
    fontFamily: fonts.serif,
    fontSize: "2rem",
    fontWeight: 700,
    color: colors.indigo,
    lineHeight: 1,
  },
  scoreLabel: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },
  resultHeading: {
    fontSize: fontSizes.xl,
    marginBottom: spacing.s2,
  },
  resultMessage: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
  missedList: {
    textAlign: "left",
    marginTop: spacing.s6,
    marginBottom: spacing.s6,
    display: "flex",
    flexDirection: "column",
    gap: spacing.s3,
  },
  missedHeading: {
    fontSize: fontSizes.base,
    marginBottom: spacing.s2,
  },
  missedItem: {
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.md,
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    fontSize: fontSizes.sm,
  },
  missedPrompt: {
    fontWeight: 700,
    marginBottom: 4,
  },
  missedAnswer: {
    color: colors.matcha,
    fontWeight: 600,
    marginBottom: 4,
  },
  missedExplanation: {
    color: colors.textSecondary,
  },
});

interface QuizViewProps {
  lesson: LessonContent;
  slowSpeech: boolean;
  onSaveScore: (lessonId: number, score: number, total: number) => void;
}

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

interface QuizSession {
  questions: QuizQuestion[];
  index: number;
  selected: number | null;
  correctCount: number;
  missed: QuizQuestion[];
  finished: boolean;
  isRetryMissed: boolean;
}

function createSession(
  questions: QuizQuestion[],
  isRetryMissed = false,
): QuizSession {
  return {
    questions: [...questions],
    index: 0,
    selected: null,
    correctCount: 0,
    missed: [],
    finished: false,
    isRetryMissed,
  };
}

export function QuizView({ lesson, slowSpeech, onSaveScore }: QuizViewProps) {
  const [session, setSession] = useState<QuizSession>(() =>
    createSession(lesson.quiz),
  );

  const handleSelectOption = (optionIdx: number) => {
    if (session.selected !== null) return;
    const currentQ = session.questions[session.index];
    const isCorrect = optionIdx === currentQ.answer;

    setSession((prev) => ({
      ...prev,
      selected: optionIdx,
      correctCount: prev.correctCount + (isCorrect ? 1 : 0),
      missed: isCorrect ? prev.missed : [...prev.missed, currentQ],
    }));
  };

  const handleNext = () => {
    if (session.index + 1 < session.questions.length) {
      setSession((prev) => ({
        ...prev,
        index: prev.index + 1,
        selected: null,
      }));
      return;
    }

    if (!session.isRetryMissed) {
      onSaveScore(lesson.id, session.correctCount, session.questions.length);
    }
    setSession((prev) => ({ ...prev, finished: true }));
  };

  if (session.finished) {
    const total = session.questions.length;
    const score = session.correctCount;
    const rate = total > 0 ? Math.round((score / total) * 100) : 0;

    let message = "表現出色！可以繼續前往下一課學習。";
    if (rate < 60) {
      message = "建議回到單字表與文法重點複習後，再挑戰一次。";
    } else if (rate < 100) {
      message = "很棒的進度！可以把答錯的題目再快速複習一遍。";
    }

    return (
      <div {...stylex.props(quizStyles.container)}>
        <div {...stylex.props(quizStyles.card, quizStyles.resultCard)}>
          <div {...stylex.props(quizStyles.scoreRing)}>
            <span {...stylex.props(quizStyles.scoreNum)}>{rate}%</span>
            <span {...stylex.props(quizStyles.scoreLabel)}>
              {score} / {total} 題
            </span>
          </div>

          <h2 {...stylex.props(quizStyles.resultHeading)}>
            第 {lesson.id} 課隨堂測驗完成
          </h2>
          <p {...stylex.props(quizStyles.resultMessage)}>{message}</p>

          {session.missed.length > 0 && (
            <div {...stylex.props(quizStyles.missedList)}>
              <h3 {...stylex.props(quizStyles.missedHeading)}>
                錯題解析回顧（{session.missed.length} 題）
              </h3>
              {session.missed.map((item) => (
                <div {...stylex.props(quizStyles.missedItem)} key={item.id}>
                  <div
                    {...withClass(stylex.props(quizStyles.missedPrompt), "jp")}
                  >
                    {item.prompt}
                  </div>
                  <div {...stylex.props(quizStyles.missedAnswer)}>
                    正確答案：{item.options[item.answer]}
                  </div>
                  <div {...stylex.props(quizStyles.missedExplanation)}>
                    {item.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div {...stylex.props(quizStyles.resultActions)}>
            {session.missed.length > 0 && (
              <button
                type="button"
                {...stylex.props(
                  sharedStyles.btn,
                  sharedStyles.btnPrimary,
                  quizStyles.actionBtnMobileFull,
                )}
                id="quiz-retry-missed-btn"
                onClick={() => setSession(createSession(session.missed, true))}
              >
                只重練錯題（{session.missed.length} 題）
              </button>
            )}
            <button
              type="button"
              {...stylex.props(
                sharedStyles.btn,
                session.missed.length === 0 && sharedStyles.btnPrimary,
                quizStyles.actionBtnMobileFull,
              )}
              id="quiz-restart-btn"
              onClick={() => setSession(createSession(lesson.quiz, false))}
            >
              重新完整測驗
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = session.questions[session.index];
  const total = session.questions.length;
  const answered = session.selected !== null;
  const isCorrect = answered && session.selected === q.answer;
  const pct = Math.round(
    ((session.index + (answered ? 1 : 0)) / Math.max(total, 1)) * 100,
  );

  return (
    <div {...stylex.props(quizStyles.container)}>
      <div {...stylex.props(quizStyles.card)}>
        <div {...stylex.props(quizStyles.metaRow)}>
          <span {...stylex.props(quizStyles.categoryTag)}>
            {q.category}
            {session.isRetryMissed ? " · 錯題重練" : ""}
          </span>
          <span>
            第 {session.index + 1} / {total} 題
          </span>
        </div>

        <div {...stylex.props(sharedStyles.progressTrack)} aria-hidden="true">
          <div
            {...stylex.props(sharedStyles.progressFill)}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div {...stylex.props(quizStyles.questionHead)}>
          <div>
            <h2
              {...withClass(
                stylex.props(quizStyles.prompt),
                "quiz-prompt",
                "jp",
              )}
            >
              {q.prompt}
            </h2>
            {q.subprompt && (
              <p {...stylex.props(quizStyles.subprompt)}>{q.subprompt}</p>
            )}
          </div>
          {q.audio && (
            <AudioButton
              text={q.audio}
              slow={slowSpeech}
              ariaLabel="朗讀題目例句"
              title="朗讀參考語音"
            />
          )}
        </div>

        <div {...stylex.props(quizStyles.options)}>
          {q.options.map((opt, idx) => {
            const optionIsCorrect = answered && idx === q.answer;
            const optionIsWrong =
              answered && idx === session.selected && idx !== q.answer;
            return (
              <button
                key={`${q.id}-opt-${idx}`}
                type="button"
                {...withClass(
                  stylex.props(
                    quizStyles.optionBtn,
                    answered && quizStyles.optionBtnLocked,
                    optionIsCorrect && quizStyles.optionBtnCorrect,
                    optionIsWrong && quizStyles.optionBtnWrong,
                  ),
                  "quiz-option-btn",
                  optionIsCorrect && "is-correct",
                  optionIsWrong && "is-wrong",
                )}
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
              >
                <span
                  {...stylex.props(
                    quizStyles.optionKey,
                    optionIsCorrect && quizStyles.optionKeyCorrect,
                    optionIsWrong && quizStyles.optionKeyWrong,
                  )}
                >
                  {OPTION_KEYS[idx] ?? idx + 1}
                </span>
                <span className="jp">{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <>
            <div
              {...stylex.props(
                quizStyles.feedback,
                isCorrect
                  ? quizStyles.feedbackCorrect
                  : quizStyles.feedbackWrong,
              )}
              role="status"
            >
              <strong>{isCorrect ? "答對了！" : "再確認一下："}</strong>
              {q.explanation}
            </div>
            <div {...stylex.props(quizStyles.actions)}>
              <button
                type="button"
                {...stylex.props(
                  sharedStyles.btn,
                  sharedStyles.btnPrimary,
                  quizStyles.actionBtnMobileFull,
                )}
                id="quiz-next-btn"
                onClick={handleNext}
              >
                {session.index + 1 < total ? "下一題 →" : "查看測驗結果"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
