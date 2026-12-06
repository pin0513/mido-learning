import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // 學門總圖在請求時才讀 content/。檔案追蹤只會帶走 build 當下有打開的檔，
  // content/home-disciplines.yaml 不會被打開，standalone 就會缺這份清單。
  // 靜態頁不會套用 includes，所以這條只補動態的 /city-home 與三分天下首頁 /home-landing。
  outputFileTracingIncludes: {
    "/city-home": ["./content/**/*"],
    "/home-landing": ["./content/**/*"],
  },
  async rewrites() {
    return [
      // POC: /family-kanban 直接服務 public 靜態 mockup（家庭儀表板，尚未串接 API）
      { source: "/family-kanban", destination: "/family-kanban/index.html" },
      // 兒童雙語刊物：public/mag 下的靜態 HTML。目錄網址不會自動找 index.html，所以改寫成各篇的 index.html。
      // slug 以字母開頭，不會吃到 _core。結尾斜線由 Next 預設轉成不帶斜線（308），所以靜態頁裡的資源一律用絕對路徑。
      { source: "/mag", destination: "/mag/index.html" },
      // 萊特舊版（含進階與 PDF）在子路徑。必須寫在通用 slug 規則上面，否則進不到 classic。
      { source: "/mag/wright/classic", destination: "/mag/wright/classic/index.html" },
      { source: "/mag/:slug([a-z][a-z0-9-]*)", destination: "/mag/:slug/index.html" },
    ];
  },
};

export default nextConfig;
