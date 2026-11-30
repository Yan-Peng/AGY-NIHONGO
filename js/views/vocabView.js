/**
 * 單字表與 3D 翻面字卡檢視模組
 */
window.MinnaVocabView = (() => {
  const SPEAKER_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
    </svg>
  `;

  const state = {
    mode: "list", // "list" | "flashcard"
    posFilter: "全部",
    cardIndex: 0,
    isFlipped: false,
    deck: []
  };

  let currentLesson = null;
  let currentContainer = null;
  let onProgressChange = null;
  let keyListenerAttached = false;

  function stripRubyToKana(html) {
    // 簡易移除標籤，若無獨立 kana 欄位可作為後備
    return html.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]*>/g, "");
  }

  function getFilteredVocab(lesson) {
    if (state.posFilter === "全部") return lesson.vocab;
    if (state.posFilter === "未熟記") {
      return lesson.vocab.filter((w) => !window.MinnaStorage.isMastered(w.id));
    }
    return lesson.vocab.filter((w) => w.pos === state.posFilter);
  }

  function buildDeck(lesson) {
    const filtered = getFilteredVocab(lesson);
    state.deck = filtered.length > 0 ? [...filtered] : [...lesson.vocab];
    if (state.cardIndex >= state.deck.length) {
      state.cardIndex = 0;
    }
    state.isFlipped = false;
  }

  function shuffleDeck() {
    for (let i = state.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
    }
    state.cardIndex = 0;
    state.isFlipped = false;
    renderCurrent();
  }

  function handleKeydown(e) {
    if (state.mode !== "flashcard" || !currentContainer || !document.body.contains(currentContainer)) {
      return;
    }
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.code === "Space") {
      e.preventDefault();
      state.isFlipped = !state.isFlipped;
      const cardEl = currentContainer.querySelector("#active-flashcard");
      if (cardEl) cardEl.classList.toggle("is-flipped", state.isFlipped);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (state.cardIndex < state.deck.length - 1) {
        state.cardIndex++;
        state.isFlipped = false;
        renderCurrent();
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (state.cardIndex > 0) {
        state.cardIndex--;
        state.isFlipped = false;
        renderCurrent();
      }
    } else if (e.key.toLowerCase() === "r") {
      const item = state.deck[state.cardIndex];
      if (item) {
        const prefs = window.MinnaStorage.getPrefs();
        window.MinnaSpeech.speak(item.kana, null, { slow: prefs.slowSpeech });
      }
    }
  }

  function renderList(vocabList) {
    if (vocabList.length === 0) {
      return `
        <div class="upcoming-card" style="text-align:center; padding: 2.5rem;">
          <p style="color: var(--text-secondary);">目前篩選條件下沒有符合的單字（恭喜！您已全部標記為熟記）。</p>
        </div>
      `;
    }

    const rows = vocabList
      .map((item) => {
        const mastered = window.MinnaStorage.isMastered(item.id);
        return `
          <li class="vocab-row ${mastered ? "is-mastered" : ""}" data-vocab-id="${item.id}">
            <button
              type="button"
              class="audio-btn"
              data-speak="${item.kana}"
              aria-label="朗讀 ${item.kana}"
              title="朗讀日語發音"
            >
              ${SPEAKER_SVG}
            </button>
            <div class="vocab-word-block">
              <div class="vocab-jp-main jp">${item.ruby}</div>
              <div class="vocab-romaji romaji-text">${item.romaji}</div>
            </div>
            <div class="vocab-meaning-block">
              <div class="vocab-meaning">${item.meaning}</div>
              ${item.note ? `<div class="vocab-note">${item.note}</div>` : ""}
            </div>
            <span class="pos-tag">${item.pos}</span>
            <button
              type="button"
              class="master-btn ${mastered ? "is-mastered" : ""}"
              data-toggle-master="${item.id}"
              aria-pressed="${mastered}"
            >
              ${mastered ? "✓ 已熟記" : "標記熟記"}
            </button>
          </li>
        `;
      })
      .join("");

    return `
      <div class="vocab-table-wrap">
        <ul class="vocab-list">${rows}</ul>
      </div>
    `;
  }

  function renderFlashcard() {
    if (state.deck.length === 0) {
      return `<p style="color: var(--text-secondary);">此課尚無字卡資料。</p>`;
    }

    const item = state.deck[state.cardIndex];
    const mastered = window.MinnaStorage.isMastered(item.id);
    const pct = Math.round(((state.cardIndex + 1) / state.deck.length) * 100);

    return `
      <div class="flashcard-stage">
        <div class="flashcard-progress">
          <span>第 <strong>${state.cardIndex + 1}</strong> / ${state.deck.length} 張字卡</span>
          <button type="button" class="btn btn-subtle" id="shuffle-deck-btn" style="padding: 4px 12px; font-size: var(--text-xs);">
            隨機洗牌
          </button>
        </div>

        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="flashcard-scene">
          <div class="flashcard ${state.isFlipped ? "is-flipped" : ""}" id="active-flashcard" role="button" tabindex="0" aria-label="點擊翻轉字卡">
            <!-- Front -->
            <div class="flashcard-face flashcard-front">
              <div class="card-face-head">
                <span class="pos-tag">${item.pos}</span>
                <button
                  type="button"
                  class="audio-btn"
                  data-speak="${item.kana}"
                  aria-label="朗讀 ${item.kana}"
                >
                  ${SPEAKER_SVG}
                </button>
              </div>
              <div class="card-face-body">
                <div class="card-jp-large jp">${item.ruby}</div>
                <div class="vocab-romaji romaji-text" style="font-size: var(--text-sm);">${item.romaji}</div>
              </div>
              <div class="card-face-foot">
                <span>正面・日語單字</span>
                <span>點擊卡片或按空白鍵翻面</span>
              </div>
            </div>

            <!-- Back -->
            <div class="flashcard-face flashcard-back">
              <div class="card-face-head">
                <span class="pos-tag">${item.pos}</span>
                <button
                  type="button"
                  class="audio-btn"
                  data-speak="${item.example ? stripRubyToKana(item.example) : item.kana}"
                  aria-label="朗讀例句"
                  title="朗讀例句"
                >
                  ${SPEAKER_SVG}
                </button>
              </div>
              <div class="card-face-body">
                <div class="card-meaning-large">${item.meaning}</div>
                ${item.note ? `<div class="vocab-note" style="font-size: var(--text-sm);">${item.note}</div>` : ""}
                ${
                  item.example
                    ? `<div class="card-example-box jp">${item.example}</div>`
                    : ""
                }
              </div>
              <div class="card-face-foot">
                <span>背面・中文與例句</span>
                <span>點擊翻回正面</span>
              </div>
            </div>
          </div>
        </div>

        <div class="flashcard-controls">
          <button type="button" class="btn" id="fc-prev-btn" ${state.cardIndex === 0 ? "disabled" : ""}>
            ← 上一張
          </button>

          <button
            type="button"
            class="master-btn ${mastered ? "is-mastered" : ""}"
            data-toggle-master="${item.id}"
            style="padding: 8px 16px; font-size: var(--text-sm);"
          >
            ${mastered ? "✓ 已熟記此單字" : "標記為已熟記"}
          </button>

          <button type="button" class="btn btn-primary" id="fc-next-btn" ${state.cardIndex >= state.deck.length - 1 ? "disabled" : ""}>
            下一張 →
          </button>
        </div>

        <p class="kbd-hint">
          快捷鍵：<kbd>Space</kbd> 翻面 · <kbd>←</kbd> <kbd>→</kbd> 切換 · <kbd>R</kbd> 朗讀發音
        </p>
      </div>
    `;
  }

  function renderCurrent() {
    if (!currentLesson || !currentContainer) return;

    const posList = ["全部", "未熟記", ...new Set(currentLesson.vocab.map((v) => v.pos))];
    const filtered = getFilteredVocab(currentLesson);

    const filterButtons = posList
      .map(
        (pos) => `
          <button
            type="button"
            class="filter-pill ${state.posFilter === pos ? "is-active" : ""}"
            data-pos="${pos}"
          >
            ${pos}
          </button>
        `
      )
      .join("");

    currentContainer.innerHTML = `
      <div class="section-toolbar">
        <div class="segmented-control" role="group" aria-label="單字檢視模式">
          <button type="button" class="segmented-btn ${state.mode === "list" ? "is-active" : ""}" data-view-mode="list">
            單字總表
          </button>
          <button type="button" class="segmented-btn ${state.mode === "flashcard" ? "is-active" : ""}" data-view-mode="flashcard">
            翻面字卡
          </button>
        </div>

        <div class="filter-group" aria-label="詞性與熟記篩選">
          ${filterButtons}
        </div>
      </div>

      ${state.mode === "list" ? renderList(filtered) : renderFlashcard()}
    `;

    bindEvents();
  }

  function bindEvents() {
    // 切換列表 / 字卡
    currentContainer.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.viewMode;
        if (state.mode === "flashcard") {
          buildDeck(currentLesson);
        }
        renderCurrent();
      });
    });

    // 篩選詞性
    currentContainer.querySelectorAll("[data-pos]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.posFilter = btn.dataset.pos;
        state.cardIndex = 0;
        buildDeck(currentLesson);
        renderCurrent();
      });
    });

    // 發音按鈕
    currentContainer.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const prefs = window.MinnaStorage.getPrefs();
        window.MinnaSpeech.speak(btn.dataset.speak, btn, { slow: prefs.slowSpeech });
      });
    });

    // 熟記切換
    currentContainer.querySelectorAll("[data-toggle-master]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.MinnaStorage.toggleMastered(btn.dataset.toggleMaster);
        if (onProgressChange) onProgressChange();
        renderCurrent();
      });
    });

    // 字卡互動
    const cardEl = currentContainer.querySelector("#active-flashcard");
    if (cardEl) {
      cardEl.addEventListener("click", () => {
        state.isFlipped = !state.isFlipped;
        cardEl.classList.toggle("is-flipped", state.isFlipped);
      });
    }

    const prevBtn = currentContainer.querySelector("#fc-prev-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (state.cardIndex > 0) {
          state.cardIndex--;
          state.isFlipped = false;
          renderCurrent();
        }
      });
    }

    const nextBtn = currentContainer.querySelector("#fc-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (state.cardIndex < state.deck.length - 1) {
          state.cardIndex++;
          state.isFlipped = false;
          renderCurrent();
        }
      });
    }

    const shuffleBtn = currentContainer.querySelector("#shuffle-deck-btn");
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", shuffleDeck);
    }
  }

  function render(container, lesson, progressCallback) {
    const lessonChanged = !currentLesson || currentLesson.id !== lesson.id;
    currentLesson = lesson;
    currentContainer = container;
    onProgressChange = progressCallback;

    if (lessonChanged) {
      state.posFilter = "全部";
      state.cardIndex = 0;
      state.isFlipped = false;
      buildDeck(lesson);
    }

    if (!keyListenerAttached) {
      document.addEventListener("keydown", handleKeydown);
      keyListenerAttached = true;
    }

    renderCurrent();
  }

  return { render };
})();
