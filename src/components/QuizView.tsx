import { useState } from "react";
import type { LessonContent, QuizQuestion } from "../types/lesson";
import { AudioButton } from "./Icons";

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
      <div className="quiz-container">
        <div className="quiz-card quiz-result-card">
          <div className="result-score-ring">
            <span className="result-score-num">{rate}%</span>
            <span className="result-score-label">
              {score} / {total} 題
            </span>
          </div>

          <h2
            style={{
              fontSize: "var(--text-xl)",
              marginBottom: "var(--space-2)",
            }}
          >
            第 {lesson.id} 課隨堂測驗完成
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "var(--text-sm)",
            }}
          >
            {message}
          </p>

          {session.missed.length > 0 && (
            <div className="missed-review-list">
              <h3
                style={{
                  fontSize: "var(--text-base)",
                  marginBottom: "var(--space-2)",
                }}
              >
                錯題解析回顧（{session.missed.length} 題）
              </h3>
              {session.missed.map((item) => (
                <div className="missed-review-item" key={item.id}>
                  <div
                    className="jp"
                    style={{ fontWeight: 700, marginBottom: "4px" }}
                  >
                    {item.prompt}
                  </div>
                  <div
                    style={{
                      color: "var(--accent-matcha)",
                      fontWeight: 600,
                      marginBottom: "4px",
                    }}
                  >
                    正確答案：{item.options[item.answer]}
                  </div>
                  <div style={{ color: "var(--text-secondary)" }}>
                    {item.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div
            className="quiz-actions"
            style={{
              justifyContent: "center",
              marginTop: "var(--space-6)",
              flexWrap: "wrap",
            }}
          >
            {session.missed.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                id="quiz-retry-missed-btn"
                onClick={() => setSession(createSession(session.missed, true))}
              >
                只重練錯題（{session.missed.length} 題）
              </button>
            )}
            <button
              type="button"
              className={`btn${session.missed.length === 0 ? " btn-primary" : ""}`}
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
    <div className="quiz-container">
      <div className="quiz-card">
        <div className="quiz-meta-row">
          <span className="quiz-category-tag">
            {q.category}
            {session.isRetryMissed ? " · 錯題重練" : ""}
          </span>
          <span>
            第 {session.index + 1} / {total} 題
          </span>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="quiz-question-head">
          <div>
            <h2 className="quiz-prompt jp">{q.prompt}</h2>
            {q.subprompt && <p className="quiz-subprompt">{q.subprompt}</p>}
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

        <div className="quiz-options">
          {q.options.map((opt, idx) => {
            let className = "quiz-option-btn";
            if (answered) {
              if (idx === q.answer) className += " is-correct";
              else if (idx === session.selected) className += " is-wrong";
            }
            return (
              <button
                key={`${q.id}-opt-${idx}`}
                type="button"
                className={className}
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
              >
                <span className="quiz-option-key">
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
              className={`quiz-feedback ${isCorrect ? "correct" : "wrong"}`}
              role="status"
            >
              <strong>{isCorrect ? "答對了！" : "再確認一下："}</strong>
              {q.explanation}
            </div>
            <div className="quiz-actions">
              <button
                type="button"
                className="btn btn-primary"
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
