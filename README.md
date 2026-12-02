# 大家說日語｜《大家的日本語》初級 I 互動學習網頁

使用 **React + TypeScript + Vite + StyleX** 打造的日語學習網頁專案，完整收錄《大家的日本語 初級 I》（**第 1 課～第 25 課**）全部單字、文法重點、例句發音與隨堂測驗，支援桌面、平板與手機響應式操作，並具備嚴格 TypeScript 型別定義與自動化測試配置。

## 核心功能

- **初級 I（第 1–25 課）完整課程**：全 25 課皆已建置完畢，支援依課次、主題或文法句型即時搜尋，並自動記錄本機學習進度。
- **StyleX 原子化樣式模組**：使用 `@stylexjs/stylex`（`defineVars`、`defineConsts`、`create`、`props`）與 `@stylexjs/unplugin` 在建置期抽離零執行期開銷的原子 CSS，設計變數與響應式斷點皆具 TypeScript 型別安全。
- **單字表與 3D 翻面字卡**：
  - 支援詞性篩選與「未熟記」專攻模式。
  - 內建鍵盤快捷鍵（`Space` 翻面、`←` / `→` 換卡、`R` 朗讀發音）、手機左右滑動切卡與隨機洗牌。
  - 可標記已熟記單字，透過 `useStudyStore` 自動保存於瀏覽器 `LocalStorage`。
- **日語語音朗讀與輔助標註**：
  - 整合瀏覽器 Web Speech API（`ja-JP`），支援一般語速與慢速朗讀切換。
  - 頂部工具列可即時切換顯示／隱藏 **振假名（Furigana）** 與 **羅馬拼音（Romaji）**。
- **文法重點與例句解析**：
  - 條列式句型公式、使用提醒與假名標註例句。
  - 支援「遮蔽中文譯文」模式（桌面懸停／手機點擊個別展開），方便進行閱讀理解自我測驗。
- **隨堂互動測驗**：
  - 涵蓋單字、助詞、發音音變、敬語與會話應對。
  - 提供即時詳解、答錯題目總覽、只重練錯題，以及各課最高分保存。

## 專案目錄結構

```text
AGY-NIHONGO/
├── index.html                   # Vite 入口 HTML（含安全區域與 favicon）
├── package.json                 # React + TypeScript + Vite + StyleX 設定與腳本
├── eslint.config.js             # ESLint 9 Flat Config（TypeScript + React Hooks + simple-import-sort + Prettier）
├── .prettierrc                  # Prettier 程式碼格式化規則
├── .prettierignore              # Prettier 忽略目錄清單
├── jest.config.cjs              # Jest + React Testing Library 單元測試設定（含 @/ 路徑別名映射）
├── playwright.config.ts         # Playwright E2E 端對端測試設定
├── tsconfig.json                # TypeScript 專案參考設定
├── tsconfig.app.json            # 應用程式嚴格型別編譯設定（含 @/* → src/* 路徑別名）
├── tsconfig.node.json           # Vite / Playwright 設定檔編譯設定
├── tsconfig.test.json           # Jest（ts-jest）專用 TypeScript 編譯設定
├── vite.config.ts               # Vite + @stylexjs/unplugin 建置設定（含 @/ 路徑別名）
├── Dockerfile                   # 多階段 CI/CD 建置檔（deps / test / builder / Nginx runtime）
├── .dockerignore                # Docker 建置上下文忽略清單
├── nginx.conf                   # 非 root Nginx 靜態 SPA 託管與健康檢查設定
├── e2e/
│   └── study-flow.spec.ts       # Playwright 桌面／手機／平板端對端測試
└── src/
    ├── main.tsx                 # React 入口點
    ├── App.tsx                  # 主頁面框架、Hash 路由與全域偏好同步
    ├── vite-env.d.ts            # Vite 環境型別宣告
    ├── test/
    │   ├── setupTests.ts        # Jest 初始化（jest-dom 與 Web Speech Mock）
    │   ├── styleMock.cjs        # CSS 匯入 Mock
    │   └── stylexMock.cjs       # StyleX Jest 執行期 Mock
    ├── types/
    │   └── lesson.ts            # 課程、單字、文法、測驗與進度 TypeScript 型別
    ├── styles/
    │   ├── global.css           # @layer reset 全域重設與 Ruby／振假名開關
    │   ├── tokens.stylex.ts     # StyleX 設計變數（defineVars）與斷點常數（defineConsts）
    │   ├── shared.ts            # StyleX 共用元件樣式（按鈕、篩選器、進度條）
    │   ├── layout.ts            # StyleX 版面骨架（Header、Sidebar 抽屜、Hero、分頁）
    │   └── cx.ts                # stylex.props 與語意 className 合併工具
    ├── utils/
    │   ├── speech.ts            # Web Speech API 日語發音封裝（含 speech.test.ts）
    │   └── storage.ts           # LocalStorage 進度與設定讀寫（含 storage.test.ts）
    ├── hooks/
    │   └── useStudyStore.ts     # 學習進度與偏好設定 React Hook
    ├── components/
    │   ├── Icons.tsx            # 圖示、RubyText 與 AudioButton 元件
    │   ├── Header.tsx           # 頂部導覽列與全域偏好切換
    │   ├── Sidebar.tsx          # 25 課課程目錄與搜尋側邊欄
    │   ├── LessonHero.tsx       # 課程標題與即時進度統計列
    │   ├── VocabView.tsx        # 單字表與 3D 翻面字卡（含 VocabView.test.tsx）
    │   ├── GrammarView.tsx      # 文法重點與例句解析檢視
    │   ├── QuizView.tsx         # 隨堂互動測驗引擎（含 QuizView.test.tsx）
    │   └── UpcomingLesson.tsx   # 後續初級 II 擴充課次大綱範本元件
    └── data/
        ├── index.ts             # 課程總覽與全部 25 課資料註冊入口（含 lessons.test.ts）
        ├── syllabus.ts          # 第 1–25 課課程大綱索引
        ├── lesson-01.ts ~ 25.ts # 初級 I 第 1–25 課完整學習資料
        └── lesson-template.ts   # 新課程 TypeScript 擴充範本
```

## 本機開發與測試

```bash
# 1. 安裝相依套件
npm install

# 2. 啟動 Vite 開發伺服器
npm run dev

# 3. 執行 ESLint 程式碼品質與 Prettier 格式檢查（自動修復可用 npm run lint:fix）
npm run lint

# 4. 單獨執行 Prettier 排版（僅檢查可用 npm run format:check）
npm run format

# 5. 執行 TypeScript 型別檢查
npm run typecheck

# 6. 執行 Jest 單元測試（監聽模式：npm run test:watch；覆蓋率：npm run test:coverage）
npm test

# 7. 首次執行 Playwright E2E 測試前，先安裝瀏覽器執行檔
npx playwright install chromium

# 8. 執行 Playwright 端對端測試（互動 UI 模式：npm run test:e2e:ui）
npm run test:e2e

# 9. 建置正式版（輸出至 dist/）
npm run build
```

## Docker 與 CI/CD 建置

專案提供多階段 [Dockerfile](Dockerfile)（搭配 [nginx.conf](nginx.conf) 與 [.dockerignore](.dockerignore)），可直接整合至各類 CI/CD 流水線或容器部署平台（如 Cloud Run、Kubernetes）：

```bash
# 1. CI 品質檢查階段（於容器內執行 ESLint、TypeScript 型別檢查與 Jest 單元測試）
docker build --target test .

# 2. 建置正式版映像檔（預設 VITE_BASE_PATH=/，非 root Nginx 監聽 8080 埠）
docker build -t agy-nihongo:latest .

# 若需部署於子路徑（例如 /AGY-NIHONGO/），可透過 build-arg 覆寫：
docker build --build-arg VITE_BASE_PATH=/AGY-NIHONGO/ -t agy-nihongo:latest .

# 3. 啟動容器並存取 http://localhost:8080（健康檢查端點：/healthz）
docker run --rm -p 8080:8080 agy-nihongo:latest
```

## GitHub Pages 自動部署

- 線上預覽網址：https://yan-peng.github.io/AGY-NIHONGO/
- 每次推送或合併 PR 至 `main` 分支時，[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) 會自動執行：
  1. `npm run lint`（ESLint 檢查）
  2. `npm test -- --ci`（Jest 單元測試）
  3. `npm run build`（TypeScript 型別檢查與 Vite 打包，並設定 `VITE_BASE_PATH=/AGY-NIHONGO/`）
  4. 透過 `actions/deploy-pages` 將 `dist/` 部署至 GitHub Pages（亦可於 GitHub Actions 頁面手動觸發 `workflow_dispatch`）。

## 如何新增第 4–25 課內容

1. 複製 `src/data/lesson-template.ts` 為 `src/data/lesson-04.ts`（依課次命名）。
2. 匯出符合 `LessonContent` 型別的 `lesson04` 物件（含 `vocab`、`grammar`、`quiz`）。
3. 在 `src/data/index.ts` 中匯入並註冊至 `LESSONS`（統一使用 `@/` → `src/` 路徑別名，可執行 `npm run lint:fix` 自動依 `simple-import-sort` 排序）：
   ```ts
   import { lesson04 } from "@/data/lesson-04";

   export const LESSONS: Record<number, LessonContent> = {
     1: lesson01,
     2: lesson02,
     3: lesson03,
     4: lesson04,
   };
   ```
4. 執行 `npm run typecheck` 或直接開啟開發伺服器，側邊欄即會自動啟用該課所有互動功能。
