import { test, expect } from "@playwright/test";
import { KP_DISCIPLINE_HOME_PATH, LANDING_INTERNAL_PATH } from "../lib/kp/landing";

/**
 * 同一份 build、不帶 KP_ENABLED / KP_HOME_ENABLED。
 * 不帶 KP_ENABLED / KP_HOME_ENABLED。只開首頁旗標也不算打開。
 */
const CLOSED = ["/city-home", "/kp", "/kp/map", "/kp/index.json", LANDING_INTERNAL_PATH, KP_DISCIPLINE_HOME_PATH];

test.describe("旗標關閉", () => {
  test("首頁是舊版，導覽沒有知識地圖", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
    await expect(page.locator("h1")).toContainText("AI 驅動的");
    await expect(page.getByText("從家庭廣場出發")).toHaveCount(0);
    await expect(page.getByText("全家一起看的知識地圖")).toHaveCount(0);
    await expect(page.getByText("先選學門，再從上往下看")).toHaveCount(0);
    await expect(page.locator("header").getByRole("link", { name: "知識地圖" })).toHaveCount(0);
  });

  for (const path of CLOSED) {
    test(`${path} 是 404 且 noindex`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
      expect(response.headers()["x-robots-tag"] ?? "").toContain("noindex");
      expect(await response.text()).toContain("這個網址目前沒有開放。");
    });
  }

  test("sitemap 沒有知識地圖網址", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(await response.text()).not.toContain("/kp");
  });

  test("社會知識點是 404", async ({ request }) => {
    const point = await request.get("/kp/lw.causation/uni");
    expect(point.status()).toBe(404);
    expect(point.headers()["x-robots-tag"] ?? "").toContain("noindex");
    expect(await point.text()).not.toContain("法律上的因果");
    const crime = await request.get("/kp/lw.crime/sh");
    expect(crime.status()).toBe(404);
    expect(await crime.text()).not.toContain("犯罪怎麼成立");
    for (const [path, title] of [
      ["/kp/lw.rules/es", "為什麼要有規則"],
      ["/kp/lw.rights/jh", "基本權和它的界線"],
      ["/kp/lw.remedy/sh", "訴願、行政訴訟"],
      ["/kp/lw.review/uni", "法律保留、比例原則"],
      ["/kp/lw.netlaw/sh", "先對條文再留白"],
      ["/kp/lw.work/uni", "勞動契約和承攬"],
    ] as const) {
      const page = await request.get(path);
      expect(page.status()).toBe(404);
      expect(await page.text()).not.toContain(title);
    }
  });

  test("語文知識點是 404，sitemap 沒有語文網址", async ({ request }) => {
    const point = await request.get("/kp/zh.punct/es");
    expect(point.status()).toBe(404);
    expect(point.headers()["x-robots-tag"] ?? "").toContain("noindex");
    const sitemap = await request.get("/sitemap.xml");
    const xml = await sitemap.text();
    for (const path of ["/kp/zh.", "/kp/en.", "/kp/ja.", "/kp/lg.", "/kp/discipline/language"]) {
      expect(xml).not.toContain(path);
    }
  });
});
