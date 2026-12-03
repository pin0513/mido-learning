#!/usr/bin/env node
/*
 * build-pdf：從 /mag 文章的 HTML 產生可下載的 PDF。
 * 每篇 = 入門版／進階版（content.js 的 level.beg、level.adv）× 閱讀模式 1／2／3（中文／中英對照／全英文），共 6 份。
 *
 *   node build-pdf.js                 # 重做 frontend/public/mag/ 下全部文章
 *   node build-pdf.js musk            # 只重做某一篇（可列多個 slug）
 *
 * 輸出：frontend/public/mag/<slug>/pdf/<slug>-<beg|adv>-r<1|2|3>.pdf
 *   文章頁「下載 PDF」按鈕（mag.js 的 updateRT）連到這些檔案，檔名規則改了兩邊要一起改。
 *
 * 做法：
 *   1. 用本機 HTTP 小伺服器把 frontend/public 當網站根目錄（/mag、/mag/<slug>、/mag/<slug>/ 的對應比照 next.config.ts 的 rewrites），
 *      不用 file://，所以頁內的絕對路徑（/mag/...）和線上一致。
 *   2. 列印前把同源連結（例如頁首的 /mag）改寫成 https://learn.paulfun.net，
 *      PDF 裡就不會留下 127.0.0.1 或 file://。有任何殘留會直接失敗。
 *   3. 版面由文章自己的 @media print 決定；<details> 全部展開、圖片改成立即載入、等字型載入完才列印。
 *
 * 環境變數：
 *   CHROME_BIN       Chrome／Chromium 路徑（預設自動找 google-chrome、chromium 等）
 *   PUBLIC_ROOT      靜態根目錄（預設 ../../frontend/public）
 *   OUT_DIR          改成輸出到 <OUT_DIR>/<slug>/（預設直接寫回 <PUBLIC_ROOT>/mag/<slug>/pdf/）
 *   PUBLIC_ORIGIN    同源連結要改寫成的網址（預設 https://learn.paulfun.net）
 * 需要 pdfinfo（poppler-utils）才會印頁數；沒有就印 ?。
 */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const PUBLIC_ROOT = path.resolve(process.env.PUBLIC_ROOT || path.join(__dirname, '..', '..', 'frontend', 'public'));
const OUT_DIR = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : null;
const PUBLIC_ORIGIN = (process.env.PUBLIC_ORIGIN || 'https://learn.paulfun.net').replace(/\/$/, '');
const LV = {beg: '入門版', adv: '進階版'}, MODE = ['', '中文', '中英對照', '全英文'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
};

function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'];
  for (const dir of (process.env.PATH || '').split(path.delimiter))
    for (const n of names) { const p = path.join(dir, n); if (fs.existsSync(p)) return p; }
  for (const p of ['/opt/google/chrome/chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if (fs.existsSync(p)) return p;
  console.error('找不到 Chrome／Chromium，請設定環境變數 CHROME_BIN');
  process.exit(1);
}

// 比照 frontend/next.config.ts 的 rewrites：/mag → 索引頁；/mag/<slug>、/mag/<slug>/ → 該篇 index.html
function rewrite(p) {
  if (p === '/mag' || p === '/mag/') return '/mag/index.html';
  const m = p.match(/^\/mag\/([\w-]+)\/?$/);
  if (m) return '/mag/' + m[1] + '/index.html';
  if (p.endsWith('/')) return p + 'index.html';
  return p;
}

function startServer() {
  const root = PUBLIC_ROOT.endsWith(path.sep) ? PUBLIC_ROOT : PUBLIC_ROOT + path.sep;
  const server = http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
    catch (e) { res.writeHead(400); res.end(); return; }
    const file = path.normalize(path.join(PUBLIC_ROOT, rewrite(pathname)));
    if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(err.code === 'ENOENT' ? 404 : 500); res.end(err.code === 'ENOENT' ? 'Not found' : 'Error'); return; }
      res.writeHead(200, {'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'});
      res.end(data);
    });
  });
  return new Promise((resolve, reject) => { server.on('error', reject); server.listen(0, '127.0.0.1', () => resolve(server)); });
}

(async () => {
  const magDir = path.join(PUBLIC_ROOT, 'mag');
  let slugs = process.argv.slice(2);
  if (!slugs.length) slugs = fs.existsSync(magDir) ? fs.readdirSync(magDir).filter(n => fs.existsSync(path.join(magDir, n, 'index.html'))).sort() : [];
  if (!slugs.length) { console.error('在 ' + magDir + ' 找不到任何文章'); process.exit(1); }
  for (const s of slugs) if (!fs.existsSync(path.join(magDir, s, 'index.html'))) { console.error('找不到文章：' + path.join(magDir, s, 'index.html')); process.exit(1); }

  const server = await startServer();
  const base = 'http://127.0.0.1:' + server.address().port;
  console.log('靜態根目錄：' + PUBLIC_ROOT + '\n本機伺服器：' + base);
  const browser = await puppeteer.launch({executablePath: findChrome(), headless: 'new', args: ['--no-sandbox']});
  let bad = 0;
  try {
    for (const slug of slugs) {
      const page = await browser.newPage();
      await page.setViewport({width: 820, height: 1180});
      page.on('request', req => { if (req.url().startsWith('file:')) console.warn('⚠ 仍有 file:// 請求：' + req.url()); });
      const url = (lv, r) => `${base}/mag/${slug}/?${lv ? `level=${lv}&round=${r}&` : ''}as=visitor`;
      await page.goto(url(), {waitUntil: 'networkidle0', timeout: 60000});
      const meta = await page.evaluate(() => ({slug: document.body.dataset.slug, title: document.body.dataset.pdfTitle,
        levels: window.MAG_CONTENT ? Object.keys(window.MAG_CONTENT.level) : []}));
      if (meta.slug !== slug || !meta.levels.length) { console.error(`略過 ${slug}：<body> 的 data-slug 不符，或 content.js 沒有 level：` + JSON.stringify(meta)); bad++; await page.close(); continue; }
      const outDir = OUT_DIR ? path.join(OUT_DIR, slug) : path.join(magDir, slug, 'pdf');
      fs.mkdirSync(outDir, {recursive: true});
      for (const lv of meta.levels) for (const r of [1, 2, 3]) {
        await page.goto(url(lv, r), {waitUntil: 'networkidle0', timeout: 60000});
        await page.evaluate(async () => {
          document.querySelectorAll('details').forEach(d => d.open = true);
          document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
          await document.fonts.ready;
          await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; })));
        });
        // 同源連結（頁首 /mag 等）改成正式站網址，下載後的 PDF 才點得開；「#」開頭的頁內錨點不動
        const leaked = await page.evaluate((origin, publicOrigin) => {
          document.querySelectorAll('a[href]').forEach(a => {
            const h = a.getAttribute('href');
            if (h.startsWith('#')) return; // 頁內錨點（註腳 [1]、來源跳轉）要留成 PDF 內部連結，不能改成外部網址
            try { const u = new URL(h, location.href); if (u.origin === origin) a.setAttribute('href', publicOrigin + u.pathname + u.search + u.hash); } catch (e) {}
          });
          return [...document.querySelectorAll('a[href]')].filter(a => !a.getAttribute('href').startsWith('#')).map(a => a.href).filter(h => /^file:|127\.0\.0\.1|localhost/.test(h));
        }, base, PUBLIC_ORIGIN);
        const fontOk = await page.evaluate(() => document.fonts.check('16px "Noto Sans TC"') && document.fonts.check('16px Nunito'));
        const out = path.join(outDir, `${slug}-${lv}-r${r}.pdf`);
        const label = `${meta.title}（${LV[lv] || lv}・${MODE[r]}）`;
        await page.pdf({path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
          headerTemplate: '<span></span>',
          footerTemplate: `<div style="width:100%;font-size:8px;color:#667068;text-align:center;font-family:sans-serif">100x學習天地　${esc(label)}　<span class="pageNumber"></span> / <span class="totalPages"></span></div>`});
        let pages = '?';
        try { pages = /Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [out]).toString())[1]; } catch (e) {}
        const kb = Math.round(fs.statSync(out).size / 1024);
        const warn = [!fontOk && '字型沒載入', kb < 80 && '檔案太小', pages === '1' && '只有 1 頁', leaked.length && '連結殘留本機網址：' + leaked.join(' ')].filter(Boolean);
        if (warn.length) bad++;
        console.log(`${slug}/${path.basename(out)}  ${pages} 頁  ${kb} KB${warn.length ? '  ⚠ ' + warn.join('、') : ''}`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (bad) { console.error(bad + ' 項有問題'); process.exit(1); }
})().catch(err => { console.error(err); process.exit(1); });
