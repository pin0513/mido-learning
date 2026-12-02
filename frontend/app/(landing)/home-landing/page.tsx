import type { Metadata } from "next";
import { TriHome } from "@/components/home/TriHome";
import { launchedCatalog, loadCatalog, visibleCatalog } from "@/lib/content";
import { buildHomeDiagram } from "@/lib/kp/home-diagram";
import { KP_DISCIPLINE_HOME_PATH } from "@/lib/kp/landing";
import { KP_SITE_ORIGIN } from "@/lib/kp/routes";

/** 學門與數字跟著 KP_*_ENABLED 每次請求重算，旗標改了重啟就生效，不用重新 build。 */
export const dynamic = "force-dynamic";

const title = "Mido Learning｜想學點什麼？先挑一扇門";
const description = "給 Ian 和 Justin 的每日雙語小刊物、從國小走到大學的本質知識網站，還有投影片教材。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${KP_SITE_ORIGIN}/` },
  openGraph: { title, description, url: `${KP_SITE_ORIGIN}/` },
};

/**
 * 三分天下首頁。只有 KP_LANDING_ENABLED 打開時，middleware 才會把 / 改寫到這裡；
 * 直接打 /home-landing 一律 404（middleware.ts）。
 */
export default function HomeLandingPage() {
  const catalog = launchedCatalog(visibleCatalog(loadCatalog()));
  const model = buildHomeDiagram(loadCatalog());
  const stages = catalog.taxonomy.stageList.map((stage) => ({
    id: stage.id,
    name: stage.name,
    count: catalog.points.filter((point) => point.stage === stage.id).length,
  }));
  return (
    <TriHome
      pointCount={catalog.points.length}
      stages={stages}
      disciplines={model.disciplines.map(({ id, title }) => ({ id, title }))}
      disciplineHomeHref={KP_DISCIPLINE_HOME_PATH}
    />
  );
}
