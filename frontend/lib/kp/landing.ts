/**
 * 三分天下首頁（KP_LANDING_ENABLED）與學門總圖搬家用的網址。
 *
 * 學門總圖的公開網址只寫在 KP_DISCIPLINE_HOME_PATH 這一個常數。中介層的改寫與 308、
 * 學門總圖裡的連結（rebaseHomeHref）、canonical、sitemap、e2e 都從這裡讀。
 *
 * 網址還沒定案（2026-12-02 等 Paul 選）：
 *   (a) 學門總圖用 /kp/map，現在的扇形知識地圖改到 /kp/wheel
 *   (b) /kp/map 一頁用分頁放兩種圖
 *   (c) /kp/start
 * 先暫定 (c)。選 (a) 或 (b) 時要另外搬 app/(kp)/kp/map，見 PR 說明。
 * 常數必須在 /kp/ 底下，middleware 的 matcher（/kp/:path*）才會攔到它；landing.test.ts 會檢查。
 *
 * 這個檔案也給 Edge middleware 用，不能 import node: 模組。
 */
export const KP_DISCIPLINE_HOME_PATH = "/kp/start";

/** 學門總圖實際的頁面。旗標打開時，公開網址改寫到這裡；直接打這個網址則 308 回公開網址。 */
export const DISCIPLINE_HOME_INTERNAL_PATH = "/city-home";

/** 三分天下首頁實際的頁面。只能從 / 改寫進來，直接打一律 404。 */
export const LANDING_INTERNAL_PATH = "/home-landing";

/** 舊的學門總圖狀態參數。/ 帶著任何一個，就是舊的學門總圖連結。 */
export const LEGACY_HOME_QUERY_KEYS = ["d", "b", "kp", "view"] as const;

export function isLegacyHomeQuery(params: { has(name: string): boolean }): boolean {
  return LEGACY_HOME_QUERY_KEYS.some((key) => params.has(key));
}

/**
 * 學門總圖的連結都寫成 /、/?d=… 的樣子。base 是 "/" 時原樣回傳（旗標關閉時一個字都不變），
 * 否則把開頭的 / 換成 base。其他網址（/kp/…、#…）不動。
 */
export function rebaseHomeHref(href: string, base: string): string {
  if (base === "/") return href;
  if (href === "/") return base;
  if (href.startsWith("/?")) return `${base}${href.slice(1)}`;
  return href;
}
