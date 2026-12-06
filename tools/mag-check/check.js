#!/usr/bin/env node
/* mag-check（原型）：驗證文章資料 content.json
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
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../content.json'));
const schema = JSON.parse(fs.readFileSync(path.join(__dirname, 'schema/mag-article.schema.json'), 'utf8'));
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

/* 同一個 fact 在兩個程度的出處 */
const bySide = {};
for (const n of nodes.values()) if (n.type === 'p') for (const f of n.facts || []) for (const lay of n.layers) ((bySide[f] ||= {})[lay] ||= new Set()), (n.src || []).forEach(s => bySide[f][lay].add(s));
let both = 0;
for (const [f, sd] of Object.entries(bySide)) if (sd.beg && sd.adv) { both++; const a = [...sd.beg].sort().join(), b = [...sd.adv].sort().join(); if (a !== b) info.push(`fact「${f}」入門出處 [${a}]、進階出處 [${b}]`); }

const count = {nodes: nodes.size, p: [...nodes.values()].filter(n => n.type === 'p').length, quizzes: nq, facts: Object.keys(c.facts).length, sources: c.sources.length, 'facts shared by both levels': both, 'arithmetic checks': nchk};
console.log('檔案：' + file); console.log(JSON.stringify(count));
for (const m of info) console.log('INFO  ' + m);
for (const m of warns) console.log('WARN  ' + m);
for (const m of errs) console.log('ERROR ' + m);
console.log(`結果：${errs.length} 個錯誤、${warns.length} 個警告、${info.length} 則提示`);
process.exit(errs.length ? 1 : 0);
