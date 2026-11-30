/**
 * Web Speech API 日語語音朗讀模組
 */
window.MinnaSpeech = (() => {
  let cachedVoice = null;
  let activeBtn = null;

  function pickJapaneseVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // 優先選擇標準 ja-JP 語音
    const exact = voices.find((v) => v.lang === "ja-JP" || v.lang === "ja_JP");
    if (exact) return exact;
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ja")) || null;
  }

  if ("speechSynthesis" in window) {
    cachedVoice = pickJapaneseVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      cachedVoice = pickJapaneseVoice();
    };
  }

  function clearActiveButton() {
    if (activeBtn) {
      activeBtn.classList.remove("is-speaking");
      activeBtn = null;
    }
  }

  function speak(text, triggerButton = null, options = {}) {
    if (!text) return;
    if (!("speechSynthesis" in window)) {
      alert("您的瀏覽器目前不支援 Web Speech API 日語朗讀功能。");
      return;
    }

    window.speechSynthesis.cancel();
    clearActiveButton();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = options.slow ? 0.68 : 0.96;
    utterance.pitch = 1.0;

    if (!cachedVoice) {
      cachedVoice = pickJapaneseVoice();
    }
    if (cachedVoice) {
      utterance.voice = cachedVoice;
    }

    if (triggerButton) {
      activeBtn = triggerButton;
      activeBtn.classList.add("is-speaking");
    }

    utterance.onend = clearActiveButton;
    utterance.onerror = clearActiveButton;

    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    clearActiveButton();
  }

  return { speak, stop };
})();
