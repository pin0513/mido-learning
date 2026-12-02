import Image from "next/image";
import Link from "next/link";
import "./tri-home.css";

/** 三分天下首頁要的資料。數字全部從內容目錄算，不寫死在畫面上。 */
export interface TriHomeData {
  /** 知識點總數（已上線的學門）。 */
  pointCount: number;
  /** 各學段知識點數，依國小、國中、高中、大學排。 */
  stages: { id: string; name: string; count: number }[];
  /** 已上線的學門，依學門總圖的順序。 */
  disciplines: { id: string; title: string }[];
  /** 學門總圖的公開網址（lib/kp/landing.ts 的 KP_DISCIPLINE_HOME_PATH）。 */
  disciplineHomeHref: string;
}

/** 學門圓點的顏色，和設計稿 home-B2 一樣。沒列到的學門用綠色。 */
const DOT: Record<string, string> = {
  philosophy: "#9cc3d5",
  math: "#e6d27a",
  "pm-leadership": "#eba79c",
  "soft-skills": "#dca6cc",
  "it-ai": "#a6cf96",
  language: "#b4aae6",
  society: "#8fbab0",
};

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5.5C8 4 10 4.5 12 6c2-1.5 4-2 7-.5V18c-3-1.5-5-1-7 .5-2-1.5-4-2-7-.5z" />
      <path d="M12 6v12.5" />
    </svg>
  );
}

function Shot({ label, src, width, height, alt }: { label: string; src: string; width: number; height: number; alt: string }) {
  return (
    <div className="shot">
      <div className="bar"><i /><i /><i /><span>{label}</span></div>
      <Image unoptimized src={src} width={width} height={height} alt={alt} sizes="(max-width: 900px) 100vw, 600px" />
    </div>
  );
}

const ROUNDS = [
  { title: "中文先讀", text: "先看懂整個故事，不急著碰英文。" },
  { title: "中英對照", text: "一句中文、一句英文，看英文怎麼說。" },
  { title: "全英文", text: "自己試著把整篇讀完。" },
];

const SLIDE_CATEGORIES = ["大人學", "小人學", "小遊戲", "程式設計", "語言學習", "自然科學", "藝術創作", "商業思維", "運動"];

/**
 * 三分天下首頁：兒童雙語刊物、本質知識、投影片教材三扇門。照設計稿 home-B2（繪本風）。
 * 刊物還沒上線，按鈕停用、寫「即將推出」；上線後改成連到 /mag。
 */
export function TriHome({ pointCount, stages, disciplines, disciplineHomeHref }: TriHomeData) {
  return (
    <div className="tri">
      <div className="wrap">
        <header className="top">
          <Link className="brand" href="/" aria-label="Mido Learning 首頁">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="18" fill="#2f5d4a" /><circle cx="18" cy="18" r="9" fill="#f06a3f" /><circle cx="18" cy="18" r="4" fill="#fbf3e4" /></svg>
            <span>Mido Learning</span>
          </Link>
          <nav className="nav" aria-label="主要">
            <a href="#mag">兒童雙語刊物</a>
            <a href="#kp">本質知識</a>
            <a href="#slides">投影片教材</a>
            <Link className="login" href="/login">登入</Link>
          </nav>
          <Link className="m-login" href="/login">登入</Link>
        </header>

        <main>
          <div className="intro">
            <h1>想學點什麼？先挑一扇門</h1>
            <p>一份每天讀一篇的雙語小刊物、一張能從國小走到大學的知識地圖，還有早期做的投影片教材。</p>
          </div>

          <div className="bento">
            <article className="tile t-mag" aria-labelledby="t-mag">
              <div className="body">
                <span className="pill pill-dash">名稱待定</span>
                <h2 id="t-mag">刊物名稱待定</h2>
                <p className="for">給 <span className="en">Ian</span> 和 <span className="en">Justin</span> 的每日雙語小刊物</p>
                <p className="lead">每天一篇人物傳記或科學新知，同一篇讀三輪，從中文讀到全英文。</p>
                <div className="readers" aria-label="讀者身分">
                  <span className="reader"><i className="av ian">I</i><span className="en">Ian</span></span>
                  <span className="reader"><i className="av justin">J</i><span className="en">Justin</span></span>
                  <span className="reader"><i className="av visitor">V</i>訪客</span>
                </div>
                <div className="flow" aria-label="三輪閱讀">
                  <span className="step first">中文先讀</span>
                  <Arrow />
                  <span className="step">中英對照</span>
                  <Arrow />
                  <span className="step">全英文</span>
                </div>
                <div className="soon">
                  <button className="btn btn-soon" type="button" disabled aria-disabled="true" data-testid="mag-soon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                    即將推出
                  </button>
                </div>
              </div>
              <figure>
                <Image unoptimized src="/home/mag-sb-hero.webp" width={1280} height={960} priority sizes="(max-width: 1100px) 100vw, 640px" alt="AI 插畫：夕陽下，一架老式雙翼飛機低低飛過海邊的沙丘" />
                <figcaption>AI 插畫，示意用。</figcaption>
              </figure>
            </article>

            <article className="tile t-kp" aria-labelledby="t-kp">
              <div className="body">
                <h2 id="t-kp">本質知識網站</h2>
                <p className="lead">從國小連到大學，看得見先學什麼、後學什麼。</p>
                <div className="facts">
                  <span><b>{pointCount}</b>個知識點</span>
                  <span><b>{disciplines.length}</b>個學門</span>
                </div>
                <Link className="btn btn-coral" href={disciplineHomeHref}>進入本質知識</Link>
              </div>
              <div className="art">
                <Image unoptimized src="/home/kp-map.webp" width={1400} height={1136} sizes="(max-width: 1100px) 100vw, 480px" alt="知識地圖截圖：各學門以扇形排列，圓點是知識點" />
              </div>
            </article>

            <article className="tile t-sl" aria-labelledby="t-sl">
              <div className="body">
                <h2 id="t-sl">投影片教材<span className="pill pill-dash">之後會改版</span></h2>
                <p className="lead">AI 教案與投影片示範網站。</p>
                <Link className="btn btn-green" href="/materials">逛逛投影片教材</Link>
              </div>
              <div className="art">
                <Image unoptimized src="/home/old-materials.webp" width={1400} height={737} sizes="(max-width: 1100px) 100vw, 480px" alt="瀏覽教材清單截圖" />
              </div>
            </article>
          </div>
        </main>
      </div>

      <section className="row" id="mag">
        <div className="wrap">
          <h2>一篇文章，讀三輪</h2>
          <p className="sub">先用中文把故事讀懂，再看中英對照，最後試著只讀英文。下面是版面範例，文字都是暫代。</p>
          <div className="page">
            <article className="sample" aria-label="文章範例">
              <Image unoptimized src="/home/mag-sb-science.webp" width={1152} height={864} sizes="(max-width: 1100px) 100vw, 560px" alt="AI 插畫：夜空裡的月亮與有環的行星，山丘上有一架望遠鏡" />
              <div className="head">
                <div className="chips"><span className="pill pill-green">科學新知</span><span className="pill pill-dash">範例</span></div>
                <h3>第一篇文章標題待定</h3>
                <p className="t-en">Title to be decided</p>
              </div>
            </article>
            <div className="rounds3">
              <h3>三輪閱讀怎麼讀</h3>
              {ROUNDS.map((round) => (
                <div className="rd" key={round.title}>
                  <i className="ic"><BookIcon /></i>
                  <div><b>{round.title}</b><span>{round.text}</span></div>
                </div>
              ))}
            </div>
          </div>
          <div className="feat">
            <p>規劃中的功能</p>
            <div className="chips">
              <span className="chip">點英文字看意思</span>
              <span className="chip">入門版與進階版</span>
              <span className="chip">下載 PDF 備份</span>
              <span className="chip">讀完留下回饋</span>
            </div>
          </div>
        </div>
      </section>

      <section className="row r-kp" id="kp">
        <div className="wrap">
          <h2>本質知識網站</h2>
          <p className="sub">把知識拆成一個個小點，一個學門一條路，從國小走到大學。</p>
          <div className="stage" aria-label="各學段知識點數">
            {stages.map((stage) => (
              <div key={stage.id}><b>{stage.count}</b><span>{stage.name}</span></div>
            ))}
          </div>
          <div className="chips" aria-label="學門">
            {disciplines.map((discipline) => (
              <span className="chip" key={discipline.id}><i style={{ background: DOT[discipline.id] ?? "#a6cf96" }} />{discipline.title}</span>
            ))}
          </div>
          <div className="two">
            <figure>
              <Shot label={`learn.paulfun.net${disciplineHomeHref}`} src="/home/kp-home.webp" width={1400} height={780} alt="學門總圖截圖：專案管理與領導，國小一路排到大學" />
              <figcaption>學門總圖：選一個學門，從上往下看。</figcaption>
            </figure>
            <figure>
              <Shot label="learn.paulfun.net/kp/pm.leader/es" src="/home/kp-detail.webp" width={1400} height={761} alt="知識點頁截圖：帶頭的人要做什麼" />
              <figcaption>知識點頁：為什麼學、怎麼學、學什麼。</figcaption>
            </figure>
          </div>
          <div className="cta">
            <Link className="btn btn-coral" href={disciplineHomeHref}>從學門總圖開始</Link>
            <Link className="btn btn-ghost" href="/kp/map">看知識地圖</Link>
          </div>
        </div>
      </section>

      <section className="row r-sl" id="slides">
        <div className="wrap">
          <div className="grid">
            <div>
              <h2>投影片教材<span className="pill pill-dash">之後會改版</span></h2>
              <p className="sub">一位好奇爸爸用 AI 工具探索世界的小小實驗，教材都在這裡。</p>
              <div className="chips" aria-label="教材分類">
                {SLIDE_CATEGORIES.map((name) => <span className="chip" key={name}>{name}</span>)}
              </div>
              <Link className="btn btn-green" href="/materials">逛逛投影片教材</Link>
            </div>
            <Shot label="learn.paulfun.net/materials" src="/home/old-material.webp" width={1400} height={778} alt="單一教材頁截圖，內嵌互動教材" />
          </div>
        </div>
      </section>

      <footer className="foot"><div className="wrap"><span>Mido Learning</span><span>刊物還在準備，名稱與文章都是範例</span></div></footer>
    </div>
  );
}
