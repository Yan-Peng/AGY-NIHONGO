/**
 * 文法重點整理與例句解析檢視模組
 */
window.MinnaGrammarView = (() => {
  const SPEAKER_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
    </svg>
  `;

  let hideTranslations = false;

  function render(container, lesson) {
    const cardsHtml = lesson.grammar
      .map((item, idx) => {
        const examplesHtml = item.examples
          .map(
            (ex) => `
              <li class="example-item">
                <button
                  type="button"
                  class="audio-btn"
                  data-speak="${ex.kana}"
                  aria-label="朗讀例句"
                  title="朗讀例句"
                >
                  ${SPEAKER_SVG}
                </button>
                <div>
                  <div class="example-jp jp">${ex.ruby}</div>
                  <div class="example-romaji romaji-text">${ex.romaji}</div>
                  <div class="example-zh" title="滑鼠移上可偷看譯文">${ex.zh}</div>
                </div>
              </li>
            `
          )
          .join("");

        return `
          <article class="grammar-card" id="${item.id}">
            <header class="grammar-header">
              <div class="grammar-index">${idx + 1}</div>
              <div>
                <h2 class="grammar-pattern-title">${item.title}</h2>
                <p class="grammar-subtitle">${item.subtitle}</p>
              </div>
            </header>

            <div class="grammar-formula">${item.formula}</div>

            <p class="grammar-explanation">${item.explanation}</p>

            ${
              item.tip
                ? `<div class="grammar-tip"><strong>學習提醒：</strong>${item.tip}</div>`
                : ""
            }

            <ul class="example-list">${examplesHtml}</ul>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="section-toolbar">
        <p style="font-size: var(--text-sm); color: var(--text-secondary);">
          本課共整理 <strong>${lesson.grammar.length}</strong> 項核心文法，點擊喇叭按鈕可聆聽例句發音。
        </p>

        <button
          type="button"
          class="toggle-chip"
          id="toggle-zh-blur-btn"
          aria-pressed="${hideTranslations}"
        >
          <span class="chip-indicator"></span>
          <span>遮蔽中文譯文（閱讀自測）</span>
        </button>
      </div>

      <div class="grammar-stack ${hideTranslations ? "hide-translations" : ""}" id="grammar-stack">
        ${cardsHtml}
      </div>
    `;

    const blurBtn = container.querySelector("#toggle-zh-blur-btn");
    const stackEl = container.querySelector("#grammar-stack");
    if (blurBtn && stackEl) {
      blurBtn.addEventListener("click", () => {
        hideTranslations = !hideTranslations;
        blurBtn.setAttribute("aria-pressed", String(hideTranslations));
        stackEl.classList.toggle("hide-translations", hideTranslations);
      });
    }

    container.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prefs = window.MinnaStorage.getPrefs();
        window.MinnaSpeech.speak(btn.dataset.speak, btn, { slow: prefs.slowSpeech });
      });
    });
  }

  return { render };
})();
