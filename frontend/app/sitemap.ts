import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { kpSitemapEntries } from "@/lib/content/published-paths";
import { isKpEnabled, isLandingEnabled, isSocietyEnabled, isSoftSkillsEnabled, isYuwenEnabled } from "@/lib/kp/flags";
import { KP_DISCIPLINE_HOME_PATH } from "@/lib/kp/landing";
import { KP_SITE_ORIGIN } from "@/lib/kp/routes";

export const dynamic = "force-dynamic";

/** 只列知識地圖。KP_ENABLED 關掉時是空的，草稿永遠不列。三分天下首頁打開時，加上學門總圖的新網址。 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await headers();
  if (!isKpEnabled()) return [];
  const entries = kpSitemapEntries.filter((entry) => {
    if (!isSoftSkillsEnabled() && isSoftSkillsSitemapPath(entry.path)) return false;
    if (!isYuwenEnabled() && isLanguageSitemapPath(entry.path)) return false;
    if (!isSocietyEnabled() && isSocietySitemapPath(entry.path)) return false;
    return true;
  });
  const listed = entries.map((entry) => ({
    url: `${KP_SITE_ORIGIN}${entry.path}`,
    lastModified: entry.lastModified,
  }));
  if (!isLandingEnabled()) return listed;
  return [{ url: `${KP_SITE_ORIGIN}${KP_DISCIPLINE_HOME_PATH}` }, ...listed];
}

function isSoftSkillsSitemapPath(path: string): boolean {
  return path === "/kp/discipline/soft-skills"
    || path.startsWith("/kp/path/sk.")
    || path.startsWith("/kp/sk.")
    || path.startsWith("/kp/sk/");
}

function isSocietySitemapPath(path: string): boolean {
  return path === "/kp/discipline/society"
    || path.startsWith("/kp/path/lw.")
    || path.startsWith("/kp/lw.")
    || path.startsWith("/kp/lw/");
}

function isLanguageSitemapPath(path: string): boolean {
  return path === "/kp/discipline/language"
    || path.startsWith("/kp/path/zh.")
    || path.startsWith("/kp/path/en.")
    || path.startsWith("/kp/path/ja.")
    || path.startsWith("/kp/path/lg.")
    || path.startsWith("/kp/zh.")
    || path.startsWith("/kp/zh/")
    || path.startsWith("/kp/en.")
    || path.startsWith("/kp/en/")
    || path.startsWith("/kp/ja.")
    || path.startsWith("/kp/ja/")
    || path.startsWith("/kp/lg.")
    || path.startsWith("/kp/lg/");
}
