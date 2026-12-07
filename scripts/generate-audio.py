#!/usr/bin/env python3
"""預先生成《大家的日本語》靜態日語 MP3 音檔與 audioManifest.ts。

使用方式：
  pip install edge-tts
  python3 scripts/generate-audio.py
  python3 scripts/generate-audio.py --lessons 1,2,3 --voice ja-JP-NanamiNeural
"""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
EXTRACT_SCRIPT = PROJECT_ROOT / "scripts" / "extract-speech-texts.mjs"
DEFAULT_OUT_DIR = PROJECT_ROOT / "public" / "audio"
MANIFEST_FILE = PROJECT_ROOT / "src" / "data" / "audioManifest.ts"


def extract_speech_entries(lessons: str | None) -> list[dict[str, str]]:
    cmd = ["node", "--experimental-strip-types", str(EXTRACT_SCRIPT)]
    if lessons:
        cmd.extend(["--lessons", lessons])

    result = subprocess.run(
        cmd,
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


async def synthesize_one(
    edge_tts_mod,
    sem: asyncio.Semaphore,
    entry: dict[str, str],
    out_dir: Path,
    voice: str,
    retries: int,
) -> tuple[str, str, bool]:
    target = out_dir / entry["fileName"]
    if target.exists() and target.stat().st_size > 0:
        return (entry["hash"], entry["fileName"], True)

    async with sem:
        for attempt in range(1, retries + 1):
            tmp_path = target.with_suffix(".mp3.tmp")
            try:
                communicate = edge_tts_mod.Communicate(entry["text"], voice=voice)
                await communicate.save(str(tmp_path))
                if tmp_path.exists() and tmp_path.stat().st_size > 0:
                    tmp_path.replace(target)
                    return (entry["hash"], entry["fileName"], True)
            except Exception as exc:  # noqa: BLE001
                if tmp_path.exists():
                    tmp_path.unlink(missing_ok=True)
                if attempt == retries:
                    print(
                        f"[warn] 無法生成 {entry['fileName']} ({entry['text']}): {exc}",
                        file=sys.stderr,
                    )
                    return (entry["hash"], entry["fileName"], False)
                await asyncio.sleep(0.8 * attempt)

    return (entry["hash"], entry["fileName"], False)


def write_manifest(manifest_entries: dict[str, str]) -> None:
    header = (
        "/**\n"
        " * 預先生成的靜態日語語音清單（由 scripts/generate-audio.py 自動維護）\n"
        " * Key 為 hashSpeechText(text)，Value 為 public/audio/ 底下的相對檔名。\n"
        " * 當清單為空或找不到對應音檔時，speech.ts 會自動退回 Web Speech API。\n"
        " */\n"
    )
    if not manifest_entries:
        body = "export const AUDIO_MANIFEST: Readonly<Record<string, string>> = {};\n"
    else:
        lines = [
            f'  "{key}": "{manifest_entries[key]}",'
            for key in sorted(manifest_entries.keys())
        ]
        body = (
            "export const AUDIO_MANIFEST: Readonly<Record<string, string>> = {\n"
            + "\n".join(lines)
            + "\n};\n"
        )
    MANIFEST_FILE.write_text(header + body, encoding="utf-8")


async def run(args: argparse.Namespace) -> int:
    try:
        import edge_tts  # type: ignore[import-not-found]
    except ImportError:
        print(
            "找不到 edge-tts 套件，請先執行：pip install edge-tts",
            file=sys.stderr,
        )
        return 1

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    entries = extract_speech_entries(args.lessons)
    print(f"共擷取 {len(entries)} 筆不重複日語朗讀文字，開始檢查／生成音檔...")

    sem = asyncio.Semaphore(max(1, args.concurrency))
    tasks = [
        synthesize_one(edge_tts, sem, entry, out_dir, args.voice, args.retries)
        for entry in entries
    ]
    results = await asyncio.gather(*tasks)

    ok_count = sum(1 for _, _, ok in results if ok)
    fail_count = len(results) - ok_count

    # 依實際存在且非空的音檔建立清單，避免前端請求不存在的檔案
    all_entries = extract_speech_entries(None)
    manifest: dict[str, str] = {}
    for entry in all_entries:
        file_path = out_dir / entry["fileName"]
        if file_path.exists() and file_path.stat().st_size > 0:
            manifest[entry["hash"]] = entry["fileName"]

    write_manifest(manifest)
    print(
        f"完成：成功 {ok_count} 筆、失敗 {fail_count} 筆；"
        f"manifest 共收錄 {len(manifest)} 筆音檔 -> {MANIFEST_FILE.relative_to(PROJECT_ROOT)}"
    )
    return 0 if ok_count > 0 or len(entries) == 0 else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="生成 AGY-NIHONGO 靜態日語 MP3 音檔")
    parser.add_argument(
        "--voice",
        default="ja-JP-NanamiNeural",
        help="edge-tts 日語聲線（預設：ja-JP-NanamiNeural，另可選 ja-JP-KeitaNeural）",
    )
    parser.add_argument(
        "--concurrency",
        type=int,
        default=6,
        help="同時合成併發數（預設：6）",
    )
    parser.add_argument(
        "--retries",
        type=int,
        default=3,
        help="單筆失敗重試次數（預設：3）",
    )
    parser.add_argument(
        "--lessons",
        default=None,
        help="僅生成指定課次（逗號分隔，例如 1,2,3）；未指定則生成全部 25 課",
    )
    parser.add_argument(
        "--out-dir",
        default=str(DEFAULT_OUT_DIR),
        help="MP3 輸出目錄（預設：public/audio）",
    )
    args = parser.parse_args()
    return asyncio.run(run(args))


if __name__ == "__main__":
    raise SystemExit(main())
