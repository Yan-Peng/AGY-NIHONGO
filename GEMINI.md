# GEMINI.md — AGY-NIHONGO Project Guide

This document provides context, architecture notes, and coding conventions for AI agents and contributors working on **AGY-NIHONGO** (「大家說日語｜《大家的日本語》初級 I（第 1–25 課）互動學習網頁」).

## 1. Project Overview

- **Repository**: `Yan-Peng/AGY-NIHONGO`
- **Live Site**: `https://yan-peng.github.io/AGY-NIHONGO/`
- **Purpose**: A static, mobile-friendly interactive Japanese learning web app covering _Minna no Nihongo I_ (Lessons 1–25) with vocabulary lists, 3D flashcards, grammar explanations, interactive quizzes, mastery tracking, and Japanese speech playback.

## 2. Tech Stack

- **Core**: React 19 (`^19.3.1`), TypeScript (`^5.6.3`, strict mode), Vite 6 (`^6.0.5`)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit`) + `react-redux` with listener middleware for `LocalStorage` persistence
- **Styling**: StyleX (`@stylexjs/stylex` + `@stylexjs/unplugin`) with `@layer reset` (`src/styles/global.css`) and design tokens (`src/styles/tokens.stylex.ts`)
- **Linting & Formatting**: ESLint 9 Flat Config (`eslint.config.js`), `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-simple-import-sort`, Prettier (`eslint-plugin-prettier` + `eslint-config-prettier`)
- **Testing**:
  - Unit / Component: Jest (`^29.7.0`), `ts-jest`, `jest-environment-jsdom`, `@testing-library/react` (`^16.3.3`), `@testing-library/user-event`
  - E2E: Playwright (`^1.49.1`) covering desktop, tablet, and mobile viewports
- **Audio Generation**: Python `edge-tts` (`scripts/generate-audio.py`) + Node text extractor (`scripts/extract-speech-texts.mjs`)
- **Deployment**: GitHub Actions → GitHub Pages (`.github/workflows/deploy-pages.yml`), plus multi-stage `Dockerfile` + unprivileged Nginx (`nginx.conf`)

## 3. Repository Structure

```text
.
├── .github/workflows/deploy-pages.yml  # CI/CD: lint, Jest, cached edge-tts audio, build, deploy
├── e2e/                                # Playwright E2E tests (study-flow.spec.ts)
├── public/                             # Static assets (generated MP3s live in public/audio/, gitignored)
├── scripts/
│   ├── extract-speech-texts.mjs        # Extracts unique Japanese phrases & hashes from lessons 1–25
│   └── generate-audio.py               # Generates MP3s via edge-tts and updates audioManifest.ts
├── src/
│   ├── components/                     # Header, Sidebar, VocabView, GrammarView, QuizView, Icons
│   ├── data/                           # lesson-01.ts..lesson-25.ts, syllabus.ts, audioManifest.ts
│   ├── store/                          # Redux Toolkit store, studySlice, navigationSlice, typed hooks
│   ├── styles/                         # global.css, tokens.stylex.ts, layout.ts, shared.ts, cx.ts
│   ├── test/                           # setupTests.ts, styleMock.cjs, stylexMock.cjs
│   ├── types/                          # lesson.ts
│   └── utils/                          # speech.ts, audioHash.ts, storage.ts
├── Dockerfile                          # 4-stage build: deps -> test -> builder -> runtime (Nginx :8080)
├── eslint.config.js                    # ESLint 9 + simple-import-sort + Prettier
├── jest.config.cjs                     # Jest + ts-jest + @/ alias + StyleX/CSS mocks
├── playwright.config.ts                # Playwright config
├── tsconfig.{json,app,node,test}.json  # TypeScript project references
└── vite.config.ts                      # StyleX unplugin (before react()), @/ alias, VITE_BASE_PATH
```

## 4. Common Commands

```bash
npm run dev              # Start Vite dev server
npm run lint             # Run ESLint (includes simple-import-sort & Prettier checks)
npm run lint:fix         # Auto-fix ESLint issues
npm run format           # Format files with Prettier
npm run format:check     # Check Prettier formatting
npm run typecheck        # Type-check tsconfig.app.json and tsconfig.node.json
npm test                 # Run Jest unit/component tests
npm run test:e2e         # Run Playwright E2E tests
npm run audio:extract    # Extract unique Japanese speech texts & hashes (Node 22)
npm run audio:generate   # Generate static MP3s via Python edge-tts
npm run build            # Run typecheck + Vite production build (outputs ./dist)
```

## 5. Coding Conventions & Architecture Guidelines

### Imports & Formatting

- Always use the `@/` path alias (`@/components/...`, `@/utils/...`, `@/data/...`, `@/styles/...`, `@/types/...`) instead of deep relative paths inside `src/`.
- Keep all imports and exports sorted according to `eslint-plugin-simple-import-sort` (errors in CI).
- All JS/TS/JSON/YAML/MD files should adhere to `.prettierrc`.

### Styling (StyleX)

- Keep `stylex.vite()` **before** `react()` in `vite.config.ts` to preserve Fast Refresh.
- Define shared design tokens in `src/styles/tokens.stylex.ts` and layout/shared styles in `src/styles/layout.ts` and `src/styles/shared.ts`.
- Use `withClass` (`src/styles/cx.ts`) when combining StyleX props with semantic hook classes (e.g., `"jp"`, `"romaji-text"`, `"audio-btn"`).
- Ensure responsive grids on mobile/tablet use `minmax(0, 1fr)` and `minWidth: 0` where needed to prevent horizontal overflow.

### Speech & Audio Playback

- `src/utils/speech.ts` uses a **dual-engine** strategy:
  1. **Primary**: Pre-generated static MP3 lookup via synchronous `hashSpeechText()` (`src/utils/audioHash.ts`) and `AUDIO_MANIFEST` (`src/data/audioManifest.ts`), played through a reused `HTMLAudioElement` synchronously inside click handlers so iOS Safari never blocks playback.
  2. **Fallback**: Web Speech API (`window.speechSynthesis`) with iOS/iPadOS WebKit workarounds (skip idle `cancel()`, defer `speak()` 60ms after active `cancel()`, retain active utterance reference, prefer local Japanese voices like `Kyoko`).
- Do **not** use `import.meta.env` in `src/` modules executed under Jest, because `tsconfig.test.json` compiles with `"module": "CommonJS"`. Resolve static asset paths relative to the document (e.g., `./audio/...`) since the app uses hash routing (`#lesson-N/vocab|grammar|quiz`).

### Testing

- Update or add Jest tests (`*.test.ts` / `*.test.tsx`) when changing utilities, hooks, or components.
- Update or add Playwright E2E checks (`e2e/study-flow.spec.ts`) for responsive layout or interaction bug fixes.

## 6. Git & Deployment Workflow

- **Active Development Branch**: Make all changes on branch `agy/dev`.
- **Commit & Push**: Commit with clear conventional messages and push to `origin/agy/dev`.
- **Pull Requests**: Do **not** automatically create PRs; the repository maintainer handles PR creation and merging into `main`.
- **CI/CD**: Pushing or merging to `main` triggers `.github/workflows/deploy-pages.yml`, which runs ESLint, Jest, cached `edge-tts` MP3 generation (`continue-on-error: true`), Vite build (`VITE_BASE_PATH=/AGY-NIHONGO/`), and deploys `./dist` to GitHub Pages.
