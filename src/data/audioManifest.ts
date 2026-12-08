/**
 * 預先生成的靜態日語語音清單（由 scripts/generate-audio.py 自動維護）
 * Key 為 hashSpeechText(text)，Value 為 public/audio/ 底下的相對檔名。
 * 當清單為空或找不到對應音檔時，speech.ts 會自動退回 Web Speech API。
 */
export const AUDIO_MANIFEST: Readonly<Record<string, string>> = {};
