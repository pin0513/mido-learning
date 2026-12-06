#!/usr/bin/env node
/* compare.js：同一篇文章「原版單檔」vs「共用版重建單檔」，在 390／1280 寬、多個狀態下各截一張整頁圖，並比對渲染後的 DOM 與文字。
 * 用法：node tools/compare.js            （內建 buffett、pokemon 兩組；輸出 compare/<名稱>/）
 * 像素差異由 tools/compare-diff.py 算。只關自己開的瀏覽器，不 pkill。 */
const pp = require('/workspace/tools-pptr/node_modules/puppeteer-core');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), IQ = path.resolve(ROOT, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PAIRS = [
  { name: 'buffett', orig: path.join(IQ, 'pilot-buffett/pilot-buffett.html'), neu: path.join(ROOT, 'rebuilt/buffett/buffett.html'),
    scenarios: [
      { id: 'initial', q: '' },
      { id: 'adv-english', q: '?level=adv&round=3' },
      { id: 'print-view', q: '?view=print' },
      { id: 'quiz-off', q: '?quiz=off' },
      { id: 'answered', q: '', steps: async p => { for (let i = 0; i < 3; i++) { await p.evaluate(i => { const w = document.querySelectorAll('.qwrap')[i]; const o = w && w.querySelector('.opt[data-k="A"]'); if (o) o.click(); }, i); await sleep(150); } } },
      { id: 'answered-b', q: '?level=adv', steps: async p => { for (let i = 0; i < 4; i++) { await p.evaluate(i => { const w = document.querySelectorAll('.qwrap')[i]; const o = w && w.querySelector('.opt[data-k="B"]'); if (o) o.click(); }, i); await sleep(150); } } }
    ] },
  { name: 'pokemon', orig: path.join(IQ, 'pilot-pokemon/pilot-pokemon.html'), neu: path.join(ROOT, 'rebuilt/pokemon/pokemon.html'),
    scenarios: [
      { id: 'initial', q: '' },
      { id: 'bilingual', q: '?round=2' },
      { id: 'english', q: '?round=3' },
      { id: 'quiz-off', q: '?quiz=off' },
      { id: 'answered', q: '', steps: async p => { for (let k = 0; k < 6; k++) { await p.evaluate(() => { const w = [...document.querySelectorAll('.qwrap')].find(w => !w.querySelector('.fb.good')); const o = w && w.querySelector('.opt:not([aria-disabled="true"])'); if (o) o.click(); }); await sleep(180); } } },
      { id: 'badge', q: '?fast=1', steps: async p => {
        await p.evaluate(() => document.querySelector('.pr-main').click());
        await p.waitForFunction(() => document.querySelector('[data-practice]').dataset.state === 'ready20', { timeout: 20000 });
        await p.evaluate(() => document.querySelector('.pr-catch').click()); await sleep(500); } }
    ] }
];
const NORM = `(() => {
  const b = document.body.cloneNode(true);
  b.querySelectorAll('script,style').forEach(e => e.remove());
  const pop = b.querySelector('#pop'); if (pop) pop.remove();
  b.querySelectorAll('.qwrap[data-node]').forEach(e => e.removeAttribute('data-node'));   /* 共用版（沿用寶可夢版引擎）多了 data-node，純加法 */
  for (const k of ['quizDefault', 'roundDefault', 'titleTpl', 'rtMode', 'noteTag', 'voice', 'analogyZh', 'analogyEn']) delete b.dataset[k];
  let h = b.innerHTML.replace(/data:[a-z\\/+-]+;base64,[A-Za-z0-9+\\/=]+/g, 'DATA').replace(/\\s+/g, ' ').replace(/> </g, '><');
  return { title: document.title, html: h, text: document.body.innerText.replace(/\\s+/g, ' ').trim(), cls: document.body.className, dataset: JSON.stringify(Object.fromEntries(Object.entries(b.dataset).sort())) };
})()`;
(async () => {
  const browser = await pp.launch({ executablePath: '/opt/google/chrome/chrome', headless: 'new', args: ['--no-sandbox'] });
  const summary = [];
  for (const pair of PAIRS) {
    const dir = path.join(ROOT, 'compare', pair.name); fs.mkdirSync(dir, { recursive: true });
    for (const sc of pair.scenarios) for (const w of [390, 1280]) {
      const res = {};
      for (const [tag, file] of [['orig', pair.orig], ['new', pair.neu]]) {
        const ctx = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
        const p = await ctx.newPage();
        await p.setViewport({ width: w, height: 900, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
        const errs = [], reqs = [];
        p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
        p.on('request', r => { const u = r.url(); if (!/^(file:|data:|blob:|about:)/.test(u)) reqs.push(u); });
        await p.goto('file://' + file + sc.q, { waitUntil: 'networkidle0' });
        await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 10000 });
        await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important} .ctl.sticky,.site{position:static!important}' });
        if (sc.steps) await sc.steps(p);
        await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));   // 圖片解碼完再截，避免截到空白
        await sleep(400);
        await p.evaluate(() => window.scrollTo(0, 0));
        await p.screenshot({ path: path.join(dir, `${sc.id}-${w}-${tag}.png`), fullPage: true });
        res[tag] = await p.evaluate(NORM); res[tag].errs = errs; res[tag].reqs = reqs;
        await p.close(); await ctx.close();
      }
      const o = res.orig, n = res.new;
      summary.push({ article: pair.name, scenario: sc.id, width: w, domEqual: o.html === n.html, textEqual: o.text === n.text, titleEqual: o.title === n.title, titles: [o.title, n.title], classEqual: o.cls === n.cls, bodyDatasetEqual: o.dataset === n.dataset,
        errs: { orig: o.errs, new: n.errs }, extReqs: { orig: o.reqs, new: n.reqs },
        firstDomDiff: o.html === n.html ? null : (() => { let i = 0; while (i < o.html.length && o.html[i] === n.html[i]) i++; return { at: i, orig: o.html.slice(Math.max(0, i - 80), i + 160), new: n.html.slice(Math.max(0, i - 80), i + 160) }; })() });
      console.log(pair.name, sc.id, w, 'dom', o.html === n.html, 'text', o.text === n.text);
    }
  }
  fs.writeFileSync(path.join(ROOT, 'compare', 'dom-summary.json'), JSON.stringify(summary, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
