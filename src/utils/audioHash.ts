/**
 * 日語朗讀文字正規化與穩定雜湊工具
 * 用於將教材文字同步對應到預先生成的靜態音檔（public/audio/<hash>.mp3），
 * 不依賴非同步 SubtleCrypto，確保 iOS Safari 點擊事件內可同步啟動音訊播放。
 */

export function stripRubyMarkup(html: string): string {
  return html.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]*>/g, "");
}

export function normalizeSpeechText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

function encodeUtf8Bytes(input: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i += 1) {
    let codePoint = input.charCodeAt(i);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < input.length) {
      const next = input.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        codePoint = ((codePoint - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
        i += 1;
      }
    }
    if (codePoint <= 0x7f) {
      bytes.push(codePoint);
    } else if (codePoint <= 0x7ff) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint <= 0xffff) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    }
  }
  return bytes;
}

/**
 * 產生 16 碼小寫十六進位雜湊（雙 32-bit FNV-1a）
 */
export function hashSpeechText(text: string): string {
  const normalized = normalizeSpeechText(text);
  const bytes = encodeUtf8Bytes(normalized);

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (const byte of bytes) {
    h1 ^= byte;
    h1 = Math.imul(h1, 0x01000193) >>> 0;

    h2 ^= byte;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }

  return `${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}
