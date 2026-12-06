/* mag-core.js：共用引擎 v1（engine-shared）。只負責「畫」，內容全部來自 content.json。
 * 功能：三輪閱讀（中文／中英對照／全英文）、入門／進階、點字查義、圖解（timeline）、自畫／點陣插圖（illus）、小遊戲（practice）、勳章、出處、列印、閱讀時間、事件接口。
 * 版面差異（主題、預設語言、標題格式、閱讀時間顯示方式…）不寫在引擎裡：由 <body data-*> 設定，見 README「設定項」。
 * 事件接口：window.MAG.events.onAnswer／onSectionView／… 預設都是空函式（no-op）。這個原型不收集、不送出任何資料。 */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const noop = () => {};
  const MAG = window.MAG = {
    version: 'shared-1.0',
    events: { onAnswer: noop, onHint: noop, onReveal: noop, onSkip: noop, onQuizView: noop, onSectionView: noop, onRoundChange: noop, onLevelChange: noop, onViewChange: noop },
    emit(name, payload) { const f = MAG.events[name]; if (typeof f !== 'function') return; try { f(Object.freeze(Object.assign({ slug: MAG.slug, level: MAG.state && MAG.state.level, round: MAG.state && MAG.state.round }, payload))); } catch (e) { /* 事件處理出錯不能影響閱讀 */ } },
    state: { round: 1, level: 'beg', view: 'screen', quiz: true }
  };
  /* 設定：全部來自 <body data-*>（由 tools/build-article.py 依主題與文章設定寫入）。沒寫就用括號裡的預設。 */
  const BD = document.body.dataset;
  const CFG = MAG.cfg = {
    roundDefault: [1, 2, 3].includes(+BD.roundDefault) ? +BD.roundDefault : 1,        /* 1 中文、2 中英對照、3 全英文 */
    titleTpl: BD.titleTpl || '{title}｜100x學習天地',                                  /* {title} {no} */
    rtMode: BD.rtMode === 'levels' ? 'levels' : 'story',                                /* levels：按入門／進階分別顯示三遍時間；story：正文＋問答總時間 */
    noteTag: BD.noteTag !== 'off',                                                      /* 說明框要不要加「小知識」小標 */
    voice: BD.voice === 'classic' ? 'classic' : 'kids',                                 /* 問答的語氣用語，見 quiz.js */
    analogy: { zh: BD.analogyZh || '本刊自己的比喻，不是本人說的', en: BD.analogyEn || 'Our own analogy, not what they said' }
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
      case 'note': return `<aside class="note" data-node="${n.id}">${CFG.noteTag ? `<b class="tagl">${ZH('小知識')}${EN('Good to know')}</b>` : ''}<p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'analogy': return `<aside class="analogy" data-node="${n.id}"><b class="tagl">${ZH(CFG.analogy.zh)}${EN(CFG.analogy.en)}</b><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'guess': return `<aside class="guess" data-node="${n.id}"><b class="tagl">${ZH('推測')}${EN('Our guess')}</b><p class="zh" lang="zh-Hant">${n.zh}</p><p class="en" lang="en">${n.en}</p></aside>`;
      case 'fig': return n.figId === 'illus' ? illusHTML(n) : figHTML(n);
      case 'practice': return practiceHTML(n);
      case 'quiz': return MAG.quiz ? MAG.quiz.html(n) : '';
    }
    return '';
  }

  /* ===== kids 擴充：自畫插圖（illus）與小練習（practice） ===== */
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  function illusHTML(n, cls) {
    const d = n.data || {}, ratio = d.aspect || d.ratio || (cls === 'hero' ? '16/9' : '4/3');
    const alt = (d.alt && d.alt.zh) || (n.title && n.title.zh) || (d.caption && d.caption.zh) || '';
    const media = d.src ? 'file' : d.svg ? 'svg' : 'empty';
    let inner;
    if (d.src) inner = `<img src="${esc(d.src)}" alt="${esc(alt)}" decoding="async">`;
    else if (d.svg) inner = d.svg;
    else inner = `<div class="illus-ph" role="img" aria-label="${esc(alt)}"><b>插圖位置</b><span>${esc((n.title && n.title.zh) || d.slot || '')}</span><small>建議比例 ${esc(ratio).replace('/', ':')} · 放入 images/${esc(d.slot || 'slot')}.webp</small></div>`;
    const h = (cls === 'hero' || !n.title) ? '' : `<h3 class="illus-h t">${ZH(n.title.zh)}${EN(n.title.en)}</h3>`;
    let helper = '';
    if (d.helper && (d.helper.svg || d.helper.src)) {
      const hc = d.helper.caption || {};
      const halt = (d.helper.alt && d.helper.alt.zh) || hc.zh || '輔助圖';
      const hin = d.helper.src ? `<img src="${esc(d.helper.src)}" alt="${esc(halt)}" decoding="async">` : d.helper.svg;
      helper = `<div class="illus-helper"><p class="helper-tag">${ZH('輔助圖')}${EN('Helper diagram')}</p><div class="illus-frame is-helper">${hin}</div>${hc.zh ? `<figcaption class="cap">${ZH(hc.zh)}${EN(hc.en || '')}</figcaption>` : ''}</div>`;
    }
    return `<figure class="illus ${cls || ''}" data-node="${n.id}" data-slot="${esc(d.slot || '')}" data-media="${media}" style="--ratio:${esc(ratio)}">${h}<div class="illus-frame">${inner}</div><figcaption class="cap">${ZH(d.caption.zh)}${EN(d.caption.en)}</figcaption>${helper}</figure>`;
  }
  const FAST = new URLSearchParams(location.search).get('fast') === '1'; /* 只給自動測試用：數字或呼吸改快 */
  function practiceHTML(n) { return n.data.mode === 'breath' ? breathHTML(n) : countHTML(n); }
  function countHTML(n) {
    const d = n.data, T = MAG.T, L = d.labels;
    return `<section class="practice" data-mode="count" data-node="${n.id}" data-practice="${n.id}" data-state="ready" aria-labelledby="${n.id}-h">
      <h3 class="pr-h t" id="${n.id}-h">${ZH(n.title.zh)}${EN(n.title.en)}</h3>
      <p class="pr-tag"><b class="tagl">${ZH('小遊戲')}${EN('Mini game')}</b>${T(d.tag)}</p>
      <ol class="pr-steps">${d.steps.map(s => `<li>${T(s)}</li>`).join('')}</ol>
      <div class="pr-stage">
        <div class="pr-count" aria-hidden="true"><span class="pr-num" data-pr-num>0</span><span class="pr-of">/ ${d.count}</span></div>
        <div class="pr-dots" aria-hidden="true">${Array.from({ length: d.count }, () => '<i></i>').join('')}</div>
        <div class="pr-breath" data-pr-breath hidden aria-hidden="true"><span></span></div>
        <p class="pr-msg" data-pr-msg role="status" aria-live="polite">${T(d.msg.ready)}</p>
        <div class="pr-btns">
          <button type="button" class="pr-main" data-pr="main">${T(L.start)}</button>
          <button type="button" class="pr-catch" data-pr="catch" aria-disabled="true"><span class="ic" aria-hidden="true">${d.icons.net || ''}</span>${T(L.catch)}</button>
        </div>
      </div>
      <div class="pr-badge" data-pr-badge hidden>
        <div class="medal" aria-hidden="true">${d.badge.svg}</div>
        <div><p class="bn">${T(d.badge.name)}</p><p class="bm">${T(d.msg.badge)}</p></div>
      </div></section>`;
  }
  /* 呼吸小遊戲：先選一件很想馬上做的小事，跟著呼吸圈做完才按下去。太早按只提醒，次數不歸零。選的小事不儲存。 */
  function breathHTML(n) {
    const d = n.data, T = MAG.T, L = d.labels, tick = FAST ? 400 : d.tickMs;
    return `<section class="practice" data-mode="breath" data-node="${n.id}" data-practice="${n.id}" data-state="ready" data-choice="" aria-labelledby="${n.id}-h">
      <h3 class="pr-h t" id="${n.id}-h">${ZH(n.title.zh)}${EN(n.title.en)}</h3>
      <p class="pr-tag"><b class="tagl">${ZH('小遊戲')}${EN('Mini game')}</b>${T(d.tag)}</p>
      <ol class="pr-steps">${d.steps.map(s => `<li>${T(s)}</li>`).join('')}</ol>
      <div class="pr-stage" style="--tick:${tick}ms">
        <div class="pr-pick" role="group" aria-labelledby="${n.id}-ask">
          <p class="pr-ask t" id="${n.id}-ask">${T(d.ask)}</p>
          <div class="pr-chips">${d.choices.map((c, i) => `<button type="button" class="pr-chip" data-pr="choose" data-i="${i}" aria-pressed="false">${T(c)}</button>`).join('')}</div>
        </div>
        <div class="pr-count" aria-hidden="true"><span class="pr-num" data-pr-num>0</span><span class="pr-of">/ ${d.count}</span></div>
        <div class="pr-dots" style="--cols:${d.count}" aria-hidden="true">${Array.from({ length: d.count }, () => '<i></i>').join('')}</div>
        <div class="pr-breath" data-pr-breath hidden aria-hidden="true"><span class="ring"></span><b class="ph" data-pr-phase></b></div>
        <p class="pr-msg" data-pr-msg role="status" aria-live="polite">${T(d.msg.ready)}</p>
        <div class="pr-btns">
          <button type="button" class="pr-main" data-pr="main">${T(L.start)}</button>
          <button type="button" class="pr-catch" data-pr="catch" aria-disabled="true"><span class="ic" aria-hidden="true">${d.icons.go || ''}</span>${T(L.catch)}</button>
        </div>
      </div>
      <div class="pr-badge" data-pr-badge hidden>
        <div class="medal" aria-hidden="true">${d.badge.svg}</div>
        <div><p class="bn">${T(d.badge.name)}</p><p class="bm">${T(d.msg.badge)}</p></div>
      </div></section>`;
  }
  const practice = { timers: {} };
  function prNode(el) { return NODES[el.dataset.practice]; }
  function prSet(el, patch) { Object.assign(el.dataset, patch); }
  function prMsg(el, key) { const d = prNode(el).data; el.querySelector('[data-pr-msg]').innerHTML = MAG.T(d.msg[key]); }
  function prMain(el, key) { el.querySelector('[data-pr="main"]').innerHTML = MAG.T(prNode(el).data.labels[key]); }
  function prRender(el) {
    const n = +el.dataset.n || 0, st = el.dataset.state;
    el.querySelector('[data-pr-num]').textContent = n;
    el.querySelectorAll('.pr-dots i').forEach((i, k) => i.classList.toggle('on', k < n));
    el.querySelector('[data-pr-breath]').hidden = st !== 'breathe';
    el.querySelector('[data-pr="catch"]').setAttribute('aria-disabled', st === 'ready20' ? 'false' : 'true');
    el.querySelector('[data-pr-badge]').hidden = st !== 'won';
    const main = el.querySelector('[data-pr="main"]');
    main.hidden = st === 'ready20';
    if (st === 'ready') prMain(el, 'start'); else if (st === 'counting') prMain(el, 'pause'); else if (st === 'breathe' || st === 'paused') prMain(el, 'resume'); else if (st === 'won') prMain(el, 'again');
  }
  function prStop(el) { clearInterval(practice.timers[el.dataset.practice]); practice.timers[el.dataset.practice] = null; }
  function prRun(el) {
    const d = prNode(el).data; prStop(el); prSet(el, { state: 'counting' }); prRender(el);
    practice.timers[el.dataset.practice] = setInterval(() => {
      if (document.hidden) return;
      const n = (+el.dataset.n || 0) + 1; prSet(el, { n });
      if (n >= d.count) { prStop(el); prSet(el, { state: 'ready20' }); prMsg(el, 'ready20'); }
      prRender(el);
    }, FAST ? 30 : d.tickMs);
  }
  function prWin(el, render) {
    const d = prNode(el).data; prStop(el); prSet(el, { state: 'won' });
    if (el.dataset.mode === 'breath') breathMsg(el, 'win'); else prMsg(el, 'win');
    MAG.store.set('badge:' + d.badge.id, { v: 1, day: new Date().toISOString().slice(0, 10) });
    const b = el.querySelector('[data-pr="catch"]'); b.classList.remove('swing'); void b.offsetWidth; b.classList.add('swing');
    (el.dataset.mode === 'breath' ? breathRender : prRender)(el); renderBadgeSlot(); MAG.emit('onSectionView', { pageId: 'badge:' + d.badge.id, pageIndex: -1 });
  }
  function breathChoice(el) { const d = prNode(el).data, i = el.dataset.choice; return i === '' || i == null ? null : d.choices[+i]; }
  function breathMsg(el, key) {
    const d = prNode(el).data, o = d.msg[key], c = breathChoice(el);
    const text = c ? { zh: o.zh.replace('{x}', c.zh), en: o.en.replace('{x}', c.en) } : { zh: o.zh.replace('「{x}」', '那件事'), en: o.en.replace('“{x}”', 'it') };
    el.querySelector('[data-pr-msg]').innerHTML = MAG.T(text);
  }
  function breathPhase(el, key) { el.querySelector('[data-pr-phase]').innerHTML = MAG.T(key === 'in' ? { zh: '吸氣', en: 'In' } : { zh: '吐氣', en: 'Out' }); }
  function breathRender(el) {
    const n = +el.dataset.n || 0, st = el.dataset.state;
    el.querySelector('[data-pr-num]').textContent = n;
    el.querySelectorAll('.pr-dots i').forEach((i, k) => i.classList.toggle('on', k < n));
    el.querySelector('[data-pr-breath]').hidden = st !== 'breathing';
    el.querySelectorAll('.pr-chip').forEach(b => { b.setAttribute('aria-pressed', b.dataset.i === el.dataset.choice ? 'true' : 'false'); b.disabled = st === 'breathing' || st === 'ready5'; });
    el.querySelector('[data-pr="catch"]').setAttribute('aria-disabled', st === 'ready5' ? 'false' : 'true');
    el.querySelector('[data-pr-badge]').hidden = st !== 'won';
    const main = el.querySelector('[data-pr="main"]');
    main.hidden = st === 'breathing' || st === 'ready5';
    if (st === 'ready') prMain(el, 'start'); else if (st === 'won') prMain(el, 'again');
  }
  function breathRun(el) {
    const d = prNode(el).data; prStop(el); let half = 0;
    prSet(el, { state: 'breathing', n: 0 }); breathPhase(el, 'in'); breathRender(el);
    practice.timers[el.dataset.practice] = setInterval(() => {
      if (document.hidden) return;
      half++;
      if (half % 2 === 1) { breathPhase(el, 'out'); return; }
      const n = (+el.dataset.n || 0) + 1; prSet(el, { n }); breathPhase(el, 'in');
      if (n >= d.count) { prStop(el); prSet(el, { state: 'ready5' }); breathMsg(el, 'ready20'); }
      breathRender(el);
    }, (FAST ? 400 : d.tickMs) / 2);
  }
  function countClick(el, act, st) {
    if (act === 'main') {
      if (st === 'ready') { prSet(el, { n: 0 }); prMsg(el, 'breathe'); el.querySelector('[data-pr-msg]').innerHTML = MAG.T({ zh: '跟著數：一、二、三……', en: 'Count along: one, two, three…' }); prRun(el); }
      else if (st === 'counting') { prStop(el); prSet(el, { state: 'paused' }); el.querySelector('[data-pr-msg]').innerHTML = MAG.T({ zh: '先停一下。準備好了就接著數。', en: 'We paused. Keep counting when you are ready.' }); prRender(el); }
      else if (st === 'paused' || st === 'breathe') { el.querySelector('[data-pr-msg]').innerHTML = MAG.T({ zh: '接著數：不用從頭開始。', en: 'Keep counting. You do not need to start over.' }); prRun(el); }
      else if (st === 'won') { prSet(el, { n: 0, state: 'ready' }); prMsg(el, 'ready'); prRender(el); }
    } else if (act === 'catch') {
      if (st === 'ready20') return prWin(el);
      if (st === 'counting' || st === 'paused' || st === 'ready' || st === 'breathe') {
        if (st === 'ready') { prMsg(el, 'ready'); return; }
        prStop(el); prSet(el, { state: 'breathe' }); prMsg(el, 'early'); prRender(el);
      }
    }
  }
  function breathClick(el, act, st, b) {
    if (act === 'choose') {
      if (st !== 'ready' && st !== 'won') return;
      if (st === 'won') prSet(el, { n: 0, state: 'ready' });
      prSet(el, { choice: b.dataset.i }); breathMsg(el, 'chosen'); breathRender(el); prMain(el, 'start');
    } else if (act === 'main') {
      if (st === 'won') { prSet(el, { n: 0, state: 'ready', choice: '' }); breathMsg(el, 'ready'); breathRender(el); return; }
      if (st !== 'ready') return;
      if (el.dataset.choice === '') { breathMsg(el, 'ready'); el.querySelector('.pr-pick').classList.add('nudge'); setTimeout(() => el.querySelector('.pr-pick').classList.remove('nudge'), 900); return; }
      breathMsg(el, 'breathe'); breathRun(el);
    } else if (act === 'catch') {
      if (st === 'ready5') return prWin(el);
      if (st === 'ready') { breathMsg(el, el.dataset.choice === '' ? 'ready' : 'chosen'); return; }
      if (st === 'breathing') breathMsg(el, 'early');
    }
  }
  function practiceClick(ev) {
    const b = ev.target.closest('[data-pr]'); if (!b) return;
    const el = b.closest('[data-practice]'); if (!el) return;
    const act = b.dataset.pr, st = el.dataset.state;
    if (el.dataset.mode === 'breath') breathClick(el, act, st, b);
    else countClick(el, act, st);
  }
  function badgeEarned() { const n = Object.values(NODES).find(x => x.type === 'practice'); return n ? !!MAG.store.get('badge:' + n.data.badge.id) : false; }
  function renderBadgeSlot() {
    const n = Object.values(NODES).find(x => x.type === 'practice'), slot = $('[data-badge-slot]'); if (!n || !slot) return;
    const on = badgeEarned(); slot.dataset.earned = on ? '1' : '0';
    slot.innerHTML = n.data.badge.svg;
    slot.setAttribute('aria-label', n.data.badge.name.zh + (on ? '（已拿到）' : '（還沒拿到，完成最後的小遊戲就有）'));
    slot.title = slot.getAttribute('aria-label');
  }
  function practiceInit() {
    $$('.practice').forEach(el => {
      const n = prNode(el), earned = badgeEarned();
      if (el.dataset.mode === 'breath') {
        if (earned) { prSet(el, { n: n.data.count, state: 'won' }); breathMsg(el, 'win'); }
        breathRender(el);
      } else {
        if (earned) { prSet(el, { n: n.data.count, state: 'won' }); prMsg(el, 'win'); }
        prRender(el);
      }
    });
    renderBadgeSlot();
  }
  document.addEventListener('click', practiceClick);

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
    practiceInit();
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
  /* 讀完一遍的總量（給大人看）：正文 p＋說明框＋框架句＋題目與選項＋一條回饋路徑＋圖說＋小練習說明。
     回饋路徑：選擇題算 why；猜猜看算 same＋result；想一想算最長的 note＋result。 */
  MAG.readStats = function (level) {
    level = level || MAG.state.level; const L = C.levels[level];
    const z = o => strip(o && o.zh != null ? o.zh : o || '').replace(/\s/g, '').length;
    const S = { p: 0, frame: 0, note: 0, quizText: 0, feedback: 0, captions: 0, practice: 0, quizzes: 0, paragraphs: 0 };
    if (C.meta.hero) S.captions += z(C.meta.hero.caption);
    for (const pg of L.pages) for (const id of pg.nodes) {
      const n = NODES[id];
      if (n.type === 'p') { S.p += z(n.zh); S.paragraphs++; }
      else if (n.type === 'frame') S.frame += z(n.zh);
      else if (n.type === 'note') S.note += z(n.zh);
      else if (n.type === 'fig') { S.captions += z(n.data && n.data.caption); if (n.data && n.data.helper) S.captions += z(n.data.helper.caption); }
      else if (n.type === 'quiz') {
        S.quizzes++; S.quizText += z(n.stem) + n.options.reduce((a, o) => a + z(o), 0);
        if (n.kind === 'choice') S.feedback += z(n.why);
        else if (n.kind === 'predict') S.feedback += z(n.same) + z(n.result);
        else S.feedback += Math.max(...n.options.map(o => z(o.note))) + z(n.result);
      } else if (n.type === 'practice') S.practice += z(n.title) + n.data.steps.reduce((a, s) => a + z(s), 0);
    }
    S.total = S.p + S.frame + S.note + S.quizText + S.feedback + S.captions + S.practice;
    S.pMinutes = S.p / RATE.zh; S.totalMinutes = S.total / RATE.zh;
    return S;
  };
  const rtMins = (lv, r) => { const { z, e } = MAG.rt[lv]; const m = r === 1 ? z / RATE.zh : r === 3 ? e / RATE.en : z / RATE.zh + e / RATE.en; return Math.max(1, Math.round(m)); };
  function updateRT() {
    if (CFG.rtMode === 'levels') {
      const lv = MAG.state.level;
      $$('[data-rt]').forEach(el => el.textContent = '中文約 ' + rtMins(el.dataset.rt, 1) + ' 分');
      $$('[data-mins]').forEach(el => el.textContent = '中文約 ' + rtMins(lv, 1) + ' 分鐘');
      $$('[data-rt-note]').forEach(el => el.textContent = '三遍讀完：中文約 ' + rtMins(lv, 1) + ' 分 → 中英對照約 ' + rtMins(lv, 2) + ' 分 → 全英文約 ' + rtMins(lv, 3) + ' 分。只算正文，不含小標、圖解、說明框和小問答；中文每分鐘約 ' + RATE.zh + ' 字、英文每分鐘約 ' + RATE.en + ' 詞。');
      return;
    }
    const S = MAG.readStats(), pm = Math.max(1, Math.ceil(S.pMinutes - 0.05)), tm = Math.max(1, Math.ceil(S.totalMinutes - 0.05));
    $$('[data-mins]').forEach(el => el.textContent = '約 ' + pm + ' 分鐘讀完');
    $$('[data-rt-note]').forEach(el => el.textContent = '正文 ' + S.p + ' 字，約 ' + (S.pMinutes).toFixed(1) + ' 分鐘；加上 ' + S.quizzes + ' 個問答和小遊戲，全部約 ' + (S.totalMinutes).toFixed(1) + ' 分鐘（每分鐘 ' + RATE.zh + ' 字估算，低年級自己讀會更慢）。');
  }
  /* 狀態切換 */
  function setRound(n) {
    n = +n; if (![1, 2, 3].includes(n)) n = CFG.roundDefault;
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
  /* 字級（Aa）與閱讀進度：沿用部落格「Aa」按鈕的概念；只存在本機 */
  const FS = [20, 22, 24];
  function setFS(i) { i = Math.max(0, Math.min(FS.length - 1, i)); document.documentElement.style.setProperty('--article-font-size', FS[i] + 'px'); store.set('fs', i); const b = $('[data-fs]'); if (b) { b.dataset.i = i; b.setAttribute('aria-label', '調整字的大小，現在是第 ' + (i + 1) + ' 級（共 ' + FS.length + ' 級）'); } }
  function progress() { const bar = $('.progress i'); if (!bar) return; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
  function bindUI() {
    setFS(+store.get('fs') || 0);
    document.addEventListener('click', ev => { if (ev.target.closest('[data-fs]')) setFS(((+store.get('fs') || 0) + 1) % FS.length); });
    let tick = false; addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { progress(); tick = false; }); }, { passive: true }); progress();
    document.addEventListener('click', ev => {
      const rb = ev.target.closest('[data-round-btn]'); if (rb) return setRound(rb.dataset.roundBtn);
      const lb = ev.target.closest('[data-level-btn]'); if (lb) return setLevel(lb.dataset.levelBtn);
      const vb = ev.target.closest('[data-view-btn]'); if (vb) return setView(vb.dataset.viewBtn);
      const w = ev.target.closest('w'); if (w) return openPop(w);
      if (ev.target.closest('[data-pop-close]')) return closePop();
      if (!ev.target.closest('#pop')) closePop();
      if (ev.target.closest('#clear')) { MAG.store.clearQuiz(); try { Object.keys(localStorage).filter(k => k.startsWith('mag:' + MAG.slug + ':badge:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} renderBody(); window.scrollTo({ top: 0 }); }
    });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closePop(); if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('w')) { ev.preventDefault(); openPop(ev.target); } });
    let prev = 'screen';
    addEventListener('beforeprint', () => { prev = MAG.state.view; document.body.classList.add('print-on'); });
    addEventListener('afterprint', () => { document.body.classList.toggle('print-on', prev === 'print'); });
  }
  function chrome() {
    const m = C.meta, set = (sel, f) => { const el = $(sel); if (el) f(el); };
    document.title = CFG.titleTpl.replace('{title}', m.title.zh).replace('{no}', m.no);
    set('[data-no]', el => el.textContent = '第 ' + m.no + ' 篇');
    set('#mag-title', el => el.innerHTML = `${ZH(m.title.zh)}${EN(m.title.en)}`);
    set('#mag-deck', el => el.innerHTML = `${ZH(m.deck.zh)}${EN(m.deck.en)}`);
    set('#mag-hero', el => { if (m.hero) el.innerHTML = illusHTML({ id: MAG.slug + '.hero', data: m.hero }, 'hero'); });
  }
  async function boot() {
    const inline = document.getElementById('mag-data');
    C = inline ? JSON.parse(inline.textContent) : await (await fetch(document.body.dataset.content)).json();
    MAG.content = C; MAG.slug = C.slug; NODES = MAG.nodes = Object.fromEntries(C.nodes.map(n => [n.id, n]));
    MAG.rt = Object.fromEntries(Object.keys(C.levels).map(l => [l, counts(l)]));
    const q = new URLSearchParams(location.search);
    { const qp = q.get('quiz'), dflt = document.body.dataset.quizDefault || 'on'; MAG.state.quiz = qp === '1' || qp === 'on' ? true : qp === '0' || qp === 'off' ? false : dflt !== 'off'; }
    document.body.dataset.quiz = MAG.state.quiz ? 'on' : 'off'; chrome(); renderSources(); bindUI();
    const lv = q.get('level') || store.get('level') || 'beg', rd = q.get('round') || store.get('round') || CFG.roundDefault;
    setLevel(lv); setRound(rd); if (q.get('view') === 'print') setView('print');
    document.body.dataset.ready = '1';
  }
  const start = () => boot().catch(e => { document.body.dataset.ready = 'error'; $('#mag-body').innerHTML = '<p class="note">文章資料載入失敗，請重新整理。' + String(e.message).replace(/</g, '') + '</p>'; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
