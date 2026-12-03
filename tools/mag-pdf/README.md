# tools/mag-pdf：/mag 文章的 PDF 產生腳本

從 `frontend/public/mag/<slug>/` 的文章 HTML 產生可下載的 PDF。每篇 6 份：入門版／進階版（beg／adv）× 閱讀模式 r1 中文／r2 中英對照／r3 全英文，A4。

這是**手動腳本**，沒有放進 CI（理由見最下面）。改了文章內容（`content.js`、樣式）之後，要自己重跑並把 PDF 一起提交。

## 需要什麼

| 項目 | 說明 |
|---|---|
| Node.js 18 以上 | 開發環境用 22 |
| `puppeteer-core` 23.11.1 | 在這個資料夾 `npm ci`（版本鎖在 `package.json`、`package-lock.json`）；不會下載瀏覽器 |
| Chrome 或 Chromium | 自己裝；腳本會找 `google-chrome`、`chromium` 等，找不到就設 `CHROME_BIN` |
| `pdfinfo`（poppler-utils） | 可選，用來印頁數；沒有也能產 PDF |
| 網路 | 要能連 Google Fonts（Noto Sans TC、Nunito），字型不在 repo 裡 |

Ubuntu：`sudo apt-get install poppler-utils`，Chrome 另外裝。

## 怎麼用

    cd tools/mag-pdf
    npm ci
    node build-pdf.js            # 全部文章（wright、apple、musk）= 18 份
    node build-pdf.js musk       # 只重做某一篇（可列多個 slug）

輸出直接覆蓋 `frontend/public/mag/<slug>/pdf/<slug>-<beg|adv>-r<1|2|3>.pdf`。
文章頁的「下載 PDF」按鈕（`mag.js` 的 `updateRT()`）連到這些檔案，檔名規則改了兩邊要一起改。

環境變數（都可選）：

| 變數 | 預設 | 用途 |
|---|---|---|
| `CHROME_BIN` | 自動找 | Chrome／Chromium 路徑 |
| `PUBLIC_ROOT` | `../../frontend/public` | 網站靜態根目錄 |
| `OUT_DIR` | 寫回 `PUBLIC_ROOT/mag/<slug>/pdf/` | 設了就改輸出到 `<OUT_DIR>/<slug>/`，不動 repo |
| `PUBLIC_ORIGIN` | `https://learn.paulfun.net` | 同源連結改寫後的網址 |

## 它怎麼做

1. 用本機 HTTP 伺服器（隨機埠，只聽 127.0.0.1）以 `frontend/public` 為根目錄，`/mag/<slug>` 的對應比照 `frontend/next.config.ts` 的 rewrites。不用 `file://`，頁內 `/mag/...` 絕對路徑和線上一致。
2. 對每篇依 `content.js` 的 `level` 和 round 1–3 開 `?level=&round=&as=visitor`，展開所有 `<details>`、圖片改立即載入、等字型載入完。
3. **列印前把同源連結改寫成 `https://learn.paulfun.net`**（例如頁首連回 `/mag`），所以 PDF 裡不會有 `127.0.0.1` 或 `file://`。頁內錨點（`#src-1` 這類註腳跳轉）不改，維持 PDF 內部連結。改寫後還有殘留的話會直接失敗。
4. 用 Chrome 的 `page.pdf` 輸出，頁尾是「100x學習天地　標題（程度・模式）　頁碼 / 總頁數」。版面由文章自己的 `@media print` 決定。
5. 每份檢查：字型有載入、檔案不會太小（< 80 KB）、不是只有 1 頁、連結沒有本機網址；有問題就印 `⚠` 並以非 0 結束。

新文章只要 `<body data-slug="..." data-pdf-title="...">` 且 `content.js` 有 `level.beg`、`level.adv`，放進 `frontend/public/mag/<slug>/index.html` 就會被自動收進來。

## 提交時要注意

- 根目錄 `.gitignore` 有 `*.jpg`，新增的文章圖片要 `git add -f`；PDF 不受影響。
- 每份 PDF 約 2–4 MB，18 份重做後一起提交會讓 repo 多約 55 MB，所以只在文章內容真的變了時才重做，而且只重做變動的那一篇。
- PDF 的內容和 `frontend/**` 一起走一般的部署流程（合併進 main 才會上線）。

## 為什麼沒放進 CI

- 要在 CI 裝 Chrome、下載 Google Fonts，並重產 18 份 PDF；每次耗時、依賴外部網站（字型），失敗時不好判斷是程式問題還是網路問題。
- Chrome 版本不同，PDF 的字型子集和位元組都會不一樣，CI 重產和人工提交的檔案每次都會有差異，沒法拿來「比對有沒有漏重做」。
- 目前只有三篇、很少改，手動跑比維護 CI 便宜。之後文章多了，再考慮另開一個只在 `workflow_dispatch` 手動觸發的 job。
