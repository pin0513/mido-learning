# 100x學習天地文章管線

刊物頁在 `frontend/public/mag`。萊特兄弟、金錢、巴菲特、寶可夢、忍者用同一份共用引擎。Apple、Musk 仍用各自的 `mag.js`。萊特的舊版（含進階與 PDF）留在 `/mag/wright/classic`。

## 資料夾

| 路徑 | 用途 |
|---|---|
| `frontend/public/mag/index.html` | 目錄。篇號順序見下表。 |
| `frontend/public/mag/_core/` | 共用引擎：`mag-core.js`、`quiz.js`、`themes/blog/theme.css`、`themes/classic/theme.css`。 |
| `frontend/public/mag/<slug>/` | 一篇：`index.html`、`content.json`、用到的 `images/*.webp`、blog 主題的 `font.woff2`。 |
| `frontend/public/mag/<slug>/mag-check.json` | 這篇要不要加 `--kids`、`--forbid`。 |
| `tools/mag/` | 引擎原始碼（殼、主題、schema、`build-article.py`、`stage-for-repo.py`）。 |
| `tools/mag/publish/*.config.json` | 上線用的主題設定（`draft: false`、問答開啟、標題含篇號）。 |
| `tools/mag-check/` | CI 跑的檢查程式。`stage-for-repo.py` 會用 `tools/mag` 裡的版本覆寫這裡。 |

`next.config.ts` 用一條 rewrite：`/mag/:slug([a-z][a-z0-9-]*)` → `/mag/:slug/index.html`。`_core` 有底線，不會被這條吃掉。萊特舊版要另外一條，而且寫在通用規則上面：`/mag/wright/classic` → `/mag/wright/classic/index.html`。`frontend/app/sitemap.ts` 列 `/mag`、`/mag/wright`、`/mag/apple`、`/mag/musk`、`/mag/money`，不列 `/mag/wright/classic`。Next 會把結尾斜線 308 到沒有斜線的網址，所以圖、字型、引擎都用絕對路徑：`/mag/_core/…`、`/mag/<slug>/images/….webp`。

## 篇號

`meta.no` 是「第 N 篇」。網址不跟著改。

| 篇號 | slug | 引擎 |
|---|---|---|
| 1 | wright | 共用引擎，blog 主題（只有入門）。舊版在 `/mag/wright/classic` |
| 2 | apple | 自己的 `mag.js` |
| 3 | musk | 自己的 `mag.js` |
| 4 | money | 共用引擎，blog 主題 |
| 5 | buffett | 共用引擎，classic 主題 |
| 6 | pokemon | 共用引擎，blog 主題 |
| 7 | ninja | 共用引擎，blog 主題 |

blog 殼的標籤列有 `<span class="tg issue" data-no>第 {{NO}} 篇</span>`。classic 殼的 chip 也有 `第 {{NO}} 篇`。引擎載入後會再寫一次 `[data-no]`，所以數字跟 `meta.no`。用「篇」，不用「期」。

## content.json

必要項目：

- `slug`：小寫英文、數字、連字號，以字母開頭，和資料夾同名。
- `meta.no`、`meta.title`（zh／en）、`meta.deck`（zh／en）。
- `articleStyle`：必須是 `tools/mag-check/styles/illustration-styles.json` 裡的 preset id。金錢、寶可夢和忍者是 `picture-book-gouache`。
- 每個 fact、段落、圖、問答都有 `src`。問答回饋不能出現「錯、失敗、wrong、incorrect、fail」。
- 低年級（`--kids`）：每段中文最多 60 字；每 2 到 3 段正文有一題；圖說中文要有「示意圖」。
- 圖檔只留頁面用到的 `.webp`（或 `.png`）。不要提交 `*-source.jpg`，不要把圖做成 base64。
- 不放孩子的照片、全名或個資。繪本插畫（背影、沒有臉）可以；圖說要寫明是示意圖、不是照片。
- 小遊戲 `practice`：沒寫 `mode` 就是慢慢數到 N（寶可夢）。`mode: "breath"` 是先選一件小事、做完呼吸再按下去（忍者），要有 `ask` 和至少 2 個 `choices`。勳章只存在這台瀏覽器的 `localStorage`（`mag:<slug>:badge:<id>`），不上傳。

上線設定放在 `tools/mag/publish/<slug>.config.json`，不要寫進故事正文：`draft: false`（不顯示草稿標籤、不輸出 `noindex`）、`quizDefault: "on"`、`titleTpl` 用 `{title}｜100x學習天地・第 {no} 篇`。優先順序是設定檔 > `content.json` 的 `meta.page`／`meta.engine` > 主題預設。

## 重新產生頁面

```bash
# 完整 Huninn.ttf（約 4.6MB，不要 commit）放到 tools/mag/themes/blog/fonts/
# pip install fonttools brotli
python3 tools/mag/tools/stage-for-repo.py --out /tmp/mag-out \
  --pyftsubset "$(command -v pyftsubset)" \
  --article buffett=frontend/public/mag/buffett/content.json,tools/mag/publish/buffett.config.json \
  --article money=frontend/public/mag/money/content.json,tools/mag/publish/money.config.json \
  --article pokemon=frontend/public/mag/pokemon/content.json,tools/mag/publish/pokemon.config.json \
  --article ninja=frontend/public/mag/ninja/content.json,tools/mag/publish/ninja.config.json
```

`stage-for-repo.py` 會寫出 `_core`、每一篇的 `index.html`、絕對路徑的 `content.json`、用到的圖、以及 `font.woff2` 子集（寶可夢、忍者大約 120KB）。classic 主題不用 Huninn。找不到 `pyftsubset` 時，blog 頁會改用系統字型並印出警告。

已上線的 `content.json` 圖路徑已經是 `/mag/<slug>/images/…`。再跑 stage 時，程式會把這種路徑對回 content.json 旁邊的 `images/` 來複製圖檔。

## 檢查

```bash
bash tools/mag-check/check-all.sh
```

這支腳本會先確認 `test/broken.json` 失敗（6 個錯誤、3 個警告），再檢查每一篇 `content.json`。萊特、金錢、寶可夢、忍者的 `mag-check.json` 打開 `--kids`；忍者另外掃禁用詞。

`.github/workflows/deploy-frontend.yml` 在 docker build 之前跑這支腳本。沒過就不會做出 image，也不會部署。`.github/workflows/frontend-image-smoke.yml` 在 PR 與 push 時也會跑，所以壞掉的文章在合併前就會被擋。

## 改版舊文章（萊特兄弟是例子）

舊的 `mag.js` 頁可以改成共用引擎，只留入門版，舊頁另開網址。萊特兄弟是第一篇這樣做的：

1. 舊的 `index.html`、`mag.js`、`content.js`、`base.css`、`style.css`、`hero-flyer.jpg` 搬到 `frontend/public/mag/wright/classic/`。HTML 裡的 `/mag/wright/base.css` 這類資源改成 `/mag/wright/classic/…`。`data-slug` 仍是 `wright`，PDF 仍由 `mag.js` 指到 `/mag/wright/pdf/`，六份 PDF 留在原處。
2. 用 `tools/mag/tools/build-article.py` 做出上線版，不要用開發版 `index.html`，也不要放離線單檔：

```bash
python3 tools/mag/tools/build-article.py \
  --content frontend/public/mag/wright/content.json \
  --config tools/mag/publish/wright.config.json \
  --out-dir /tmp/wright-out \
  --asset-base /mag/_core --page-base /mag/wright \
  --no-single --pyftsubset "$(command -v pyftsubset)"
python3 tools/mag/tools/add-classic-link.py frontend/public/mag/wright/index.html
```

   blog 主題的 `footNote` 只在草稿時出現，而且會跳脫 HTML，放不進連結。所以每次重建 `index.html` 都要再跑 `add-classic-link.py`，頁尾才有「進階版（舊版面）」。
3. `mag-check.json` 設 `{"kids": true}`，跟寶可夢、忍者一樣由 `check-all.sh` 加 `--kids`。
4. 目錄封面改用新的 `images/hero.webp`。`sitemap.ts` 不加 `/mag/wright/classic`。
