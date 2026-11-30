# 大家說日語｜《大家的日本語》初級 I 互動學習網頁

一個以純 **HTML / CSS / JavaScript** 打造的日語學習網頁專案，對應《大家的日本語 初級 I》（第 1–25 課）課程架構，首版已完整收錄 **第 1 課～第 3 課** 的單字、文法與隨堂測驗，並設計了模組化資料結構方便後續逐課擴充。

## 核心功能

- **初級 I（第 1–25 課）完整課程目錄**：支援依課次、主題或文法句型即時搜尋，並自動記錄本機學習進度。
- **單字表與 3D 翻面字卡**：
  - 支援詞性篩選與「未熟記」專攻模式。
  - 內建鍵盤快捷鍵（`Space` 翻面、`←` / `→` 換卡、`R` 朗讀發音）與隨機洗牌。
  - 可標記已熟記單字，自動保存於瀏覽器 `LocalStorage`。
- **日語語音朗讀與輔助標註**：
  - 整合瀏覽器 Web Speech API（`ja-JP`），支援一般語速與慢速朗讀切換。
  - 頂部工具列可即時切換顯示／隱藏 **振假名（Furigana）** 與 **羅馬拼音（Romaji）**。
- **文法重點與例句解析**：
  - 條列式句型公式、使用提醒與假名標註例句。
  - 支援「遮蔽中文譯文」模式，方便進行閱讀理解自我測驗。
- **隨堂互動測驗**：
  - 涵蓋單字、助詞、發音音變、敬語與會話應對。
  - 提供即時詳解、答錯題目總覽、只重練錯題，以及各課最高分保存。

## 專案目錄結構

```text
minna-nihongo/
├── index.html                 # 主頁入口
├── package.json               # 內建簡易本地啟動腳本
├── css/
│   ├── tokens.css             # 色彩、字體、間距與陰影設計變數
│   ├── base.css               # 版面骨架、Header、響應式側邊欄與 Ruby 樣式
│   └── components.css         # 單字表、3D 字卡、文法卡片、測驗 UI
└── js/
    ├── app.js                 # 主控制流程、Hash 路由與全域偏好設定
    ├── speech.js              # Web Speech API 日語發音封裝
    ├── storage.js             # LocalStorage 進度與設定儲存
    ├── views/
    │   ├── vocabView.js       # 單字表與 3D 翻面字卡檢視
    │   ├── grammarView.js     # 文法重點與例句解析檢視
    │   └── quizView.js        # 隨堂互動測驗引擎
    └── data/
        ├── syllabus.js        # 第 1–25 課課程大綱索引
        ├── lesson-01.js       # 第 1 課完整資料
        ├── lesson-02.js       # 第 2 課完整資料
        ├── lesson-03.js       # 第 3 課完整資料
        └── lesson-template.js # 新課程擴充範本
```

## 本機啟動方式

```bash
npm run dev
```

或在專案目錄中執行任何靜態伺服器（如 `python3 -m http.server 8080`），亦支援直接以瀏覽器開啟 `index.html`。

## 如何新增第 4–25 課內容

1. 複製 `js/data/lesson-template.js` 為 `js/data/lesson-04.js`（依課次命名）。
2. 將 `window.MINNA_DATA.lessons[4]` 填入該課的 `vocab`、`grammar` 與 `quiz` 陣列。
3. 在 `index.html` 的資料腳本區段加入：
   ```html
   <script src="js/data/lesson-04.js"></script>
   ```
4. 重新整理網頁，側邊欄即會自動將該課標記為「可學習」並啟用所有互動功能。
