# 之後怎麼接進 repo（當時的建議）

> 這份是接入前的筆記。現在已經接進 repo：流程以 `docs/mag-pipeline.md` 為準。上線頁問答預設開啟、沒有 noindex、沒有「（預覽）」；寶可夢是第 6 篇、忍者是第 7 篇；引擎原始碼在 `tools/mag/`，完整 Huninn.ttf 不進 git。

# 之後怎麼接進 repo（pin0513/mido-learning）：建議，不是已做的事

本機沒有 push、沒有開 PR、沒有合併，也沒有改任何 git repo。下面的檔案清單都來自 `repo-stage/`（暫存樣本）與 `repo-work/mido-learning` 裡 #116 分支（`feat/mag-buffett-quiz-pilot`）的實際內容比對。

## 一、現況（比對結果）
- #116 分支裡，共用引擎放在 `frontend/public/mag/_core/`（`mag-core.js`、`quiz.js`、`mag-core.css`、`quiz.css`），內容和 `pilot-buffett/engine/` 逐位元相同。
- 巴菲特頁在 `frontend/public/mag/buffett/`（`index.html`、`content.json`），`next.config.ts` 的改寫清單加了 `buffett`，檢查工具在 `tools/mag-check/`。
- 用共用版重排的 `buffett/index.html`，和 #116 的差別只有：樣式連結（兩個 css → `themes/classic/theme.css`）、`<title>`（改成由引擎設定）、`<body>` 多了幾個 `data-*` 設定。橫幅、資料來源說明、`data-quiz-default="off"` 都一樣。`content.json` 逐位元相同（`cmp` 通過）。

## 二、建議做法：疊在 #116 上，另開一個 draft PR
| 做法 | 後果 | 信心 | 成本 |
|---|---|---|---|
| **A（建議）**：從 #116 分支切 `feat/mag-shared-engine`，PR 的 base 設成 #116 分支 | 審查範圍只有「共用化」這一塊；#116 先合，這個再改 base 到 main。 | 高 | 低：把 `repo-stage/` 的檔案複製過去，約 10 個工具呼叫 |
| B：等 #116 合併，再從 main 開新 PR | 沒有疊 PR 的問題，但 Paul 要等 #116 才看得到。 | 高 | 低 |
| C：直接在 #116 加 commit | #116 變大，審查範圍混在一起；#116 仍是 draft，Paul 還沒說「發」。 | 中 | 低 |

## 三、會動到哪些檔（相對 #116 分支）
| 動作 | 檔案 | 說明 |
|---|---|---|
| 改 | `frontend/public/mag/_core/mag-core.js`、`quiz.js` | 換成共用版（設定改由 `<body data-*>` 讀）。 |
| 刪／改名 | `frontend/public/mag/_core/mag-core.css`、`quiz.css` | 合併成 `_core/themes/classic/theme.css`（內容原文串接）。目前只有 `buffett/index.html` 在用。 |
| 加 | `frontend/public/mag/_core/themes/blog/theme.css` | 部落格風主題（預設）。 |
| 改 | `frontend/public/mag/buffett/index.html` | 由 `build-article.py` 重新產生（見上一節的差別）。 |
| 改 | `tools/mag-check/check.js`、`schema/mag-article.schema.json`、`README.md` | 加 think／illus／practice、`--kids`、風格檢查；schema 路徑改成先找 `tools/mag-check/schema/`。 |
| 加 | `tools/mag-check/styles/illustration-styles.json` | 風格檔。 |
| 加 | `frontend/public/mag/pokemon/`（`index.html`、`content.json`、`font.woff2`、`images/*.webp`，約 1.0 MB） | 寶可夢樣品；**這一項要等 Paul 決定要不要放**，不放就只做共用化。 |
| 改 | `frontend/next.config.ts` | 改寫清單要加新文章的代號。建議改成 `"/mag/:slug([a-z][a-z0-9-]*)"` 一條規則，之後新文章不用再改設定；`_core` 以底線開頭，不會被吃掉。 |
| 不動 | `frontend/public/mag/{wright,apple,musk}/` | 舊三篇用各自的 `mag.js`，不在共用引擎裡。#116 已經動過它們的 `mag.js`（記住讀法），這個 PR 不再碰。 |

產生檔案的指令（在 engine-shared 裡）：
```
python3 tools/stage-for-repo.py --out <暫存根目錄> \
  --article buffett=rebuilt/buffett/content.json,rebuilt/buffett/article.config.repo.json \
  --article pokemon=rebuilt/pokemon/content.json,rebuilt/pokemon/article.config.json
```
暫存根目錄的結構就是 repo 的結構（`frontend/public/mag/...`、`tools/mag-check/...`），複製過去即可。

## 四、build 工具要不要進 repo
- **先不放**（建議）：repo 只放「產出的檔案」（`_core/`、各篇資料夾、`tools/mag-check/`）。好處：最小、不帶 4.6 MB 的 `Huninn.ttf`。壞處：重建要在這台 box 上做，別的機器重現不了。
- **之後再放**：把 `engine/`、`themes/`、`tools/build-article.py`、`tools/build-image-prompts`、`tools/stage-for-repo.py` 放到 `tools/mag/`，字型改成建置時下載（來源 github.com/google/fonts，SIL OFL）或用 Git LFS。

## 五、風險
1. **#116 還是 draft、Paul 還沒說「發」**：疊在上面的 PR 也不能合；如果 #116 被改，這個要 rebase。
2. **合併 main 會順帶上線別的東西**：先前已發現合併 #116 也會帶出 #114。接共用版前要先確認 base 與 diff 範圍。
3. **刊物編號**：現有 repo 裡，萊特兄弟是第 1 篇、蘋果是第 2 篇、馬斯克是第 3 篇，巴菲特試點寫第 5 篇；寶可夢樣品的 `meta.no` 是 1，和萊特兄弟撞號。Paul 要的「刊物編號」規則定案前，不要把 `pokemon` 放進 repo。
4. **網址與資源路徑**：Next 會把 `/mag/<slug>/` 轉成沒有結尾斜線，所以上線版全部用絕對路徑（`/mag/_core/...`、`/mag/<slug>/...`），圖的路徑在輸出的 `content.json` 裡也改成絕對路徑。已用 `tools/serve-staged.py`（模擬同樣的改寫、不轉址）冒煙測過。真正的 Next 還沒跑過（本機沒有裝 repo 依賴）。
5. **字型**：上線版用「這篇專用的 woff2 子集」（寶可夢約 126 KB）。文章內容改了，要重新產生字型子集，否則新字會退回系統字型。
6. **影響範圍小，但有一處行為變動**：`?quiz=off` 時「複製作答摘要」按鈕在部落格主題會正確隱藏（原寶可夢版沒隱藏）。
7. **舊三篇沒共用到**：「既有的也要改版」那一塊，共用引擎還沒接上它們；要另外排。
8. **自動部署**：`frontend/**` 一合併 main 就自動部署，所以合併前一定要看過預覽（網址加 `?quiz=1`）。
