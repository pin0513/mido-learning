import { Nunito } from "next/font/google";

/**
 * 三分天下首頁的框。英文名字與數字用 Nunito（OFL，next/font 自帶，不連外）。
 * 中文和知識點頁一樣走系統字型，不把中文字型檔放進 repo。
 */
const nunito = Nunito({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-nunito" });

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <div className={nunito.variable}>{children}</div>;
}
