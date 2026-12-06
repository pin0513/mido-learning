> 在這個 repo 裡，這份目錄是 `tools/mag`（引擎原始碼）。已上線的頁面在 `frontend/public/mag`。重新產生頁面用 `python3 tools/mag/tools/stage-for-repo.py`。流程見 `docs/mag-pipeline.md`。blog 殼有「第 N 篇」，小遊戲多了 `mode: breath`，草稿頁才輸出 noindex。

# engine-shared：「100x學習天地」共用引擎（本機，未進 repo、未上線）

把巴菲特試點（pilot-buffett）和寶可夢樣品（pilot-pokemon）的能力併成一份。之後每一篇文章只要：**一個 `content.json`＋一個選主題**，就能產生網頁。
狀態：草稿，只在這台 box 上。沒有 push、沒有開 PR、沒有上線。要公開，等 Paul 本人說「發」。

## 一、檔案結構

| 路徑 | 內容 |
|---|---|
| `engine/mag-core.js`、`engine/quiz.js` | 引擎（只負責「畫」）。題型 `choice`、`predict`、`think`；圖解 `timeline`、自畫／點陣插圖 `illus`；小遊戲 `practice`；勳章；三輪閱讀；點字查義；列印版。設定都從 `<body data-*>` 來。 |
| `themes/blog/` | **預設主題**：部落格風（暖紙底、白卡、部落格藍、Huninn 圓體、680px 窄欄、右側目錄）。`theme.css`、`shell.html`、`theme.json`、`logo.svg`、`fonts/Huninn.ttf`。 |
| `themes/classic/` | 巴菲特試點原版版面（深綠＋奶油色、控制列）。給舊內容對照與相容用。 |
| `schema/mag-article.schema.json` | 資料格式（`mag-article/1`，是兩邊的聯集，再加 `meta.page`、`meta.engine`、`imageForbidden`）。 |
| `styles/illustration-styles.json` | 插畫風格檔：三種畫風（繪本水粉、平面向量、墨線淡彩）＋「每篇都適用」的禁止項。 |
| `tools/mag-check/` | 資料檢查：schema、出處、題目規則、「錯」字、風格檔、`--kids`。 |
| `tools/build-article.py` | 一篇 `content.json` → 開發版 `index.html`＋離線單檔 `<slug>.html`（字型子集、圖都內嵌）。 |
| `tools/build-image-prompts` | 依風格檔，替每張插圖組出完整生圖 prompt。 |
| `tools/verify-article.js` | 通用自動驗證（390／1280／768／320、逐題作答、小遊戲、離線、清除）。 |
| `tools/compare.js`、`tools/compare-diff.py` | 同一篇的「原版 vs 共用版」截圖＋DOM 對比。 |
| `tools/stage-for-repo.py`、`tools/smoke-staged.js` | 排成要放進 mido-learning repo 的樣子（只寫暫存資料夾）＋冒煙測試。 |
| `templates/new-article/` | 新文章範本（`content.json` 是佔位文字，mag-check `--kids` 通過）。 |
| `rebuilt/` | 用共用版重建的巴菲特、寶可夢，以及相容性驗證結果。 |
| `compare/` | 截圖對比（原版 vs 重建版）。 |
| `repo-stage/` | 「放進 repo 會長什麼樣子」的暫存樣本。 |
| `INTEGRATION.md` | 之後怎麼接進 repo（建議、會動到哪些檔、風險）。 |

## 二、新文章怎麼用（7 步）

假設新文章代號 `ada`（slug：小寫英文、數字、連字號，要以字母開頭）。

1. **複製範本**
   ```
   mkdir -p ~/mag/ada && cp templates/new-article/content.json ~/mag/ada/content.json
   ```
   把 `example` 全部換成 `ada`（節點 id 要以 slug 開頭，例如 `ada.p1`）、換掉標題、段落、題目、來源。
2. **寫內容（規則）**
   - 事實一律回到第一手來源，放進 `sources`，段落用 `src`、`facts` 對上。人物的話標「大意是」。推測用 `guess` 節點標明。
   - 低年級：每段中文 ≤ 60 字，每 2 到 3 段正文接一題。題目沒有對錯：回饋不出現「錯、失敗、wrong、incorrect、fail」。
   - 編出來的選項要標 `distractor`，並寫「這個選項是我們編的，不是史實」。
   - 圖說要有「示意圖」三個字；圖裡不放文字、不放孩子的照片、不放官方角色。
3. **選主題和版面文字**（都可省略，有預設）
   - 主題預設 `blog`。要換：`build-article.py --theme classic`，或在設定檔寫 `"theme": "classic"`。
   - 版面文字寫在 `content.json` 的 `meta.page`（分類、標籤、作者、日期、草稿標籤、資料來源說明、頁尾提醒）。
   - 引擎設定寫在 `meta.engine`（預設語言、標題格式、閱讀時間顯示方式、語氣、比喻標籤，見第三節）。
   - 不想動 `content.json` 時，用 `--config article.config.json`（`{"theme","page","engine"}`），優先順序：`--config` > `meta.*` > 主題預設。
4. **檢查資料**
   ```
   node tools/mag-check/check.js ~/mag/ada/content.json --kids
   ```
   要 0 個錯誤。低年級加 `--kids`；較大的讀者（雙層級文章）不加。
5. **插圖（有圖才做）**：`content.json` 的 `articleStyle` 選風格檔裡的畫風（沒寫就用風格檔 `default`），每張圖描述場景（英文 `scene`）和比例 `aspect`，先用自畫 `svg` 佔位。
   ```
   python3 tools/build-image-prompts --content ~/mag/ada/content.json          # 產生 image-prompts.json
   ```
   這篇另外不准畫的東西（例如某品牌官方角色）寫在 `content.json` 的 `imageForbidden`（`{"zh":[],"en":[]}`），或用 `--extra-forbidden 檔.json`。
   生好的圖放進 `~/mag/ada/images/<slot>.webp`（或 `.png`），把該圖的 `data.src` 改成 `images/<slot>.webp`。要換畫風：只改 `articleStyle`（或單張 `styleOverride`），再跑一次 prompt。
6. **組頁面**
   ```
   python3 tools/build-article.py --content ~/mag/ada/content.json --out-dir ~/mag/ada/out
   ```
   得到 `out/ada.html`（離線單檔，雙擊就能開）和 `out/index.html`（開發版，要在 engine-shared 資料夾開本機伺服器看：`python3 -m http.server`，網址 `/…/out/index.html`）。
7. **驗證，再給 Paul 看**
   ```
   node tools/verify-article.js --html ~/mag/ada/out/ada.html --content ~/mag/ada/content.json
   ```
   通過後，把中文文字用 zh-tw-text-check 掃一次，再把截圖與單檔交給 Paul。**要上線等 Paul 說「發」。**

## 三、設定項（`<body data-*>`，由 build-article 寫入）

| 設定（`meta.engine`） | 值 | 預設（blog／classic） | 作用 |
|---|---|---|---|
| `roundDefault` | 1、2、3 | 1／2 | 一開始的讀法：中文、中英對照、全英文 |
| `titleTpl` | 文字，可用 `{title}`、`{no}` | `{title}｜100x學習天地・第 {no} 篇`／同左 | 分頁標題 |
| `rtMode` | `story`、`levels` | story／levels | 閱讀時間：story＝正文＋問答總時間；levels＝入門、進階分別顯示三遍時間 |
| `noteTag` | `on`、`off` | on／off | 說明框要不要加「小知識」小標 |
| `voice` | `kids`、`classic` | kids／classic | 問答用語（預測題說明、答案頁、「其他選項是…」那句） |
| `quizDefault` | `on`、`off` | on／on | 沒加 `?quiz=` 時問答開不開。上線的預覽稿可設 `off`，網址加 `?quiz=1` 才玩 |
| `analogyLabel` | `{zh,en}` | 「本刊自己的比喻，不是本人說的」 | 比喻框的標籤，建議寫成「不是○○說的」 |

網址參數：`?quiz=1|0`、`?level=beg|adv`、`?round=1|2|3`、`?view=print`、`?fast=1`（小遊戲數字數很快，只給自動測試用）。

## 四、內容速查（`nodes[].type`）

| type | 用途 | 重點欄位 |
|---|---|---|
| `p` | 正文（算閱讀時間、要有 `src`、`facts`） | `zh`、`en`、`src`、`facts` |
| `frame`、`note`、`analogy`、`guess` | 開場句／小知識框／本刊自己的比喻／推測 | `zh`、`en` |
| `fig`（`figId:"timeline"`） | 時間線圖解（全息圖：主要、次要、輔助） | `data.lead/start/main/end/secondary/aux/caption` |
| `fig`（`figId:"illus"`） | 插圖：`data.src`（png／webp）或暫用 `data.svg`，另有 `slot`、`aspect`、`scene`、`alt`、`caption`、`styleOverride`，可附 `helper`（輔助圖） | `meta.hero` 是首圖，格式相同 |
| `quiz`、`kind:"choice"` | 選擇題附「為什麼」 | `options[].correct`、`why` |
| `quiz`、`kind:"predict"` | 預測下一步；`gate` 列出猜完才顯示的節點 | `options[].actual`、`gate`、`same`、`diff`、`result` |
| `quiz`、`kind:"think"` | 你會怎麼做，沒有標準答案 | 每個選項要有 `note`、整題要有 `result`（接回史實），不用 `gate` |
| `practice` | 小遊戲（慢慢數到 N 才能按「抓」）＋勳章 | `data.count/tickMs/labels/msg/badge/icons/steps/tag`；目前只有「數到 N」這一種玩法 |

## 五、加一個新主題
1. 複製 `themes/blog/` 成 `themes/<新名字>/`，改 `theme.json`（`defaults`、`pageDefaults`）、`shell.html`、`theme.css`。
2. `shell.html` 可用的欄位：`{{TITLE}} {{HEAD_ASSETS}} {{BODY_ATTRS}} {{SCRIPTS}} {{BRAND}} {{BRAND_SUB}} {{LOGO}} {{BADGE_BTN}} {{TAGS}} {{CATEGORY}} {{AUTHOR}} {{AUTHOR_INITIAL}} {{DATE_PART}} {{LEVEL_ROW}} {{LEVEL_GROUP}} {{R1}} {{R2}} {{R3}} {{SRC_NOTE}} {{FOOT_NOTE}} {{BANNER}} {{CLEAR_EXTRA}} {{NO}}`。沒填完的欄位 build 會報錯。
3. 引擎要找的元素：`#mag-title`、`#mag-deck`、`#mag-hero`、`#mag-body`、`#mag-answers`、`#mag-toc`、`#mag-src`、`#pop`、`#clear`、`#copy-summary`、`[data-mins]`、`[data-rt-note]`、`[data-round-btn]`、`[data-level-btn]`、`[data-badge-slot]`、`[data-fs]`。缺少的元素引擎會略過，不會當掉。
4. 主題 CSS 要處理：`.zh/.en` 顯示規則（`body[data-round]`）、`.gated`、`.quizonly`、`.pq`／`.answers`（列印版）。可以直接抄 `themes/blog/theme.css` 的寫法。

## 六、和兩個原版比，改了什麼（相容性）
- 引擎是兩邊的聯集：寶可夢版的引擎為底，把原本寫死的地方（預設語言、標題、閱讀時間顯示、說明框小標、問答用語、比喻標籤）改成讀設定；預設值＝各原版的值，所以舊內容用 `classic`／`blog` 主題加上對應設定，渲染結果和原版相同（見 `compare/COMPARE-RESULT.md`）。
- 唯一有意的差別：原寶可夢版 `?quiz=off` 時，頁尾的「複製作答摘要」按鈕還會出現（原版漏了隱藏規則），共用版會正確隱藏。
- `mag-check`：`articleStyle` 只有「有插圖」才必填（巴菲特沒有插圖，原寶可夢版會要求）；風格檔位置改成可指定。
- 風格檔 `forbiddenShared` 改成通用寫法；寶可夢專屬的禁止項（官方角色、Game Boy、田尻的長相）移到該篇的 `imageForbidden`／`--extra-forbidden`。
- 部落格主題補了原版沒有的類別（時間線圖解、比喻框、點字查義、列印版），所以雙層級文章（例如巴菲特）也能用部落格主題；這是新增，沒有改到原本寶可夢版的樣式。

## 七、已知限制
- 「小遊戲」目前只有「慢慢數到 N 才能按抓」一種玩法，提示文字有幾句寫在引擎裡（例如「先停一下」）。新玩法要改 `engine/mag-core.js`。
- 「複製作答摘要」的成功訊息寫死「貼給 Paul 就可以了」。
- `?fast=1` 在上線版也能用（只是數字數得快），不影響隱私；若要關，在 `engine/mag-core.js` 把 `FAST` 改成 `false`。
- 閱讀時間以「中文每分鐘 300 字、英文每分鐘 130 詞」估算，只是估計。
- 還沒做：答對率、裝置、閱讀營運統計（事件接口 `window.MAG.events.*` 預設空函式，這版不收任何資料）。
- 舊的三篇（wright、apple、musk）用的是各自的 `mag.js`，不在這份共用引擎裡；改版要另外排。
- 通用驗證 `verify-article.js --profile reader` 跑巴菲特經典版會有 18 項不過（來源連結只有 20px 高、故事文字裡有「錯」字）。這是原版本來就有的基準：同一支驗證跑在原版 `pilot-buffett.html` 上，是同樣 18 項（結果在 `compare/baseline-orig-buffett/`）。改用 blog 主題重建，118／118 全過。
