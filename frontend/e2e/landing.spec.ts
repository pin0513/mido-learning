import { test, expect } from "@playwright/test";
import { KP_DISCIPLINE_HOME_PATH, LANDING_INTERNAL_PATH } from "../lib/kp/landing";

/**
 * 三分天下首頁。只在 KP_LANDING_ENABLED=true（加上 KP_ENABLED、KP_HOME_ENABLED）的行程跑（E2E_LANDING=1）。
 * 旗標關著的情況由 city-home.spec.ts 與 kp-flags-off.spec.ts 覆蓋。
 */
test.describe("三分天下首頁", () => {
  test.beforeEach(() => {
    test.skip(!process.env.E2E_LANDING, "KP_LANDING_ENABLED 沒開");
  });

  test("/ 是三扇門：刊物連到 /mag、本質知識連到學門總圖、投影片連到 /materials", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("想學點什麼？先挑一扇門");
    await expect(page.getByText("給 Ian 和 Justin 的每日雙語小刊物")).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "100x學習天地" })).toBeVisible();
    const mag = page.getByTestId("mag-open");
    await expect(mag).toHaveText("看刊物");
    await expect(mag).toHaveAttribute("href", "/mag");
    await expect(page.getByRole("heading", { level: 3, name: "萊特兄弟：飛上天的 12 秒" })).toBeVisible();
    await expect(page.getByRole("link", { name: "進入本質知識" })).toHaveAttribute("href", KP_DISCIPLINE_HOME_PATH);
    await expect(page.getByRole("link", { name: "從學門總圖開始" })).toHaveAttribute("href", KP_DISCIPLINE_HOME_PATH);
    await expect(page.getByRole("link", { name: "逛逛投影片教材" }).first()).toHaveAttribute("href", "/materials");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
    // 數字從內容目錄算：四個學段加起來等於知識點總數。
    const stageCounts = await page.locator(".stage b").allInnerTexts();
    expect(stageCounts).toHaveLength(4);
    const total = Number(await page.locator(".facts b").first().innerText());
    expect(stageCounts.map(Number).reduce((a, b) => a + b, 0)).toBe(total);
    expect(total).toBeGreaterThan(0);
  });

  test("學門總圖搬到新網址，頁內連結跟著搬", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "進入本質知識" }).click();
    await expect(page).toHaveURL(new RegExp(`${KP_DISCIPLINE_HOME_PATH}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("先選學門，再從上往下看");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${KP_DISCIPLINE_HOME_PATH}$`));
    await expect(page.getByRole("link", { name: "數學" })).toHaveAttribute("href", `${KP_DISCIPLINE_HOME_PATH}?d=math`);
    await expect(page.getByRole("link", { name: "投影片教材" })).toHaveAttribute("href", "/materials");
    await expect(page.locator('a[href^="/?"]')).toHaveCount(0);
    await page.getByRole("link", { name: "數學" }).click();
    await expect(page).toHaveURL(new RegExp(`${KP_DISCIPLINE_HOME_PATH}\\?d=math$`));
    await expect(page.getByTestId("home-diagram").getByRole("link", { name: /^規律與關係/ })).toBeVisible();
  });

  test("舊連結 308 到新網址，參數照帶", async ({ request }) => {
    for (const [from, to] of [
      ["/?d=math", `${KP_DISCIPLINE_HOME_PATH}?d=math`],
      ["/?view=task", `${KP_DISCIPLINE_HOME_PATH}?view=task`],
      ["/?d=philosophy&kp=ph.parts%40es", `${KP_DISCIPLINE_HOME_PATH}?d=philosophy&kp=ph.parts%40es`],
      ["/city-home", KP_DISCIPLINE_HOME_PATH],
      ["/city-home?d=math", `${KP_DISCIPLINE_HOME_PATH}?d=math`],
    ] as const) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(new URL(response.headers().location, "http://x").pathname + new URL(response.headers().location, "http://x").search, from).toBe(to);
    }
    const kept = await request.get("/?utm_source=line", { maxRedirects: 0 });
    expect(kept.status()).toBe(200);
    expect(await kept.text()).toContain("想學點什麼？先挑一扇門");
  });

  test("語文的舊分支名稱一次轉到新網址的正式分支", async ({ request }) => {
    test.skip(process.env.KP_YUWEN_ENABLED !== "true", "語文沒開");
    const response = await request.get("/?d=language&b=en", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const location = new URL(response.headers().location, "http://x");
    expect(location.pathname).toBe(KP_DISCIPLINE_HOME_PATH);
    expect(location.searchParams.get("d")).toBe("language");
    expect(location.searchParams.get("b")).toBe("en-talk");
  });

  test("內部頁直連是 404，sitemap 列新網址", async ({ request }) => {
    const internal = await request.get(LANDING_INTERNAL_PATH, { maxRedirects: 0 });
    expect(internal.status()).toBe(404);
    expect(internal.headers()["x-robots-tag"] ?? "").toContain("noindex");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`${KP_DISCIPLINE_HOME_PATH}</loc>`);
  });
});
