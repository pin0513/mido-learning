# mag-check

檢查「100x學習天地」文章資料檔（`content.json`）有沒有壞。改完資料就跑一次。

```bash
cd tools/mag-check
npm ci
node check.js ../../frontend/public/mag/buffett/content.json   # 有錯誤時結束碼是 1
node check.js --kids ../../frontend/public/mag/pokemon/content.json
node check.js --kids --forbid='打鬥|打架|殺|武器|韓信|刀|刃|劍|手裡劍|苦無|戰|血|錯' ../../frontend/public/mag/ninja/content.json
bash check-all.sh   # broken.json 必須失敗，再檢查每一篇 content.json
```

`frontend/public/mag/<slug>/mag-check.json` 可以寫 `{"kids":true,"forbid":"…"}`。`check-all.sh` 會讀它。低年級加 `--kids`（每段中文 ≤ 60 字、每 2–3 段正文要有一題、圖說要有「示意圖」）。巴菲特這篇不加。

圖的 `src` 可以是 `images/….webp`，或上線用的 `/mag/<slug>/images/….webp`。兩種都會對到 content.json 旁邊的檔案。

`deploy-frontend.yml` 在 docker build 之前會跑 `check-all.sh`。沒過就不會上線。`frontend-image-smoke.yml` 也會跑。

檢查項目：
1. 符合 `schema/mag-article.schema.json`。
2. 每個 fact、段落、圖解、問答都有 `src`，而且每個 `src` 編號都在來源表裡。
3. 節點 id 不重複；頁面裡的節點存在、層級（入門／進階）對得上、每個節點只出現一次。
4. 問答的 `after`、`gate` 節點存在、在同一頁，`gate` 在問答之後。
5. 選擇題剛好一個 `correct`、預測題剛好一個 `actual`；其餘選項要標 `distractor` 並附 `note`；選擇題的干擾選項要有 `hint`；要有 `why`／`result`；問答的出處要被它列的 facts 涵蓋。
6. 回饋文字不能出現「錯、失敗、wrong、incorrect、fail」。
7. 算式（`checks`）由程式算，和資料寫的結果比對。
8. 點字查義 `<w k>` 的字都在字詞表；文字裡只允許 `<b>`、`<w>` 標籤。
9. 提示（不算錯）：同一個 fact 在入門與進階的出處不同時列出來。
10. `articleStyle` 必須在 `styles/illustration-styles.json`。
11. 呼吸小遊戲（`mode: "breath"`）要有 `ask` 和至少 2 個選項。
12. `--forbid=` 會掃正文（不含 svg 與 scene）。出現就當錯誤。

`test/broken.json` 是故意弄壞的檔，用來證明檢查真的會擋：`node check.js test/broken.json` 應該得到 6 個錯誤、3 個警告。
