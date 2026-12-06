#!/usr/bin/env node
/* smoke-staged.js：對「stage-for-repo.py 排出來的上線版」做冒煙測試（絕對路徑 /mag/_core、/mag/<slug>）。
 * 用法：先用 tools/serve-staged.py 開伺服器（它模擬 Next 的 /mag/<slug> 改寫、不轉址），再
 *   node tools/smoke-staged.js http://127.0.0.1:<port> slug1[:字型family] slug2 ...
 * 每篇檢查：頁面載入、沒有頁面錯誤、沒有 404、?quiz=1 有題目、不加參數依 data-quiz-default 決定、沒有外部請求、（有字型的）字型載入。 */
const pp = require('/workspace/tools-pptr/node_modules/puppeteer-core');
const [base, ...slugs] = process.argv.slice(2); if (!base || !slugs.length) { console.error('用法見檔頭'); process.exit(2); }
const res = []; let fails = 0; const ok = (n, c, i) => { res.push((c ? 'PASS ' : 'FAIL ') + n + (i ? '  — ' + i : '')); if (!c) fails++; };
(async () => {
  const b = await pp.launch({ executablePath: '/opt/google/chrome/chrome', headless: 'new', args: ['--no-sandbox'] });
  try {
    for (const spec of slugs) {
      const [slug, fam] = spec.split(':');
      for (const [label, q, wantQuiz] of [['?quiz=1', '?quiz=1', true], ['?quiz=off', '?quiz=off', false]]) {
        const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true });
        const errs = [], bad = [], ext = [];
        p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/favicon|404 \(File not found\)/.test(m.text())) errs.push(m.text()); });
        p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url())) bad.push(r.status() + ' ' + r.url()); });
        p.on('request', r => { if (!r.url().startsWith(base) && !/^(data:|blob:|about:)/.test(r.url())) ext.push(r.url()); });
        await p.goto(`${base}/mag/${slug}${q}`, { waitUntil: 'networkidle0' });
        await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 10000 });
        const n = await p.$$eval('.qwrap', e => e.length), t = await p.$eval('#mag-title', e => e.innerText);
        ok(`${slug} ${label}：載入、標題有字`, t.trim().length > 2, t.slice(0, 20));
        ok(`${slug} ${label}：${wantQuiz ? '有' : '沒有'}題目`, wantQuiz ? n > 0 : n === 0, 'qwrap=' + n);
        const imgs = await p.$$eval('img', e => e.map(i => i.complete && i.naturalWidth > 0));
        ok(`${slug} ${label}：圖片都載入（${imgs.length} 張）`, imgs.every(Boolean));
        ok(`${slug} ${label}：沒有頁面錯誤、沒有 404`, !errs.length && !bad.length, errs.concat(bad).join(' | '));
        ok(`${slug} ${label}：沒有外部請求`, !ext.length, ext.join(' | '));
        if (fam && wantQuiz) ok(`${slug}：字型 ${fam} 載入`, await p.evaluate(f => document.fonts.check('20px ' + f) && [...document.fonts].some(x => x.family.includes(f) && x.status === 'loaded'), fam));
        await p.close();
      }
    }
  } catch (e) { ok('腳本沒有中途出錯', false, String(e.stack || e)); } finally { await b.close(); }
  console.log(res.join('\n') + `\n\n${res.length - fails} / ${res.length} PASS，${fails} FAIL`); process.exit(fails ? 1 : 0);
})();
