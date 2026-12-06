#!/usr/bin/env node
/* verify-article.js：任何一篇文章的通用自動驗證（不寫死題目 id）。
 * 用法：node tools/verify-article.js --html path/to/<slug>.html --content path/to/content.json [--out path/to/shots] [--result path/to/VERIFY-RESULT.txt] [--profile kids|reader]
 * --profile kids（預設，低年級）：字 ≥ 13px；整頁文字都不准出現「錯／失敗／wrong／incorrect／fail」。
 * --profile reader（較大的讀者，如巴菲特雙層級）：字 ≥ 12px；只檢查回饋框（.fb）與答案頁（.answers）不出現「錯」類字（故事正文可以寫「犯錯」）。
 * 點字查義的 <w> 是行內詞語，不算「可按元件 ≥ 44px」。
 * 做的事（390 手機、1280 桌機、768 平板、320 小手機）：
 *  - 頁面載入、標題有字、沒有頁面錯誤、沒有任何外部請求（單檔必須離線可開）
 *  - 版面：沒有橫向捲動、沒有元素超出視窗、可按元件 ≥ 44px、沒有 < 13px 的字、按鈕標籤不重疊
 *  - 依 content.json 的每個程度（beg／adv）逐題作答：choice 先選一個不是答案的、再選答案；predict／think 選第一個；
 *    回饋要有字、不出現「錯／失敗／wrong／incorrect／fail」；預測題作答前，閘門內的節點是藏起來的、作答後打開
 *  - 作答只存 localStorage（鍵數 = 題數）、重新整理後還在、按「清除」全部清掉
 *  - 有 practice（小遊戲）時：還沒數就抓不會得勳章、數到一半就抓是溫和提醒且數字不歸零、數到完才能抓、勳章存 localStorage、重新整理還在
 *  - English 模式：中文被隱藏、沒有 wrong／fail
 * 只關自己開的瀏覽器（browser.close()），不 pkill。 */
const pp = require('/workspace/tools-pptr/node_modules/puppeteer-core');
const path = require('path'), fs = require('fs');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const HTML = path.resolve(arg('--html', '')), CONTENT = path.resolve(arg('--content', ''));
if (!fs.existsSync(HTML) || !fs.existsSync(CONTENT)) { console.error('用法：node verify-article.js --html <單檔.html> --content <content.json> [--out shots/] [--result VERIFY-RESULT.txt]'); process.exit(2); }
const OUT = path.resolve(arg('--out', path.join(path.dirname(HTML), 'shots'))), RESULT = path.resolve(arg('--result', path.join(path.dirname(HTML), 'VERIFY-RESULT.txt')));
fs.mkdirSync(OUT, { recursive: true });
const FILE = 'file://' + HTML, content = JSON.parse(fs.readFileSync(CONTENT, 'utf8')), slug = content.slug, nodes = new Map(content.nodes.map(n => [n.id, n]));
const PROFILE = arg('--profile', 'kids'), MINFS = PROFILE === 'reader' ? 12 : 13;
const BAD = /錯|失敗|\bwrong\b|\bincorrect\b|\bfail(ed|ure)?\b/i, sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; let fails = 0;
const ok = (name, cond, info) => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!cond) fails++; };
async function newPage(b, w, h, mobile) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  p._errs = []; p._reqs = [];
  p.on('pageerror', e => p._errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') p._errs.push('console:' + m.text()); });
  p.on('request', r => { const u = r.url(); if (!/^(file:|data:|blob:|about:)/.test(u)) p._reqs.push(u); });
  return p;
}
const shot = (p, name, o) => p.screenshot({ path: path.join(OUT, name), ...(o || {}) });
async function scrollToEl(p, sel) { await p.$eval(sel, e => e.scrollIntoView({ block: 'center' })); await sleep(220); }
async function layout(p, label) {
  const r = await p.evaluate((MINF) => {
    const vw = document.documentElement.clientWidth, out = { hscroll: document.documentElement.scrollWidth > vw + 1, over: [], small: [], tiny: [], overlap: [] };
    const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('.gated,[hidden]') && !(e.closest('details:not([open])') && !e.matches('summary')); };
    document.querySelectorAll('body *').forEach(e => { if (!vis(e) || e.closest('svg')) return; const r = e.getBoundingClientRect(); if (r.right > vw + 1 || r.left < -1) out.over.push(e.tagName + '.' + e.className + ' ' + Math.round(r.left) + '→' + Math.round(r.right)); });
    document.querySelectorAll('button,a[href],summary,[role=button]').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (e.closest('.sr') || e.classList.contains('cite') || e.tagName === 'W') return; if (r.height < 43.5 || r.width < 43.5) out.small.push((e.className || e.tagName) + ' ' + Math.round(r.width) + '×' + Math.round(r.height) + ' ' + (e.textContent || '').trim().slice(0, 12)); });
    const wk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = wk.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('svg,script,style,textarea') || !vis(e)) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < MINF) out.tiny.push(fs + ' ' + t.slice(0, 14)); }
    const boxes = [...document.querySelectorAll('.opt,.qbtn,.pr-main,.pr-catch,.tg,.chip,.seg button,.icon-btn,.hdr-badge,.brand')].filter(vis).map(e => ({ e, r: e.getBoundingClientRect() }));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i].r, b = boxes[j].r; if (boxes[i].e.contains(boxes[j].e) || boxes[j].e.contains(boxes[i].e)) continue; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 2 && oy > 2) out.overlap.push((boxes[i].e.className || boxes[i].e.tagName) + ' × ' + (boxes[j].e.className || boxes[j].e.tagName)); }
    return out;
  }, MINFS);
  ok(`${label} 沒有橫向捲動`, !r.hscroll); ok(`${label} 沒有元素超出視窗左右`, r.over.length === 0, r.over.slice(0, 4).join('; '));
  ok(`${label} 可按元件至少 44px`, r.small.length === 0, r.small.slice(0, 4).join('; ')); ok(`${label} 沒有小於 ${MINFS}px 的字`, r.tiny.length === 0, r.tiny.slice(0, 4).join('; '));
  ok(`${label} 按鈕與標籤沒有互相重疊`, r.overlap.length === 0, r.overlap.slice(0, 4).join('; '));
}
const pageText = p => PROFILE === 'reader' ? p.evaluate(() => [...document.querySelectorAll('.fb,.answers')].map(e => e.innerText).join('\n')) : p.evaluate(() => document.body.innerText);
const clickOpt = async (p, qid, idx) => { await scrollToEl(p, `.qwrap[data-q="${qid}"]`); const o = await p.$$(`.qwrap[data-q="${qid}"] .opt`); await o[idx].click(); await sleep(150); };
const fbText = (p, qid) => p.$eval(`.qwrap[data-q="${qid}"]`, e => (e.querySelector('.fb') || {}).innerText || '');
async function fresh(b, w, h, mobile, q) { const p = await newPage(b, w, h, mobile); await p.goto(FILE + (q || ''), { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' }); await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 10000 }); await sleep(250); return p; }

(async () => {
  const browser = await pp.launch({ executablePath: '/opt/google/chrome/chrome', headless: 'new', args: ['--no-sandbox'] });
  try {
    const levels = Object.keys(content.levels);
    for (const lv of levels) {
      const L = content.levels[lv], ids = L.pages.flatMap(pg => pg.nodes), quizzes = ids.map(i => nodes.get(i)).filter(n => n.type === 'quiz'), tag = `[${lv}]`;
      const m = await fresh(browser, 390, 844, true, `?level=${lv}&fast=1`);
      ok(`${tag} 頁面載入、標題有字`, (await m.$eval('#mag-title', e => e.innerText)).trim().length > 2);
      ok(`${tag} 渲染的頁數 = 資料的頁數`, (await m.$$eval('#mag-body .page', e => e.length)) === L.pages.length);
      await shot(m, `01-mobile-top-390-${lv}.png`); await layout(m, `${tag} 手機(初始)`);
      await m.evaluate(() => { const s = document.querySelector('.srcs'); if (s && s.tagName === 'DETAILS') s.open = true; }); await layout(m, `${tag} 手機(來源展開)`); await m.evaluate(() => { const s = document.querySelector('.srcs'); if (s && s.tagName === 'DETAILS') s.open = false; });
      // 預測題：作答前閘門內的節點先藏起來
      for (const q of quizzes.filter(q => q.kind === 'predict' && q.gate && q.gate.length)) {
        ok(`${tag} ${q.id} 沒猜之前，閘門內的節點被藏起來`, await m.evaluate(g => g.every(id => { const e = document.querySelector(`[data-node="${id}"]`); return !e || e.classList.contains('gated'); }), q.gate));
      }
      let allText = '';
      for (const q of quizzes) {
        const id = q.id; await scrollToEl(m, `.qwrap[data-q="${id}"]`);
        if (q.kind === 'choice') {
          const wrong = q.options.findIndex(o => !o.correct), right = q.options.findIndex(o => o.correct);
          await clickOpt(m, id, wrong); const t1 = await fbText(m, id); ok(`${tag} ${id} 沒選到答案時有溫和回饋、沒有「錯」`, t1.length > 8 && !BAD.test(t1), t1.replace(/\n/g, ' ').slice(0, 50));
          await clickOpt(m, id, right); const t2 = await fbText(m, id); ok(`${tag} ${id} 選到答案有說明`, t2.length > 8 && !BAD.test(t2), t2.replace(/\n/g, ' ').slice(0, 50));
        } else {
          await clickOpt(m, id, 0); const t = await fbText(m, id); ok(`${tag} ${id}（${q.kind}）有回饋、沒有「錯」`, t.length > 8 && !BAD.test(t), t.replace(/\n/g, ' ').slice(0, 50));
        }
        allText += '\n' + await pageText(m);
      }
      if (quizzes.length) {
        ok(`${tag} 全部題目作答後，頁面文字不含「錯／失敗」`, !BAD.test(allText), (allText.match(BAD) || [''])[0]);
        ok(`${tag} 作答後閘門打開：沒有被藏的節點`, await m.evaluate(() => document.querySelectorAll('.gated').length === 0));
        ok(`${tag} 作答只存 localStorage（鍵數 = ${quizzes.length} 題）`, await m.evaluate(() => Object.keys(localStorage).filter(k => k.includes(':q:')).length) === quizzes.length);
        await m.reload({ waitUntil: 'networkidle0' }); await sleep(300);
        ok(`${tag} 重新整理後：作答還在`, await m.evaluate(id => !!document.querySelector(`.qwrap[data-q="${id}"] .fb`), quizzes[0].id));
      }
      for (const pr of ids.map(i => nodes.get(i)).filter(n => n.type === 'practice')) {
        const key = 'mag:' + slug + ':badge:' + pr.data.badge.id; await scrollToEl(m, '.practice');
        ok(`${tag} 小遊戲：一開始「抓」是停用狀態`, await m.$eval('.pr-catch', e => e.getAttribute('aria-disabled') === 'true'));
        await m.click('.pr-catch'); await sleep(200); ok(`${tag} 小遊戲：還沒數就抓，不會得勳章`, await m.evaluate(k => !localStorage.getItem(k), key));
        await m.click('.pr-main'); await m.waitForFunction(() => +document.querySelector('.pr-num').textContent >= 5, { timeout: 10000 });
        await m.click('.pr-catch'); await sleep(250);
        const msg = await m.$eval('.pr-msg', e => e.innerText), n1 = +(await m.$eval('.pr-num', e => e.textContent));
        ok(`${tag} 小遊戲：數到一半就抓，是溫和提醒、數字不歸零`, msg.length > 6 && !BAD.test(msg) && n1 >= 5, msg.replace(/\n/g, ' ') + ' n=' + n1);
        await m.click('.pr-main'); await m.waitForFunction(c => +document.querySelector('.pr-num').textContent >= c, { timeout: 20000 }, pr.data.count); await sleep(300);
        ok(`${tag} 小遊戲：數滿後「抓」亮起`, await m.$eval('.pr-catch', e => e.getAttribute('aria-disabled') === 'false'));
        await m.click('.pr-catch'); await sleep(500);
        ok(`${tag} 小遊戲：完成後勳章存 localStorage、頁首勳章亮起`, await m.evaluate(k => !!localStorage.getItem(k) && (document.querySelector('[data-badge-slot]') || { dataset: { earned: '1' } }).dataset.earned === '1', key));
        await scrollToEl(m, '.pr-badge'); await shot(m, `06-mobile-badge-390-${lv}.png`); await layout(m, `${tag} 手機(拿到勳章)`);
        await m.reload({ waitUntil: 'networkidle0' }); await sleep(300); ok(`${tag} 小遊戲：重新整理後勳章還在`, await m.evaluate(k => !!localStorage.getItem(k), key));
      }
      // 三輪語言
      for (const r of ['2', '3']) { await m.evaluate(() => window.scrollTo(0, 0)); await m.click(`[data-round-btn="${r}"]`); await sleep(250); }
      const en = await pageText(m); ok(`${tag} English 模式文字沒有 wrong/fail`, !BAD.test(en), (en.match(BAD) || [''])[0]);
      ok(`${tag} English 模式：中文被隱藏`, await m.evaluate(() => [...document.querySelectorAll('#mag-body .zh')].every(e => getComputedStyle(e).display === 'none')));
      await layout(m, `${tag} 手機(English)`); await m.click('[data-round-btn="1"]'); await sleep(200);
      await scrollToEl(m, '#clear'); await m.click('#clear'); await sleep(300);
      ok(`${tag} 按「清除」：作答與勳章都清掉`, await m.evaluate(s => !Object.keys(localStorage).some(k => k.startsWith('mag:' + s + ':q:') || k.startsWith('mag:' + s + ':badge:')), slug));
      ok(`${tag} 手機流程：無頁面錯誤`, m._errs.length === 0, m._errs.join(' | ')); ok(`${tag} 手機流程：沒有任何外部請求`, m._reqs.length === 0, m._reqs.join(' | '));
      await m.evaluate(() => localStorage.clear()); await m.goto(FILE + `?level=${lv}`, { waitUntil: 'networkidle0' }); await m.evaluate(() => document.querySelectorAll('[data-act="skip"]').forEach(b => b.click())); await sleep(500);
      await shot(m, `full-mobile-390-${lv}.png`, { fullPage: true });
      const d = await fresh(browser, 1280, 900, false, `?level=${lv}`);
      await shot(d, `02-desktop-top-1280-${lv}.png`); await layout(d, `${tag} 桌機(初始)`);
      ok(`${tag} 桌機：目錄出現`, await d.$eval('.toc', e => getComputedStyle(e).display !== 'none'));
      await d.evaluate(() => document.querySelectorAll('[data-act="skip"]').forEach(b => b.click())); await sleep(400);
      await layout(d, `${tag} 桌機(題目展開後)`); await shot(d, `full-desktop-1280-${lv}.png`, { fullPage: true });
      ok(`${tag} 桌機流程：無頁面錯誤`, d._errs.length === 0, d._errs.join(' | ')); ok(`${tag} 桌機流程：沒有任何外部請求`, d._reqs.length === 0, d._reqs.join(' | '));
      const t = await newPage(browser, 768, 900, false); await t.goto(FILE + `?level=${lv}`, { waitUntil: 'networkidle0' }); await layout(t, `${tag} 平板 768`);
      const t2 = await newPage(browser, 320, 700, true); await t2.goto(FILE + `?level=${lv}`, { waitUntil: 'networkidle0' }); await layout(t2, `${tag} 小手機 320`);
    }
  } catch (e) { ok('驗證腳本沒有中途出錯', false, String(e && e.stack || e)); }
  finally { await browser.close(); }
  const out = `驗證檔：${HTML}\n` + results.join('\n') + `\n\n${results.length - fails} / ${results.length} PASS，${fails} FAIL\n`;
  fs.writeFileSync(RESULT, out); console.log(out); process.exit(fails ? 1 : 0);
})();
