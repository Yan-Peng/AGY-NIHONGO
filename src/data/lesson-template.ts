import type { LessonContent } from "../types/lesson";

/**
 * 課程擴充範本：
 * 1. 複製本檔為 lesson-04.ts（依課次命名）並取消註解、修改編號與內容
 * 2. 在 src/data/index.ts 匯入並註冊至 LESSONS 物件即可啟用該課所有互動功能
 */

/*
export const lesson04: LessonContent = {
  id: 4,
  vocab: [
    {
      id: "l4-v1",
      ruby: "<ruby>起<rt>お</rt></ruby>きます",
      kana: "おきます",
      romaji: "okimasu",
      pos: "動詞",
      meaning: "起床",
      note: "第 II 類動詞",
      example: "<ruby>毎朝<rt>まいあさ</rt></ruby> 7<ruby>時<rt>じ</rt></ruby>に <ruby>起<rt>お</rt></ruby>きます。",
    },
  ],
  grammar: [
    {
      id: "l4-g1",
      title: "文法標題",
      subtitle: "一句話重點摘要",
      formula: "句型公式",
      explanation: "詳細文法解說。",
      tip: "學習小提醒或常見錯誤比較。",
      examples: [
        {
          ruby: "<ruby>今<rt>いま</rt></ruby> 4<ruby>時<rt>じ</rt></ruby>5<ruby>分<rt>ふん</rt></ruby>です。",
          kana: "いま よじ ごふんです。",
          romaji: "Ima yo-ji go-fun desu.",
          zh: "現在是四點零五分。",
        },
      ],
    },
  ],
  quiz: [
    {
      id: "l4-q1",
      category: "助詞練習",
      prompt: "題目文字",
      subprompt: "補充提示",
      audio: "念給 Web Speech API 的純假名或日語文字",
      options: ["選項A", "選項B", "選項C", "選項D"],
      answer: 0,
      explanation: "答題後的詳解說明。",
    },
  ],
};
*/
export type LessonTemplateExample = LessonContent;
