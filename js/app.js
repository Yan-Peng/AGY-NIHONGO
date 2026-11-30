/**
 * 大家說日語（大家的日本語 初級 I）主應用程式控制模組
 */
(() => {
  const { syllabus, lessons } = window.MINNA_DATA;

  const state = {
    lessonId: 1,
    activeTab: "vocab", // "vocab" | "grammar" | "quiz"
    searchQuery: ""
  };

  // DOM 參考
  const els = {
    lessonNavList: document.getElementById("lesson-nav-list"),
    lessonSearch: document.getElementById("lesson-search-input"),
    readyCount: document.getElementById("ready-lesson-count"),
    lessonHero: document.getElementById("lesson-hero"),
    moduleTabs: document.getElementById("module-tabs"),
    moduleContent: document.getElementById("module-content"),
    menuToggleBtn: document.getElementById("menu-toggle-btn"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    toggleFurigana: document.getElementById("toggle-furigana-btn"),
    toggleRomaji: document.getElementById("toggle-romaji-btn"),
    toggleSlowSpeech: document.getElementById("toggle-slow-speech-btn")
  };

  function padLesson(id) {
    return String(id).padStart(2, "0");
  }

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "");
    const match = raw.match(/^lesson-(\d+)(?:\/(vocab|grammar|quiz))?$/);
    if (!match) return;
    const id = Number(match[1]);
    if (syllabus.some((s) => s.id === id)) {
      state.lessonId = id;
    }
    if (match[2]) {
      state.activeTab = match[2];
    }
  }

  function syncHash() {
    const target = `#lesson-${state.lessonId}/${state.activeTab}`;
    if (window.location.hash !== target) {
      history.replaceState(null, "", target);
    }
  }

  function applyPreferences() {
    const prefs = window.MinnaStorage.getPrefs();
    document.body.classList.toggle("hide-furigana", !prefs.showFurigana);
    document.body.classList.toggle("hide-romaji", !prefs.showRomaji);

    els.toggleFurigana.setAttribute("aria-pressed", String(prefs.showFurigana));
    els.toggleRomaji.setAttribute("aria-pressed", String(prefs.showRomaji));
    els.toggleSlowSpeech.setAttribute("aria-pressed", String(prefs.slowSpeech));
  }

  function closeMobileSidebar() {
    document.body.classList.remove("sidebar-open");
  }

  function renderSidebar() {
    const readyTotal = syllabus.filter((s) => Boolean(lessons[s.id])).length;
    els.readyCount.textContent = `${readyTotal} / ${syllabus.length} 課已建置`;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = syllabus.filter((item) => {
      if (!q) return true;
      return (
        `第${item.id}課`.includes(q) ||
        String(item.id) === q ||
        item.title.toLowerCase().includes(q) ||
        item.jpTitle.toLowerCase().includes(q) ||
        item.patterns.some((p) => p.toLowerCase().includes(q))
      );
    });

    if (filtered.length === 0) {
      const safeQuery = state.searchQuery
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      els.lessonNavList.innerHTML = `
        <li style="padding: 1rem; text-align: center; font-size: var(--text-sm); color: var(--text-muted);">
          找不到符合「${safeQuery}」的課程
        </li>
      `;
      return;
    }

    els.lessonNavList.innerHTML = filtered
      .map((item) => {
        const isReady = Boolean(lessons[item.id]);
        const isActive = item.id === state.lessonId;
        return `
          <li class="lesson-nav-item">
            <button
              type="button"
              class="lesson-nav-btn ${isActive ? "is-active" : ""} ${!isReady ? "is-upcoming" : ""}"
              data-select-lesson="${item.id}"
              aria-current="${isActive ? "page" : "false"}"
            >
              <span class="lesson-num-badge">L${padLesson(item.id)}</span>
              <span class="lesson-nav-meta">
                <span class="lesson-nav-title">${item.title}</span>
                <span class="lesson-nav-sub jp">${item.jpTitle}</span>
              </span>
              <span class="lesson-status-dot ${isReady ? "ready" : "draft"}">
                ${isReady ? "可學習" : "大綱"}
              </span>
            </button>
          </li>
        `;
      })
      .join("");

    els.lessonNavList.querySelectorAll("[data-select-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextId = Number(btn.dataset.selectLesson);
        if (nextId !== state.lessonId) {
          window.MinnaSpeech.stop();
          state.lessonId = nextId;
          syncHash();
          renderAll();
        }
        closeMobileSidebar();
      });
    });
  }

  function renderHero(meta, lessonData) {
    let statsHtml = "";
    if (lessonData) {
      const masteredCount = window.MinnaStorage.getMasteredCountForLesson(lessonData);
      const bestQuiz = window.MinnaStorage.getQuizScore(lessonData.id);
      const quizText = bestQuiz
        ? `${Math.round((bestQuiz.best / bestQuiz.total) * 100)}%（${bestQuiz.best}/${bestQuiz.total}）`
        : "尚未測驗";

      statsHtml = `
        <div class="lesson-stats-strip">
          <div class="stat-item">
            <span class="stat-label">核心單字進度</span>
            <span class="stat-value">${masteredCount} / ${lessonData.vocab.length} 個已熟記</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">文法重點</span>
            <span class="stat-value">${lessonData.grammar.length} 項句型</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">測驗最佳成績</span>
            <span class="stat-value">${quizText}</span>
          </div>
        </div>
      `;
    }

    els.lessonHero.innerHTML = `
      <div class="lesson-hero-top">
        <div>
          <div class="lesson-kicker">
            <span>初級 I</span>
            <span>·</span>
            <span>第 ${meta.id} 課</span>
            <span>·</span>
            <span class="jp">${meta.jpTitle}</span>
          </div>
          <h1 class="lesson-heading">${meta.title}</h1>
          <p class="lesson-summary">${meta.summary}</p>
        </div>
      </div>
      ${statsHtml}
    `;

    document.title = `第 ${meta.id} 課：${meta.title}｜大家說日語 學習工坊`;
  }

  function renderTabs(lessonData) {
    if (!lessonData) {
      els.moduleTabs.style.display = "none";
      return;
    }

    els.moduleTabs.style.display = "flex";
    const tabs = [
      { id: "vocab", label: "單字與字卡", count: lessonData.vocab.length },
      { id: "grammar", label: "文法重點", count: lessonData.grammar.length },
      { id: "quiz", label: "隨堂測驗", count: lessonData.quiz.length }
    ];

    els.moduleTabs.innerHTML = tabs
      .map(
        (t) => `
          <button
            type="button"
            role="tab"
            id="tab-${t.id}"
            class="module-tab-btn"
            data-tab="${t.id}"
            aria-selected="${state.activeTab === t.id}"
          >
            <span>${t.label}</span>
            <span class="tab-count">${t.count}</span>
          </button>
        `
      )
      .join("");

    els.moduleTabs.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.MinnaSpeech.stop();
        state.activeTab = btn.dataset.tab;
        syncHash();
        renderTabs(lessonData);
        renderActiveModule(lessonData);
      });
    });
  }

  function renderUpcomingLesson(meta) {
    const fileNum = padLesson(meta.id);
    const patternsHtml = meta.patterns
      .map((p) => `<span class="upcoming-pattern-chip">${p}</span>`)
      .join("");

    els.moduleContent.innerHTML = `
      <section class="upcoming-card">
        <span class="upcoming-badge">初級 I 課程大綱 · 待填入內容</span>
        <h2 style="font-size: var(--text-xl); margin-bottom: var(--space-2);">
          第 ${meta.id} 課核心學習目標
        </h2>
        <p style="color: var(--text-secondary); font-size: var(--text-sm);">
          本課已納入 25 課完整初級架構，以下是預計收錄的主要文法句型：
        </p>

        <div class="upcoming-patterns">${patternsHtml}</div>

        <div class="dev-hint-box">
          <strong style="color: var(--text-primary); display: block; margin-bottom: 6px;">
            如何快速擴充第 ${meta.id} 課內容？
          </strong>
          1. 複製 <code>js/data/lesson-template.js</code> 為 <code>js/data/lesson-${fileNum}.js</code>，並將課程編號設為 <code>${meta.id}</code>。<br />
          2. 填入 <code>vocab</code>（單字）、<code>grammar</code>（文法）與 <code>quiz</code>（測驗題庫）。<br />
          3. 在 <code>index.html</code> 引入 <code>&lt;script src="js/data/lesson-${fileNum}.js"&gt;&lt;/script&gt;</code>，重新整理頁面即可啟用全部互動模組。
        </div>

        <div style="margin-top: var(--space-5); display: flex; gap: var(--space-3); flex-wrap: wrap;">
          <button type="button" class="btn btn-primary" id="jump-to-l1-btn">
            回到第 1 課開始學習
          </button>
          <button type="button" class="btn" id="jump-to-l3-btn">
            前往第 3 課（場所與價格）
          </button>
        </div>
      </section>
    `;

    const l1Btn = els.moduleContent.querySelector("#jump-to-l1-btn");
    const l3Btn = els.moduleContent.querySelector("#jump-to-l3-btn");
    if (l1Btn) {
      l1Btn.addEventListener("click", () => {
        state.lessonId = 1;
        state.activeTab = "vocab";
        syncHash();
        renderAll();
      });
    }
    if (l3Btn) {
      l3Btn.addEventListener("click", () => {
        state.lessonId = 3;
        state.activeTab = "vocab";
        syncHash();
        renderAll();
      });
    }
  }

  function renderActiveModule(lessonData) {
    const meta = syllabus.find((s) => s.id === state.lessonId);
    if (!lessonData) {
      renderUpcomingLesson(meta);
      return;
    }

    const refreshHero = () => renderHero(meta, lessonData);

    if (state.activeTab === "vocab") {
      window.MinnaVocabView.render(els.moduleContent, lessonData, refreshHero);
    } else if (state.activeTab === "grammar") {
      window.MinnaGrammarView.render(els.moduleContent, lessonData);
    } else if (state.activeTab === "quiz") {
      window.MinnaQuizView.render(els.moduleContent, lessonData, refreshHero);
    }
  }

  function renderAll() {
    const meta = syllabus.find((s) => s.id === state.lessonId) || syllabus[0];
    const lessonData = lessons[meta.id] || null;

    renderSidebar();
    renderHero(meta, lessonData);
    renderTabs(lessonData);
    renderActiveModule(lessonData);
  }

  function bindGlobalEvents() {
    els.lessonSearch.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderSidebar();
    });

    els.menuToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("sidebar-open");
    });

    els.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    els.toggleFurigana.addEventListener("click", () => {
      const prefs = window.MinnaStorage.getPrefs();
      window.MinnaStorage.setPref("showFurigana", !prefs.showFurigana);
      applyPreferences();
    });

    els.toggleRomaji.addEventListener("click", () => {
      const prefs = window.MinnaStorage.getPrefs();
      window.MinnaStorage.setPref("showRomaji", !prefs.showRomaji);
      applyPreferences();
    });

    els.toggleSlowSpeech.addEventListener("click", () => {
      const prefs = window.MinnaStorage.getPrefs();
      window.MinnaStorage.setPref("slowSpeech", !prefs.slowSpeech);
      applyPreferences();
    });

    window.addEventListener("hashchange", () => {
      parseHash();
      renderAll();
    });
  }

  // 啟動應用
  parseHash();
  applyPreferences();
  bindGlobalEvents();
  syncHash();
  renderAll();
})();
