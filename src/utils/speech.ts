/**
 * Web Speech API 日語語音朗讀工具
 * 針對 iOS / iPadOS Safari WebKit 的 AVSpeechSynthesizer 特性做相容處理：
 * 1. 閒置時避免呼叫 speechSynthesis.cancel()，防止語音佇列進入靜默卡死狀態
 * 2. 中斷播放中語音後延遲一個短 tick 再呼叫 speak()，避免同 tick 的 cancel() 吞掉新語音
 * 3. 以模組層級強參考保留 utterance，避免 WebKit 提前垃圾回收導致無聲或遺失 onend
 * 4. 優先挑選本機（localService）日語系統語音（如 Kyoko），並於暫停時主動 resume()
 */

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

const PREFERRED_JA_VOICE_NAMES = [
  "kyoko",
  "o-ren",
  "hattori",
  "otoya",
  "google 日本語",
  "microsoft",
];

let cachedVoice: SpeechSynthesisVoice | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeOnEnd: (() => void) | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  // iPadOS 13+ Safari 預設回報 MacIntel，搭配多點觸控判斷
  return (
    navigator.platform === "MacIntel" &&
    typeof navigator.maxTouchPoints === "number" &&
    navigator.maxTouchPoints > 1
  );
}

function isJapaneseLang(lang: string | undefined): boolean {
  if (!lang) return false;
  const normalized = lang.toLowerCase().replace("_", "-");
  return normalized === "ja-jp" || normalized.startsWith("ja");
}

function isExactJaJp(lang: string | undefined): boolean {
  if (!lang) return false;
  return lang.toLowerCase().replace("_", "-") === "ja-jp";
}

function scoreJapaneseVoice(voice: SpeechSynthesisVoice): number {
  let score = 0;
  if (isExactJaJp(voice.lang)) score += 40;
  if (voice.localService) score += 30;
  if (voice.default) score += 10;
  const lowerName = (voice.name || "").toLowerCase();
  const preferredIdx = PREFERRED_JA_VOICE_NAMES.findIndex((name) =>
    lowerName.includes(name),
  );
  if (preferredIdx !== -1) {
    score += 20 - preferredIdx;
  }
  return score;
}

export function pickJapaneseVoice(
  voices: SpeechSynthesisVoice[],
  options: { preferLocalOnly?: boolean } = {},
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const jaVoices = voices.filter((v) => isJapaneseLang(v.lang));
  if (jaVoices.length === 0) return null;

  const candidates = options.preferLocalOnly
    ? jaVoices.filter((v) => v.localService !== false)
    : jaVoices;
  if (candidates.length === 0) return null;

  return candidates.reduce((best, current) =>
    scoreJapaneseVoice(current) > scoreJapaneseVoice(best) ? current : best,
  );
}

function refreshCachedVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  cachedVoice = pickJapaneseVoice(voices, { preferLocalOnly: isIOSDevice() });
  return cachedVoice;
}

function clearPendingSpeak(): void {
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
}

function finishActiveUtterance(): void {
  const onEnd = activeOnEnd;
  activeOnEnd = null;
  activeUtterance = null;
  onEnd?.();
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshCachedVoice();
  const handleVoicesChanged = () => {
    refreshCachedVoice();
  };
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      handleVoicesChanged,
    );
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
}

export function stripRubyMarkup(html: string): string {
  return html.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]*>/g, "");
}

export function speakJapanese(text: string, options: SpeakOptions = {}): void {
  if (!text) return;

  if (typeof window === "undefined") {
    return;
  }

  if (
    !("speechSynthesis" in window) ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    alert("您的瀏覽器目前不支援 Web Speech API 日語朗讀功能。");
    return;
  }

  clearPendingSpeak();
  finishActiveUtterance();

  const synth = window.speechSynthesis;
  const ios = isIOSDevice();
  const isBusy = Boolean(synth.speaking || synth.pending);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = options.slow ? 0.68 : 0.96;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // 每次發音皆嘗試重新取得最新可用語音，以因應 Safari 首次互動後才載入語音清單
  const voice = refreshCachedVoice() ?? cachedVoice;
  if (voice && (!ios || voice.localService !== false)) {
    utterance.voice = voice;
  }

  let ended = false;
  const handleFinish = () => {
    if (ended) return;
    ended = true;
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
    if (activeOnEnd === handleFinish) {
      activeOnEnd = null;
    }
    options.onEnd?.();
  };

  activeUtterance = utterance;
  activeOnEnd = handleFinish;

  utterance.onstart = () => {
    options.onStart?.();
  };
  utterance.onend = handleFinish;
  utterance.onerror = handleFinish;

  const startSpeak = () => {
    pendingSpeakTimer = null;
    if (synth.paused && typeof synth.resume === "function") {
      synth.resume();
    }
    synth.speak(utterance);
  };

  options.onStart?.();

  if (ios) {
    if (isBusy) {
      synth.cancel();
      pendingSpeakTimer = setTimeout(startSpeak, 60);
    } else {
      startSpeak();
    }
  } else {
    synth.cancel();
    startSpeak();
  }
}

export function stopSpeaking(): void {
  clearPendingSpeak();
  finishActiveUtterance();
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  const synth = window.speechSynthesis;
  if (isIOSDevice() && !synth.speaking && !synth.pending) {
    return;
  }
  synth.cancel();
}
