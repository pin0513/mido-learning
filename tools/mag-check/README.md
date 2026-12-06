# mag-check

檢查「100x學習天地」文章資料檔（`content.json`）有沒有壞。改完資料就跑一次。

```bash
cd tools/mag-check
npm ci
node check.js ../../frontend/public/mag/buffett/content.json   # 有錯誤時結束碼是 1
```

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

`test/broken.json` 是故意弄壞的檔，用來證明檢查真的會擋：`node check.js test/broken.json` 應該得到 6 個錯誤、3 個警告。
