/**
 * Web Speech API 日語語音朗讀工具
 */

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const exact = voices.find((v) => v.lang === "ja-JP" || v.lang === "ja_JP");
  if (exact) return exact;
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ja")) ?? null
  );
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  cachedVoice = pickJapaneseVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickJapaneseVoice();
  };
}

export function stripRubyMarkup(html: string): string {
  return html.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]*>/g, "");
}

export function speakJapanese(text: string, options: SpeakOptions = {}): void {
  if (!text) return;

  if (typeof window === "undefined") {
    return;
  }

  if (!("speechSynthesis" in window)) {
    alert("您的瀏覽器目前不支援 Web Speech API 日語朗讀功能。");
    return;
  }

  window.speechSynthesis.cancel();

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

  utterance.onstart = () => {
    options.onStart?.();
  };
  utterance.onend = () => {
    options.onEnd?.();
  };
  utterance.onerror = () => {
    options.onEnd?.();
  };

  options.onStart?.();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
