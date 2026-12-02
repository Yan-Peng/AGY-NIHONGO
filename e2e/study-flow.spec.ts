import { expect, test } from "@playwright/test";

test.describe("大家說日語學習網頁核心流程", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test("載入第 1 課並顯示 25 課全部已建置與單字列表", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "初次見面與自我介紹" }),
    ).toBeVisible();
    await expect(page.locator("#ready-lesson-count")).toHaveText(
      "25 / 25 課已建置",
    );
    await expect(page.locator(".lesson-nav-item")).toHaveCount(25);
    await expect(page.locator(".vocab-row")).toHaveCount(20);
  });

  test("切換全域振假名／羅馬拼音偏好並保存於 LocalStorage", async ({
    page,
  }) => {
    const furiganaBtn = page.locator("#toggle-furigana-btn");
    const romajiBtn = page.locator("#toggle-romaji-btn");

    await furiganaBtn.click();
    await expect(page.locator("body")).toHaveClass(/hide-furigana/);
    await expect(furiganaBtn).toHaveAttribute("aria-pressed", "false");

    await romajiBtn.click();
    await expect(page.locator("body")).toHaveClass(/hide-romaji/);

    await page.reload();
    await expect(page.locator("body")).toHaveClass(/hide-furigana/);
    await expect(page.locator("body")).toHaveClass(/hide-romaji/);
  });

  test("翻面字卡互動與熟記進度更新", async ({ page }) => {
    await page.getByRole("button", { name: "翻面字卡" }).click();

    const card = page.locator("#active-flashcard");
    await expect(card).not.toHaveClass(/is-flipped/);
    await card.click();
    await expect(card).toHaveClass(/is-flipped/);

    await page.getByRole("button", { name: "標記為已熟記" }).click();
    await expect(page.locator("#lesson-hero")).toContainText("1 / 20 個已熟記");

    await page.locator("#fc-next-btn").click();
    await expect(card).not.toHaveClass(/is-flipped/);
  });

  test("文法重點遮蔽中文譯文與隨堂測驗互動", async ({ page }) => {
    // 切換至文法重點
    await page.locator("#tab-grammar").click();
    await expect(page.locator(".grammar-card")).toHaveCount(5);

    await page.locator("#toggle-zh-blur-btn").click();
    await expect(page.locator("#grammar-stack")).toHaveClass(
      /hide-translations/,
    );

    // 切換至隨堂測驗並作答第一題
    await page.locator("#tab-quiz").click();
    await expect(page.locator(".quiz-prompt")).toBeVisible();
    await page.locator(".quiz-option-btn").first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await expect(page.locator("#quiz-next-btn")).toBeVisible();
  });

  test("搜尋側邊欄課程並切換至第 14 課與第 25 課完整內容", async ({ page }) => {
    const searchInput = page.locator("#lesson-search-input");
    await searchInput.fill("て形");

    const lesson14Btn = page.getByRole("button", {
      name: /L14.*動詞「て形」/,
    });
    await expect(lesson14Btn).toBeVisible();
    await lesson14Btn.click();

    await expect(
      page.getByRole("heading", { level: 1, name: /動詞「て形」/ }),
    ).toBeVisible();
    await expect(page.locator(".vocab-row")).toHaveCount(14);

    await page.locator("#tab-grammar").click();
    await expect(page.locator(".grammar-card")).toHaveCount(4);

    // 切換至壓軸第 25 課
    await searchInput.fill("たら");
    await page.getByRole("button", { name: /L25.*假設條件/ }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: /假設條件/ }),
    ).toBeVisible();
    await expect(page.locator(".grammar-card")).toHaveCount(4);
  });

  test("手機版面（390x844）無水平溢位並支援抽屜目錄與上下課切換", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    // 確認手機版「詞性與熟記篩選」自動換行且不超出視窗或被裁切
    const filterGroup = page.locator('[aria-label="詞性與熟記篩選"]');
    const filterLayout = await filterGroup.evaluate((el) => {
      const containerRect = el.getBoundingClientRect();
      const buttons = Array.from(el.querySelectorAll("button"));
      const allInsideViewport = buttons.every((btn) => {
        const rect = btn.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= window.innerWidth + 1;
      });
      return {
        buttonCount: buttons.length,
        overflowsContainer: el.scrollWidth > el.clientWidth + 1,
        containerRight: containerRect.right,
        viewportWidth: window.innerWidth,
        allInsideViewport,
      };
    });
    expect(filterLayout.buttonCount).toBeGreaterThan(2);
    expect(filterLayout.overflowsContainer).toBe(false);
    expect(filterLayout.containerRight).toBeLessThanOrEqual(
      filterLayout.viewportWidth + 1,
    );
    expect(filterLayout.allInsideViewport).toBe(true);

    // 開啟抽屜並切換至第 2 課
    await page.locator("#menu-toggle-btn").click();
    await expect(page.locator("body")).toHaveClass(/sidebar-open/);
    await page.getByRole("button", { name: /L02.*這是什麼/ }).click();
    await expect(page.locator("body")).not.toHaveClass(/sidebar-open/);
    await expect(
      page.getByRole("heading", { level: 1, name: /這是什麼/ }),
    ).toBeVisible();

    // 透過頁尾「下一課」直接進到第 3 課
    await page.locator("#next-lesson-btn").click();
    await expect(
      page.getByRole("heading", { level: 1, name: /這裡是哪裡/ }),
    ).toBeVisible();
  });

  test("平板直向版面（768x1024）可正常開關抽屜並點擊檢視遮蔽譯文", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    // 開啟再以關閉鈕關閉側邊欄
    await page.locator("#menu-toggle-btn").click();
    await expect(page.locator("body")).toHaveClass(/sidebar-open/);
    await page.locator("#sidebar-close-btn").click();
    await expect(page.locator("body")).not.toHaveClass(/sidebar-open/);

    // 觸控友善：點擊被遮蔽的中文譯文個別展開
    await page.locator("#tab-grammar").click();
    await page.locator("#toggle-zh-blur-btn").click();
    const firstZh = page.locator(".example-zh").first();
    await firstZh.click();
    await expect(firstZh).toHaveClass(/is-revealed/);
  });

  test("桌面版面（1280x720）左側課程選單可捲動並點選第 25 課", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.reload();

    const navList = page.locator("#lesson-nav-list");
    const scrollMetrics = await navList.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      overflowY: window.getComputedStyle(el).overflowY,
    }));

    expect(["auto", "scroll"]).toContain(scrollMetrics.overflowY);
    expect(scrollMetrics.scrollHeight).toBeGreaterThan(
      scrollMetrics.clientHeight,
    );

    const scrolledTop = await navList.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop;
    });
    expect(scrolledTop).toBeGreaterThan(0);

    const lesson25Btn = page.getByRole("button", { name: /L25.*假設條件/ });
    await lesson25Btn.scrollIntoViewIfNeeded();
    await lesson25Btn.click();
    await expect(
      page.getByRole("heading", { level: 1, name: /假設條件/ }),
    ).toBeVisible();
  });
});
