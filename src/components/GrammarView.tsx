import { useState } from "react";
import type { LessonContent } from "../types/lesson";
import { AudioButton, RubyText } from "./Icons";

interface GrammarViewProps {
  lesson: LessonContent;
  slowSpeech: boolean;
}

export function GrammarView({ lesson, slowSpeech }: GrammarViewProps) {
  const [hideTranslations, setHideTranslations] = useState(false);

  return (
    <div>
      <div className="section-toolbar">
        <p
          style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}
        >
          本課共整理 <strong>{lesson.grammar.length}</strong>{" "}
          項核心文法，點擊喇叭按鈕可聆聽例句發音。
        </p>

        <button
          type="button"
          className="toggle-chip"
          id="toggle-zh-blur-btn"
          aria-pressed={hideTranslations}
          onClick={() => setHideTranslations((prev) => !prev)}
        >
          <span className="chip-indicator" />
          <span>遮蔽中文譯文（閱讀自測）</span>
        </button>
      </div>

      <div
        className={`grammar-stack${hideTranslations ? " hide-translations" : ""}`}
        id="grammar-stack"
      >
        {lesson.grammar.map((item, idx) => (
          <article className="grammar-card" id={item.id} key={item.id}>
            <header className="grammar-header">
              <div className="grammar-index">{idx + 1}</div>
              <div>
                <h2 className="grammar-pattern-title">{item.title}</h2>
                <p className="grammar-subtitle">{item.subtitle}</p>
              </div>
            </header>

            <div className="grammar-formula">
              <RubyText html={item.formula} />
            </div>

            <p className="grammar-explanation">{item.explanation}</p>

            {item.tip && (
              <div className="grammar-tip">
                <strong>學習提醒：</strong>
                {item.tip}
              </div>
            )}

            <ul className="example-list">
              {item.examples.map((ex, exIdx) => (
                <li className="example-item" key={`${item.id}-ex-${exIdx}`}>
                  <AudioButton
                    text={ex.kana}
                    slow={slowSpeech}
                    ariaLabel="朗讀例句"
                    title="朗讀例句"
                  />
                  <div>
                    <div className="example-jp jp">
                      <RubyText html={ex.ruby} />
                    </div>
                    <div className="example-romaji romaji-text">
                      {ex.romaji}
                    </div>
                    <div className="example-zh" title="滑鼠移上可偷看譯文">
                      {ex.zh}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
