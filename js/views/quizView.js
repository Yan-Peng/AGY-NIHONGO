/**
 * 隨堂互動測驗模組（支援即時解析、錯題複習與最高分紀錄）
 */
window.MinnaQuizView = (() => {
  const SPEAKER_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
    </svg>
  `;

  const OPTION_KEYS = ["A", "B", "C", "D"];

  let session = {
    lessonId: null,
    questions: [],
    index: 0,
    selected: null,
    correctCount: 0,
    missed: [],
    finished: false,
    isRetryMissed: false
  };

  let currentLesson = null;
  let currentContainer = null;
  let onProgressChange = null;

  function startSession(lesson, subsetQuestions = null) {
    session = {
      lessonId: lesson.id,
      questions: subsetQuestions ? [...subsetQuestions] : [...lesson.quiz],
      index: 0,
      selected: null,
      correctCount: 0,
      missed: [],
      finished: false,
      isRetryMissed: Boolean(subsetQuestions)
    };
  }

  function renderQuestion() {
    const q = session.questions[session.index];
    const total = session.questions.length;
    const pct = Math.round(((session.index + (session.selected !== null ? 1 : 0)) / total) * 100);
    const answered = session.selected !== null;
    const isCorrect = answered && session.selected === q.answer;

    const optionsHtml = q.options
      .map((opt, idx) => {
        let cls = "quiz-option-btn";
        if (answered) {
          if (idx === q.answer) cls += " is-correct";
          else if (idx === session.selected) cls += " is-wrong";
        }
        return `
          <button
            type="button"
            class="${cls}"
            data-option-idx="${idx}"
            ${answered ? "disabled" : ""}
          >
            <span class="quiz-option-key">${OPTION_KEYS[idx] || idx + 1}</span>
            <span class="jp">${opt}</span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="quiz-container">
        <div class="quiz-card">
          <div class="quiz-meta-row">
            <span class="quiz-category-tag">${q.category}${session.isRetryMissed ? " · 錯題重練" : ""}</span>
            <span>第 ${session.index + 1} / ${total} 題</span>
          </div>

          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>

          <div class="quiz-question-head">
            <div>
              <h2 class="quiz-prompt jp">${q.prompt}</h2>
              ${q.subprompt ? `<p class="quiz-subprompt">${q.subprompt}</p>` : ""}
            </div>
            ${
              q.audio
                ? `
                  <button
                    type="button"
                    class="audio-btn"
                    data-speak="${q.audio}"
                    aria-label="朗讀題目例句"
                    title="朗讀參考語音"
                  >
                    ${SPEAKER_SVG}
                  </button>
                `
                : ""
            }
          </div>

          <div class="quiz-options">${optionsHtml}</div>

          ${
            answered
              ? `
                <div class="quiz-feedback ${isCorrect ? "correct" : "wrong"}" role="status">
                  <strong>${isCorrect ? "答對了！" : "再確認一下："}</strong>
                  ${q.explanation}
                </div>
                <div class="quiz-actions">
                  <button type="button" class="btn btn-primary" id="quiz-next-btn">
                    ${session.index + 1 < total ? "下一題 →" : "查看測驗結果"}
                  </button>
                </div>
              `
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderResult() {
    const total = session.questions.length;
    const score = session.correctCount;
    const rate = Math.round((score / total) * 100);

    let message = "表現出色！可以繼續前往下一課學習。";
    if (rate < 60) message = "建議回到單字表與文法重點複習後，再挑戰一次。";
    else if (rate < 100) message = "很棒的進度！可以把答錯的題目再快速複習一遍。";

    const missedHtml =
      session.missed.length > 0
        ? `
          <div class="missed-review-list">
            <h3 style="font-size: var(--text-base); margin-bottom: var(--space-2);">錯題解析回顧（${session.missed.length} 題）</h3>
            ${session.missed
              .map(
                (item) => `
                  <div class="missed-review-item">
                    <div class="jp" style="font-weight: 700; margin-bottom: 4px;">${item.prompt}</div>
                    <div style="color: var(--accent-matcha); font-weight: 600; margin-bottom: 4px;">
                      正確答案：${item.options[item.answer]}
                    </div>
                    <div style="color: var(--text-secondary);">${item.explanation}</div>
                  </div>
                `
              )
              .join("")}
          </div>
        `
        : "";

    return `
      <div class="quiz-container">
        <div class="quiz-card quiz-result-card">
          <div class="result-score-ring">
            <span class="result-score-num">${rate}%</span>
            <span class="result-score-label">${score} / ${total} 題</span>
          </div>

          <h2 style="font-size: var(--text-xl); margin-bottom: var(--space-2);">
            第 ${currentLesson.id} 課隨堂測驗完成
          </h2>
          <p style="color: var(--text-secondary); font-size: var(--text-sm);">
            ${message}
          </p>

          ${missedHtml}

          <div class="quiz-actions" style="justify-content: center; margin-top: var(--space-6); flex-wrap: wrap;">
            ${
              session.missed.length > 0
                ? `<button type="button" class="btn btn-primary" id="quiz-retry-missed-btn">只重練錯題（${session.missed.length} 題）</button>`
                : ""
            }
            <button type="button" class="btn ${session.missed.length === 0 ? "btn-primary" : ""}" id="quiz-restart-btn">
              重新完整測驗
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderCurrent() {
    if (!currentLesson || !currentContainer) return;
    currentContainer.innerHTML = session.finished ? renderResult() : renderQuestion();
    bindEvents();
  }

  function bindEvents() {
    currentContainer.querySelectorAll("[data-option-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.selected !== null) return;
        const chosen = Number(btn.dataset.optionIdx);
        const q = session.questions[session.index];
        session.selected = chosen;
        if (chosen === q.answer) {
          session.correctCount++;
        } else {
          session.missed.push(q);
        }
        renderCurrent();
      });
    });

    const nextBtn = currentContainer.querySelector("#quiz-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (session.index + 1 < session.questions.length) {
          session.index++;
          session.selected = null;
        } else {
          session.finished = true;
          if (!session.isRetryMissed) {
            window.MinnaStorage.saveQuizScore(
              currentLesson.id,
              session.correctCount,
              session.questions.length
            );
            if (onProgressChange) onProgressChange();
          }
        }
        renderCurrent();
      });
    }

    const retryMissedBtn = currentContainer.querySelector("#quiz-retry-missed-btn");
    if (retryMissedBtn) {
      retryMissedBtn.addEventListener("click", () => {
        startSession(currentLesson, session.missed);
        renderCurrent();
      });
    }

    const restartBtn = currentContainer.querySelector("#quiz-restart-btn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        startSession(currentLesson);
        renderCurrent();
      });
    }

    currentContainer.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prefs = window.MinnaStorage.getPrefs();
        window.MinnaSpeech.speak(btn.dataset.speak, btn, { slow: prefs.slowSpeech });
      });
    });
  }

  function render(container, lesson, progressCallback) {
    const lessonChanged = !currentLesson || currentLesson.id !== lesson.id;
    currentLesson = lesson;
    currentContainer = container;
    onProgressChange = progressCallback;

    if (lessonChanged) {
      startSession(lesson);
    }

    renderCurrent();
  }

  return { render };
})();
