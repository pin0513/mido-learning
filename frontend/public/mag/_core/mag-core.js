/* mag-core.js：共用引擎（原型）。只負責「畫」，內容全部來自 content.json。
 * 功能：三輪閱讀（中文／中英對照／全英文）、入門／進階、點字查義、圖解（timeline）、出處、列印、閱讀時間、事件接口。
 * 事件接口：window.MAG.events.onAnswer／onSectionView／… 預設都是空函式（no-op）。這個原型不收集、不送出任何資料。 */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const noop = () => {};
  const MAG = window.MAG = {
    version: 'pilot-0.1',
    events: { onAnswer: noop, onHint: noop, onReveal: noop, onSkip: noop, onQuizView: noop, onSectionView: noop, onRoundChange: noop, onLevelChange: noop, onViewChange: noop },
    emit(name, payload) { const f = MAG.events[name]; if (typeof f !== 'function') return; try { f(Object.freeze(Object.assign({ slug: MAG.slug, level: MAG.state && MAG.state.level, round: MAG.state && MAG.state.round }, payload))); } catch (e) { /* 事件處理出錯不能影響閱讀 */ } },
    state: { round: 2, level: 'beg', view: 'screen', quiz: true }
  };
  const ZH = s => `<span class="zh" lang="zh-Hant">${s}</span>`, EN = s => `<span class="en" lang="en">${s}</span>`;
  MAG.T = (o, cls = '') => `<span class="t ${cls}">${ZH(o.zh)}${EN(o.en)}</span>`;
  const RATE = { zh: 300, en: 130 };
  const strip = s => String(s || '').replace(/<[^>]+>/g, '');
  const prefKey = k => 'mag:' + MAG.slug + ':' + k;
  const store = {
    get(k) { try { return localStorage.getItem(prefKey(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(prefKey(k), String(v)); } catch (e) {} }
  };
  MAG.store = { prefix: () => 'mag:' + MAG.slug + ':q:', get: k => { try { return JSON.parse(localStorage.getItem(prefKey(k))); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(prefKey(k), JSON.stringify(v)); } catch (e) {} },
    clearQuiz() { try { Object.keys(localStorage).filter(k => k.startsWith('mag:' + MAG.slug + ':q:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} } };

  let C, NODES;
  function nodeHTML(n) {
    switch (n.type) {
      case 'p': return `<div class="pair" data-node="${n.id}"><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></div>`;
      case 'frame': return `<div class="pair frame" data-node="${n.id}"><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></div>`;
      case 'note': return `<aside class="note" data-node="${n.id}"><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'analogy': return `<aside class="analogy" data-node="${n.id}"><b class="tagl">${ZH('本刊的比喻，不是巴菲特說的')}${EN('Our own analogy, not Warren’s')}</b><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'guess': return `<aside class="guess" data-node="${n.id}"><b class="tagl">${ZH('推測')}${EN('Our guess')}</b><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'fig': return figHTML(n);
      case 'quiz': return MAG.quiz ? MAG.quiz.html(n) : '';
    }
    return '';
  }
  function figHTML(n) {
    const d = n.data, T = MAG.T;
    const li = (y, o, cls) => `<li class="${cls || ''}"><span class="y">${y}</span><span class="dot" aria-hidden="true"><i></i></span><span class="tx">${T(o)}</span></li>`;
    return `<figure class="fig" data-node="${n.id}" aria-labelledby="${n.id}-h">
      <h3 class="fig-h t" id="${n.id}-h">${ZH('圖解・' + n.title.zh)}${EN('Diagram: ' + n.title.en)}</h3>
      <p class="fig-lead">${ZH(d.lead.zh)}${EN(d.lead.en)}</p>
      <ol class="tl">${li(d.start.y, d.start, 'start')}${d.main.map(m => li(m.y, m)).join('')}${li(d.end.y, d.end, 'end')}</ol>
      <div class="fig-sec">${d.secondary.map(s => `<section><h3>${T(s.h)}</h3><ul>${s.items.map(i => `<li>${T(i)}</li>`).join('')}</ul></section>`).join('')}</div>
      <ul class="fig-aux">${d.aux.map(a => `<li>${T(a)}</li>`).join('')}</ul>
      <ol class="fig-key"><li>${ZH('<b>主要</b>：中間的時間線，六個重要的年份')}${EN('<b>Main</b>: the timeline, with the key years')}</li><li>${ZH('<b>次要</b>：下面三個小盒子')}${EN('<b>Next</b>: the three small boxes')}</li><li>${ZH('<b>輔助</b>：最後一排小字')}${EN('<b>Extra</b>: the small notes at the end')}</li></ol>
      <p class="fig-cap">${ZH(d.caption.zh)}${EN(d.caption.en)}</p></figure>`;
  }
  const cite = n => `<a class="cite" href="#src-${n}" aria-label="出處 ${n}">${n}</a>`;
  function renderBody() {
    const L = C.levels[MAG.state.level];
    const gateOn = MAG.state.quiz;
    $('#mag-body').innerHTML = L.pages.map((pg, i) => {
      const src = [...new Set(pg.nodes.flatMap(id => NODES[id].src || []))].sort((a, b) => a - b);
      return `<section class="page" id="pg-${i}" data-page="${pg.id}" data-idx="${i}" aria-labelledby="pg-${i}-h">
        <h2 class="sec-h t" id="pg-${i}-h"><span class="no" aria-hidden="true">${i + 1}</span><span class="t">${ZH(pg.h.zh)}${EN(pg.h.en)}</span></h2>
        ${pg.nodes.filter(id => gateOn || NODES[id].type !== 'quiz').map(id => nodeHTML(NODES[id])).join('')}
        <p class="sec-src">${ZH('出處')}${EN('Sources')}${src.map(cite).join('')}</p></section>`;
    }).join('');
    $('#mag-toc').innerHTML = L.pages.map((pg, i) => `<li><a href="#pg-${i}" data-toc="${i}">${MAG.T(pg.h)}</a></li>`).join('');
    $$('#mag-body w').forEach(w => { w.tabIndex = 0; w.setAttribute('role', 'button'); w.setAttribute('aria-haspopup', 'dialog'); });
    if (MAG.quiz && gateOn) MAG.quiz.bind(L);
    $('#mag-answers').innerHTML = MAG.quiz && gateOn ? MAG.quiz.answersHTML(L) : '';
    observe();
  }
  function renderSources() {
    $('#mag-src').innerHTML = C.sources.map(s => `<li id="src-${s.n}"><span class="n">${s.n}</span><span><span lang="en">${s.t}</span><span class="g" lang="zh-Hant">${s.primary ? '第一手' : '轉述或第三方：' + s.grade.replace(/^[A-C]\s*[（(]?/, '').replace(/[）)]$/, '')}</span><br><a href="${s.u}" target="_blank" rel="noopener">${s.u.replace(/^https?:\/\/(www\d?\.)?/, '')}</a></span></li>`).join('');
  }
  /* 閱讀時間：只算正文（type 為 p 的段落），由資料直接算：中文每分鐘 300 字、英文每分鐘 130 詞。
     小標、說明框、比喻、圖解、問答、出處都不算（Paul 2026-12-06 決定）。 */
  function counts(level) {
    let z = 0, e = 0;
    for (const pg of C.levels[level].pages) {
      for (const id of pg.nodes) {
        const n = NODES[id];
        if (n.type !== 'p') continue;
        z += strip(n.zh).replace(/\s/g, '').length; e += (strip(n.en).match(/\S+/g) || []).length;
      }
    }
    return { z, e };
  }
  const rtMins = (lv, r) => { const { z, e } = MAG.rt[lv]; const m = r === 1 ? z / RATE.zh : r === 3 ? e / RATE.en : z / RATE.zh + e / RATE.en; return Math.max(1, Math.round(m)); };
  function updateRT() {
    const lv = MAG.state.level;
    $$('[data-rt]').forEach(el => el.textContent = '中文約 ' + rtMins(el.dataset.rt, 1) + ' 分');
    $('[data-mins]').textContent = '中文約 ' + rtMins(lv, 1) + ' 分鐘';
    $('[data-rt-note]').textContent = '三遍讀完：中文約 ' + rtMins(lv, 1) + ' 分 → 中英對照約 ' + rtMins(lv, 2) + ' 分 → 全英文約 ' + rtMins(lv, 3) + ' 分。只算正文，不含小標、圖解、說明框和小問答；中文每分鐘約 ' + RATE.zh + ' 字、英文每分鐘約 ' + RATE.en + ' 詞。';
  }
  /* 狀態切換 */
  function setRound(n) {
    n = +n; if (![1, 2, 3].includes(n)) n = 2;
    const ch = MAG.state.round !== n; MAG.state.round = n; document.body.dataset.round = n; store.set('round', n);
    $$('[data-round-btn]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.roundBtn === n));
    if (ch) MAG.emit('onRoundChange', { to: n });
  }
  function setLevel(l) {
    if (!C.levels[l]) l = 'beg';
    const ch = MAG.state.level !== l; MAG.state.level = l; document.body.dataset.level = l; store.set('level', l);
    $$('[data-level-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.levelBtn === l));
    renderBody(); updateRT(); closePop();
    if (ch) MAG.emit('onLevelChange', { to: l });
  }
  function setView(v) {
    MAG.state.view = v; document.body.classList.toggle('print-on', v === 'print');
    $$('[data-view-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.viewBtn === v));
    MAG.emit('onViewChange', { to: v });
  }
  /* 點字查義 */
  function openPop(w) {
    const k = w.getAttribute('k'), e = C.lexicon[k]; if (!e) return;
    const isEn = w.closest('[lang]').lang === 'en', lv = MAG.state.level, pop = $('#pop');
    $$('w.on').forEach(x => x.classList.remove('on')); w.classList.add('on');
    $('[data-pop-orig]', pop).textContent = isEn ? e.en : e.zh;
    const head = $('[data-pop-head]', pop); head.textContent = isEn ? e.zh : e.en; head.lang = isEn ? 'zh-Hant' : 'en';
    $('[data-pop-meta]', pop).textContent = e.pos + '　' + e.ipa;
    $('[data-pop-note]', pop).textContent = e.note[lv] || e.note.beg;
    pop.hidden = false;
    const r = w.getBoundingClientRect(), vw = document.documentElement.clientWidth, pw = Math.min(344, vw - 32);
    let left = r.left + scrollX + r.width / 2 - pw / 2; left = Math.max(16, Math.min(vw - 16 - pw + scrollX, left));
    pop.style.left = left + 'px'; pop.style.top = (r.bottom + scrollY + 10) + 'px';
  }
  function closePop() { const p = $('#pop'); if (p) p.hidden = true; $$('w.on').forEach(x => x.classList.remove('on')); }
  /* 區段瀏覽事件 + 目錄 */
  let io, seen = new Set();
  function observe() {
    if (io) io.disconnect();
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const i = +en.target.dataset.idx;
      $$('[data-toc]').forEach(a => a.setAttribute('aria-current', +a.dataset.toc === i));
      const key = MAG.state.level + ':' + en.target.dataset.page;
      if (!seen.has(key)) { seen.add(key); MAG.emit('onSectionView', { pageId: en.target.dataset.page, pageIndex: i }); }
    }), { rootMargin: '-35% 0px -55% 0px' });
    $$('.page').forEach(p => io.observe(p));
  }
  function bindUI() {
    document.addEventListener('click', ev => {
      const rb = ev.target.closest('[data-round-btn]'); if (rb) return setRound(rb.dataset.roundBtn);
      const lb = ev.target.closest('[data-level-btn]'); if (lb) return setLevel(lb.dataset.levelBtn);
      const vb = ev.target.closest('[data-view-btn]'); if (vb) return setView(vb.dataset.viewBtn);
      const w = ev.target.closest('w'); if (w) return openPop(w);
      if (ev.target.closest('[data-pop-close]')) return closePop();
      if (!ev.target.closest('#pop')) closePop();
      if (ev.target.closest('#clear')) { MAG.store.clearQuiz(); renderBody(); }
    });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closePop(); if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('w')) { ev.preventDefault(); openPop(ev.target); } });
    let prev = 'screen';
    addEventListener('beforeprint', () => { prev = MAG.state.view; document.body.classList.add('print-on'); });
    addEventListener('afterprint', () => { document.body.classList.toggle('print-on', prev === 'print'); });
  }
  function chrome() {
    const m = C.meta;
    document.title = m.title.zh + '｜100x學習天地・第 ' + m.no + ' 篇（預覽）';
    $('[data-no]').textContent = '第 ' + m.no + ' 篇';
    $('#mag-title').innerHTML = `${ZH(m.title.zh)}${EN(m.title.en)}`;
    $('#mag-deck').innerHTML = `${ZH(m.deck.zh)}${EN(m.deck.en)}`;
    $$('[data-rt]').forEach(el => el.dataset.rt = el.dataset.rt);
  }
  async function boot() {
    const inline = document.getElementById('mag-data');
    C = inline ? JSON.parse(inline.textContent) : await (await fetch(document.body.dataset.content)).json();
    MAG.content = C; MAG.slug = C.slug; NODES = MAG.nodes = Object.fromEntries(C.nodes.map(n => [n.id, n]));
    MAG.rt = { beg: counts('beg'), adv: counts('adv') };
    const q = new URLSearchParams(location.search);
    { const qp = q.get('quiz'), dflt = document.body.dataset.quizDefault || 'on'; MAG.state.quiz = qp === '1' || qp === 'on' ? true : qp === '0' || qp === 'off' ? false : dflt !== 'off'; }
    document.body.dataset.quiz = MAG.state.quiz ? 'on' : 'off'; chrome(); renderSources(); bindUI();
    const lv = q.get('level') || store.get('level') || 'beg', rd = q.get('round') || store.get('round') || 2;
    setLevel(lv); setRound(rd); if (q.get('view') === 'print') setView('print');
    document.body.dataset.ready = '1';
  }
  const start = () => boot().catch(e => { document.body.dataset.ready = 'error'; $('#mag-body').innerHTML = '<p class="note">文章資料載入失敗，請重新整理。' + String(e.message).replace(/</g, '') + '</p>'; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
