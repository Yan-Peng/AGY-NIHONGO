import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  hashSpeechText,
  normalizeSpeechText,
  stripRubyMarkup,
} from "../src/utils/audioHash.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const dataDir = path.join(projectRoot, "src", "data");

function parseLessonFilter(argv) {
  const idx = argv.indexOf("--lessons");
  if (idx === -1 || !argv[idx + 1]) return null;
  const ids = new Set(
    argv[idx + 1]
      .split(",")
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n)),
  );
  return ids.size > 0 ? ids : null;
}

async function main() {
  const lessonFilter = parseLessonFilter(process.argv.slice(2));
  const files = (await readdir(dataDir))
    .filter((name) => /^lesson-\d+\.ts$/.test(name))
    .sort();

  const entries = new Map();

  const registerText = (rawText) => {
    if (typeof rawText !== "string") return;
    const normalized = normalizeSpeechText(rawText);
    if (!normalized) return;
    const hash = hashSpeechText(normalized);
    if (!entries.has(hash)) {
      entries.set(hash, {
        hash,
        text: normalized,
        fileName: `${hash}.mp3`,
      });
    }
  };

  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(dataDir, file)).href);
    const lesson = Object.values(mod).find(
      (v) => v && typeof v === "object" && "id" in v && "vocab" in v,
    );
    if (!lesson) continue;
    if (lessonFilter && !lessonFilter.has(lesson.id)) continue;

    for (const item of lesson.vocab ?? []) {
      registerText(item.kana);
      if (item.example) {
        registerText(stripRubyMarkup(item.example));
      }
    }

    for (const grammar of lesson.grammar ?? []) {
      for (const ex of grammar.examples ?? []) {
        registerText(ex.kana);
      }
    }

    for (const q of lesson.quiz ?? []) {
      if (q.audio) {
        registerText(q.audio);
      }
    }
  }

  const sorted = Array.from(entries.values()).sort((a, b) =>
    a.hash.localeCompare(b.hash),
  );
  process.stdout.write(`${JSON.stringify(sorted, null, 2)}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
