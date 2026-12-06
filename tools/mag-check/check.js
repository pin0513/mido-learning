#!/usr/bin/env node
/* mag-check v1（engine-shared）：驗證文章資料 content.json
 *  用法：node check.js <content.json> [--kids] [--styles <風格檔>]
 *  --kids：低年級規則（每段中文 ≤ 60 字、每 2–3 段正文要有一題、圖說要標「示意圖」）。
 *  風格檔找法：--styles 指定 > content.json 旁的 styles/illustration-styles.json > 共用版的 styles/illustration-styles.json。
 *  1 符合 schema（ajv）
 *  2 每個 fact 都有 src、src 都存在於 sources；p／fig／quiz 都有 src 且存在
 *  3 節點 id 不重複；每頁的節點都存在、屬於該程度（layers）；每個節點只出現在一頁
 *  4 題目：after 與 gate 的節點存在、同一頁、gate 在題目之後；choice 剛好一個 correct；predict 剛好一個 actual；
 *     其餘選項必須標 distractor 並寫 note（不是史實）；choice 的錯誤選項要有 hint；why／result 有值；題目 src 要被其 facts 的 src 涵蓋
 *  5 回饋文字不得出現「錯」「失敗」「wrong」「incorrect」
 *  6 checks 的算式用程式驗算
 *  7 <w k> 的字都在 lexicon；內文只准 <b>、<w>
 *  8 同一個 fact 在入門與進階的出處差異（提示）
 * 結束碼：有錯誤 1，只有警告 0。 */
const fs = require('fs'), path = require('path'), Ajv = require('ajv');
const args = process.argv.slice(2), KIDS = args.includes('--kids');
const FORBID_ARG = (args.find(a => a.startsWith('--forbid=')) || '').slice(9);
const argVal = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--styles');
if (!positional[0]) { console.error('用法：node check.js <content.json> [--kids] [--styles <風格檔>]'); process.exit(2); }
const file = path.resolve(positional[0]);
const schemaFile = [path.join(__dirname, 'schema/mag-article.schema.json'), path.join(__dirname, '../../schema/mag-article.schema.json')].find(f => fs.existsSync(f));   // 先找 tools/mag-check/schema/（repo 版位置），再找共用版 schema/
if (!schemaFile) { console.error('找不到 mag-article.schema.json'); process.exit(2); }
const schema = JSON.parse(fs.readFileSync(schemaFile, 'utf8'));
const c = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [], warns = [], info = [];
const E = m => errs.push(m), W = m => warns.push(m);

const ajv = new Ajv({allErrors: true, strict: false});
const validate = ajv.compile(schema);
if (!validate(c)) for (const e of validate.errors.slice(0, 40)) E(`schema ${e.instancePath || '/'} ${e.message}${e.params && e.params.additionalProperty ? '：' + e.params.additionalProperty : ''}`);

const srcIds = new Set(c.sources.map(s => s.n));
const used = new Set();
const nodes = new Map();
for (const n of c.nodes) { if (nodes.has(n.id)) E(`節點 id 重複：${n.id}`); nodes.set(n.id, n); }
const needSrc = new Set(['p', 'fig', 'quiz']);

for (const [fid, f] of Object.entries(c.facts)) {
  if (fid !== f.id) E(`fact 鍵名與 id 不同：${fid}`);
  if (!f.src.length) E(`fact「${fid}」沒有 src`);
  for (const s of f.src) if (!srcIds.has(s)) E(`fact「${fid}」引用不存在的出處 [${s}]`);
}
for (const n of nodes.values()) {
  const src = n.src || [];
  if (needSrc.has(n.type) && !src.length) E(`${n.id}（${n.type}）沒有 src`);
  for (const s of src) { used.add(s); if (!srcIds.has(s)) E(`${n.id} 引用不存在的出處 [${s}]`); }
  if (n.type === 'p') {
    if (!n.facts || !n.facts.length) E(`${n.id}（p）沒有 facts`);
    for (const f of n.facts || []) {
      if (!c.facts[f]) E(`${n.id} 引用不存在的 fact「${f}」`);
      else { const miss = src.filter(s => !c.facts[f].src.includes(s)); if (miss.length) W(`${n.id} 的出處 [${miss}] 不在 fact「${f}」的出處清單`); }
    }
    for (const lay of n.layers) if (c.facts[(n.facts || [])[0]] && !c.facts[n.facts[0]].layers.includes(lay)) W(`${n.id} 的層級 ${lay} 不在 fact「${n.facts[0]}」的 layers`);
  }
  if (n.type === 'quiz') { for (const f of n.facts) if (!c.facts[f]) E(`${n.id} 引用不存在的 fact「${f}」`); }
}
for (const s of c.sources) if (!used.has(s.n)) W(`出處 [${s.n}] 沒有被任何節點引用`);

/* 內文標記 */
const lex = c.lexicon;
function checkMarkup(id, t) {
  if (typeof t !== 'string') return;
  const tags = t.match(/<\/?[a-zA-Z][^>]*>/g) || [];
  for (const g of tags) { if (!/^<\/?(b|w)(\s+k="[a-z]+")?>$/.test(g)) E(`${id} 內文有不准的標記：${g}`); }
  for (const m of t.matchAll(/<w k="([a-z]+)">/g)) if (!lex[m[1]]) E(`${id} 的 <w k="${m[1]}"> 不在 lexicon`);
}
for (const n of nodes.values()) { checkMarkup(n.id, n.zh); checkMarkup(n.id, n.en); }

/* 頁面 */
const seen = new Map();
for (const [lay, L] of Object.entries(c.levels)) {
  const pageOf = new Map();
  L.pages.forEach((pg, pi) => pg.nodes.forEach((id, ni) => {
    const n = nodes.get(id);
    if (!n) return E(`${lay} 頁 ${pg.id} 引用不存在的節點 ${id}`);
    if (!n.layers.includes(lay)) E(`${id} 放在 ${lay}，但它的 layers 是 ${n.layers}`);
    if (seen.has(id + '|' + lay)) E(`${id} 在 ${lay} 出現不只一次`);
    seen.set(id + '|' + lay, 1); pageOf.set(id, [pi, ni]);
  }));
  for (const n of nodes.values()) if (n.layers.includes(lay) && !pageOf.has(n.id)) E(`${n.id} 屬於 ${lay} 但沒有放進任何一頁`);
  for (const n of nodes.values()) {
    if (n.type !== 'quiz' || !n.layers.includes(lay)) continue;
    const qp = pageOf.get(n.id); if (!qp) continue;
    const ap = pageOf.get(n.after);
    if (!ap) E(`${n.id} 的 after「${n.after}」不在 ${lay}`);
    else { if (ap[0] !== qp[0]) E(`${n.id} 與 after 不在同一頁`); else if (ap[1] + 1 !== qp[1]) E(`${n.id} 沒有緊接在 after 後面`); }
    for (const g of n.gate || []) {
      const gp = pageOf.get(g);
      if (!gp) E(`${n.id} 的 gate「${g}」不在 ${lay}`);
      else if (gp[0] !== qp[0] || gp[1] <= qp[1]) E(`${n.id} 的 gate「${g}」要在同一頁、且在題目之後`);
    }
    if (n.kind === 'predict' && !(n.gate || []).length) E(`${n.id}（predict）沒有 gate`);
  }
}

/* 題目 */
const BAD = /錯|失敗|wrong|incorrect|fail/i;
const calc = (expr) => { if (!/^[0-9+\-*/(). ]+$/.test(expr)) throw new Error('算式含不准的字元：' + expr); return Function('"use strict";return (' + expr + ')')(); };
let nq = 0, nchk = 0;
for (const q of nodes.values()) {
  if (q.type !== 'quiz') continue; nq++;
  const keys = q.options.map(o => o.k); if (new Set(keys).size !== keys.length) E(`${q.id} 選項代號重複`);
  if (q.kind === 'think') {
    /* kids 擴充：「你會怎麼做」想一想題。沒有標準答案：所有選項都合理，不得標 correct／actual／distractor；每個選項要有溫和回饋 note；要有 result 接回史實。 */
    for (const o of q.options) {
      if (o.correct || o.actual || o.distractor) E(`${q.id}（think）選項 ${o.k} 不應標 correct／actual／distractor`);
      if (!o.note) E(`${q.id}（think）選項 ${o.k} 缺少溫和回饋 note`);
      for (const l of ['zh', 'en']) if (o.note && BAD.test(o.note[l])) E(`${q.id} 選項 ${o.k} 回饋出現不准的字（${o.note[l].match(BAD)[0]}）`);
    }
    if (!q.result) E(`${q.id}（think）缺少 result`);
    if (q.gate && q.gate.length) E(`${q.id}（think）不用 gate`);
    for (const l of ['zh', 'en']) if (q.result && BAD.test(q.result[l])) E(`${q.id} result 出現不准的字`);
    const cover0 = new Set(q.facts.flatMap(f => (c.facts[f] || {src: []}).src)); const miss0 = q.src.filter(s => !cover0.has(s)); if (miss0.length) W(`${q.id} 的出處 [${miss0}] 不在它所列 facts 的出處裡`);
    continue;
  }
  const right = q.options.filter(o => q.kind === 'choice' ? o.correct : o.actual);
  if (right.length !== 1) E(`${q.id}（${q.kind}）要剛好一個 ${q.kind === 'choice' ? 'correct' : 'actual'}，現在 ${right.length} 個`);
  if (q.kind === 'choice' && q.options.some(o => o.actual)) E(`${q.id}（choice）不應使用 actual`);
  if (q.kind === 'predict' && q.options.some(o => o.correct)) E(`${q.id}（predict）不應使用 correct（預測題沒有對錯）`);
  for (const o of q.options) {
    const isRight = q.kind === 'choice' ? o.correct : o.actual;
    if (!isRight) {
      if (!o.distractor) E(`${q.id} 選項 ${o.k} 不是正解，必須標 distractor:true`);
      if (!o.note) E(`${q.id} 選項 ${o.k} 缺少「不是史實」的 note`);
      if (q.kind === 'choice' && !o.hint) E(`${q.id} 選項 ${o.k} 缺少 hint（選到要有提示）`);
    } else if (o.distractor) E(`${q.id} 選項 ${o.k} 是正解卻標了 distractor`);
  }
  if (q.kind === 'choice' && !q.why) E(`${q.id} 缺少 why`);
  if (q.kind === 'predict') for (const k of ['hint', 'result', 'same', 'diff']) if (!q[k]) E(`${q.id}（predict）缺少 ${k}`);
  const cover = new Set(q.facts.flatMap(f => (c.facts[f] || {src: []}).src));
  const miss = q.src.filter(s => !cover.has(s)); if (miss.length) W(`${q.id} 的出處 [${miss}] 不在它所列 facts 的出處裡`);
  const fb = [q.why, q.hint, q.result, q.same, q.diff, ...q.options.map(o => o.hint)].filter(Boolean);
  for (const t of fb) for (const l of ['zh', 'en']) if (BAD.test(t[l])) E(`${q.id} 回饋文字出現不准的字（${t[l].match(BAD)[0]}）：${t[l].slice(0, 24)}…`);
  for (const l of ['zh', 'en']) if (BAD.test(q.stem[l])) W(`${q.id} 題幹含「${q.stem[l].match(BAD)[0]}」`);
  for (const ch of q.checks || []) { nchk++; try { const v = calc(ch.expr); if (Math.abs(v - ch.eq) > 1e-9) E(`${q.id} 算式 ${ch.expr} = ${v}，資料寫 ${ch.eq}`); } catch (e) { E(`${q.id} ${e.message}`); } }
  if (q.kind === 'choice' && /[0-9]/.test(q.stem.zh + (q.why ? q.why.zh : '')) && !(q.checks || []).length && !q.scenario) W(`${q.id} 有數字但沒有 checks 算式`);
}


/* ===== kids 擴充檢查 ===== */
const SVG_BAD = /<script|<foreignObject|<image|<iframe|\son[a-z]+\s*=|href\s*=|xlink:|url\(\s*['"]?https?:|@import|javascript:/i;
function checkSvg(where, t) {
  if (typeof t !== 'string' || !/^<svg[\s>]/.test(t) || !/<\/svg>\s*$/.test(t)) return E(`${where} 不是完整的 <svg>`);
  const m = t.match(SVG_BAD); if (m) E(`${where} 的 SVG 含不准的內容：${m[0]}（只允許自己畫的向量圖形，不准外連、script、點陣圖）`);
  if (!/role="img"|aria-hidden="true"/.test(t)) E(`${where} 的 SVG 沒有 role="img" aria-label 或 aria-hidden`);
}
/* 插畫風格：articleStyle／styleOverride 必須能在 styles/illustration-styles.json 找到 */
const hasImages = !!c.meta.hero || [...nodes.values()].some(n => n.type === 'fig' && n.figId === 'illus');
const stylesCands = [argVal('--styles'), path.join(path.dirname(path.resolve(file)), 'styles/illustration-styles.json'), path.join(__dirname, 'styles/illustration-styles.json'), path.join(__dirname, '../../styles/illustration-styles.json')].filter(Boolean).map(f => path.resolve(f));
const stylesPath = stylesCands.find(f => fs.existsSync(f)) || stylesCands[0];
let styleIds = new Set();
if (!fs.existsSync(stylesPath)) { if (hasImages || c.articleStyle) E(`找不到風格檔 ${stylesPath}`); }
else {
  try {
    const st = JSON.parse(fs.readFileSync(stylesPath, 'utf8'));
    const presets = st.presets || [];
    styleIds = new Set(presets.map(p => p && p.id).filter(Boolean));
    const need = ['id', 'nameZh', 'prompt', 'colors'];
    presets.forEach((p, i) => need.forEach(k => { if (!p || !p[k]) E(`風格檔 presets[${i}] 缺少 ${k}`); }));
    if (st.default && !styleIds.has(st.default)) E(`風格檔 default「${st.default}」不在 presets 裡`);
  } catch (e) { E(`風格檔讀取失敗：${e.message}`); }
}
if (!c.articleStyle) { if (hasImages) E('content 有插圖但缺少 articleStyle（必須是風格檔裡的 preset id）'); }
else if (styleIds.size && !styleIds.has(c.articleStyle)) E(`articleStyle「${c.articleStyle}」不在風格檔裡（現有：${[...styleIds].join('、')}）`);

function checkIllus(where, d, title) {
  if (!d || typeof d !== 'object') return E(`${where} 缺少 data`);
  if (!d.slot) E(`${where} 缺少 slot 名稱（要對應 images/{slot}.webp 或 .png）`);
  if (!d.caption || !d.caption.zh || !d.caption.en) E(`${where} 缺少 caption（中英）`);
  if (!d.alt || !d.alt.zh) E(`${where} 缺少 alt（給繪本檔用的替代文字）`);
  if (!d.scene || String(d.scene).trim().length < 8) E(`${where} 缺少 scene（英文場景描述，只寫已查證的事）`);
  const aspect = d.aspect || d.ratio;
  if (!aspect) E(`${where} 缺少 aspect（例如 16/9）`);
  else if (!/^[0-9]+\/[0-9]+$/.test(aspect)) E(`${where} aspect 格式應為 16/9 這樣`);
  if (d.styleOverride) {
    if (!styleIds.has(d.styleOverride)) E(`${where} 的 styleOverride「${d.styleOverride}」不在風格檔裡`);
  }
  if (KIDS && d.caption && d.caption.zh && !d.caption.zh.includes('示意圖')) E(`${where} 圖說中文要標明「示意圖」`);
    if (d.src) {
    if (!/\.(png|webp)$/i.test(d.src) && !/^data:image\/(png|webp)/i.test(d.src)) E(`${where} src 只允許 png／webp（路徑或 data URI）`);
    const relImg = /^images\//.test(d.src) ? d.src : ((d.src.match(/^\/mag\/[a-z0-9-]+\/(images\/.+)$/) || [])[1] || '');
    if (relImg) {
      const fp = path.resolve(path.dirname(path.resolve(file)), relImg);
      if (!fs.existsSync(fp)) E(`${where} 找不到圖檔 ${d.src}（應放在 content.json 旁的 images/）`);
    }
  }
  if (d.svg) checkSvg(where + ' svg', d.svg);
  if (!d.src && !d.svg) E(`${where} 要有 src（png／webp）或暫用的 svg`);
  if (d.helper) {
    if (d.helper.svg) checkSvg(where + ' helper.svg', d.helper.svg);
    if (d.helper.src && !/\.(png|webp)$/i.test(d.helper.src) && !/^data:image\/(png|webp)/i.test(d.helper.src)) E(`${where} helper.src 只允許 png／webp`);
    if (!d.helper.svg && !d.helper.src) E(`${where} helper 要有 svg 或 src`);
    if (!d.helper.caption || !d.helper.caption.zh) E(`${where} helper 缺少 caption`);
  }

}
if (c.meta.hero) checkIllus('meta.hero', c.meta.hero);
for (const n of nodes.values()) {
  if (n.type === 'fig' && n.figId === 'illus') checkIllus(n.id, n.data, n.title);
  if (n.type === 'practice') {
    const d = n.data;
    checkSvg(n.id + ' badge', d.badge.svg); for (const [k, v] of Object.entries(d.icons)) checkSvg(n.id + ' icon ' + k, v);
    if (d.mode === 'breath' && (!d.ask || !d.choices || d.choices.length < 2)) E(`${n.id} 呼吸小遊戲要有 ask 與至少 2 個 choices`);
    const texts = [...d.steps, ...Object.values(d.labels), ...Object.values(d.msg), d.tag, d.badge.name, ...(d.ask ? [d.ask] : []), ...(d.choices || [])];
    for (const t of texts) for (const l of ['zh', 'en']) if (t && t[l] && BAD.test(t[l])) E(`${n.id} 小練習文字出現不准的字（${t[l].match(BAD)[0]}）：${t[l].slice(0, 20)}`);
  }
  if (KIDS && ['p', 'frame', 'note'].includes(n.type)) {
    const z = n.zh.replace(/<[^>]+>/g, '').replace(/\s/g, '').length; if (z > 60) E(`${n.id} 中文 ${z} 字，超過每段 60 字上限`);
    const w = (n.en.match(/\S+/g) || []).length; if (w > 40) W(`${n.id} 英文 ${w} 詞，偏長`);
  }
}
if (KIDS) {
  /* 每 2–3 段正文（type 為 p）就要有一題：兩題之間的 p 最多 3 段，超過報錯；頁面開頭到第一題也算 */
  const gaps = [];
  let run = 0;
  for (const [lay, L] of Object.entries(c.levels)) for (const pg of L.pages) for (const id of pg.nodes) {
    const n = nodes.get(id);
    if (n.type === 'quiz') { gaps.push(run); run = 0; }
    else if (n.type === 'p') { run++; if (run > 3) E(`${lay} 頁 ${pg.id} 連續 ${run} 段正文沒有問答（每 2–3 段要有一題）`); }
  }
  info.push(`每題之前的正文段數：${gaps.join('、')}（最多 3）`);
}
if (FORBID_ARG) {
  const re = new RegExp(FORBID_ARG);
  const strip = o => JSON.parse(JSON.stringify(o, (k, v) => (k === 'svg' || k === 'scene') ? undefined : v));
  const hits = [];
  const walk = (v, where) => { if (typeof v === 'string') { const m = v.replace(/<[^>]+>/g, '').match(re); if (m) hits.push(`${where}：「${m[0]}」`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, where + '.' + k); };
  for (const n of nodes.values()) walk(strip(n), n.id);
  walk(strip(c.meta), 'meta');
  for (const h of hits) E('出現禁用詞 ' + h);
  info.push(`禁用詞掃描（/${FORBID_ARG}/）：${hits.length} 處`);
}
/* 同一個 fact 在兩個程度的出處 */
const bySide = {};
for (const n of nodes.values()) if (n.type === 'p') for (const f of n.facts || []) for (const lay of n.layers) ((bySide[f] ||= {})[lay] ||= new Set()), (n.src || []).forEach(s => bySide[f][lay].add(s));
let both = 0;
for (const [f, sd] of Object.entries(bySide)) if (sd.beg && sd.adv) { both++; const a = [...sd.beg].sort().join(), b = [...sd.adv].sort().join(); if (a !== b) info.push(`fact「${f}」入門出處 [${a}]、進階出處 [${b}]`); }

const count = {kinds: Object.fromEntries(['choice','predict','think'].map(k => [k, [...nodes.values()].filter(n => n.type === 'quiz' && n.kind === k).length])), nodes: nodes.size, p: [...nodes.values()].filter(n => n.type === 'p').length, quizzes: nq, facts: Object.keys(c.facts).length, sources: c.sources.length, 'facts shared by both levels': both, 'arithmetic checks': nchk};
console.log('檔案：' + file); console.log(JSON.stringify(count));
for (const m of info) console.log('INFO  ' + m);
for (const m of warns) console.log('WARN  ' + m);
for (const m of errs) console.log('ERROR ' + m);
console.log(`結果：${errs.length} 個錯誤、${warns.length} 個警告、${info.length} 則提示`);
process.exit(errs.length ? 1 : 0);
