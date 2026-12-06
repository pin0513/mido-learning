/* quiz.js：互動問答 v1（engine-shared）。三種題型：choice（選擇題附「為什麼」）、predict（預測下一步）、think（你會怎麼做，沒有標準答案）。
 * 規則：介面不出現「錯」；不計分；提示 → 再試一次 → 看原因；預測題沒有對錯，猜完下一段才出現；
 * 作答只存在瀏覽器本機（localStorage，鍵名 mag:<slug>:q:<題目id>:v<題目版本>）；事件走 MAG.emit（預設不做任何事）。 */
(function () {
  const MAG = window.MAG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = o => MAG.T(o);
  const KIND = { choice: { zh: '選一選', en: 'Choose' }, predict: { zh: '先猜一猜', en: 'Guess first' }, think: { zh: '想一想', en: 'Think' } };
  const key = q => 'q:' + q.id + ':v' + q.rev;
  const load = q => MAG.store.get(key(q)) || { tried: [], solved: false, shown: false, pick: null, skipped: false, hint: false };
  const save = (q, s) => MAG.store.set(key(q), s);
  const isRight = (q, o) => q.kind === 'choice' ? !!o.correct : q.kind === 'predict' ? !!o.actual : true; /* think：每個選項都合理 */
  const done = (q, s) => q.kind === 'choice' ? s.solved : (!!s.pick || s.skipped);
  /* 語氣：classic（給較大的讀者，巴菲特試點原本的用語）／kids（低年級）。由 <body data-voice> 決定，預設 kids。 */
  const V = (MAG.cfg && MAG.cfg.voice) || 'kids';
  const DECOY = V === 'classic' ? { zh: '其他選項是本刊設計的干擾選項，不是史實。', en: 'The other choices are decoys made up by us. They are not facts.' } : { zh: '其他選項是我們編的，不是真的。', en: 'The other choices are made up by us. They are not real.' };
  const SCEN = { zh: '題目裡的人物和情境是本刊假設的，不是史實。', en: 'The people and the situation in the question are made up by us. They are not facts.' };
  const dn = q => `<p class="dn">${T(q.scenario ? { zh: SCEN.zh + DECOY.zh, en: SCEN.en + ' ' + DECOY.en } : DECOY)}</p>`;

  function inner(q) {
    const s = load(q), kind = q.kind;
    const opts = q.options.map(o => {
      const tried = kind === 'choice' && s.tried.includes(o.k) && !o.correct;
      const sel = kind === 'choice' ? (s.solved && o.correct) : s.pick === o.k;
      const dis = kind === 'choice' ? (tried || s.solved) : done(q, s);
      return `<button type="button" class="opt" data-k="${o.k}" aria-pressed="${!!sel}" aria-disabled="${!!dis}"><span class="k" aria-hidden="true">${o.k}</span>${T(o)}${tried ? '<span class="tried" lang="zh-Hant">試過了</span>' : ''}</button>`;
    }).join('');
    let fb = '', acts = '';
    if (kind === 'choice') {
      const last = s.tried[s.tried.length - 1], lo = q.options.find(o => o.k === last), right = q.options.find(o => o.correct);
      if (s.solved) {
        fb = `<div class="fb good" tabindex="-1" role="status"><h3>${T(s.tried.length ? { zh: '想通了！你換了選項再想，這樣記得更牢。', en: 'You got it! You switched and thought again, and that helps you remember.' } : { zh: '想通了！', en: 'You got it!' })}</h3><p class="why">${T(q.why)}</p>${dn(q)}</div>`;
      } else if (s.tried.length) {
        fb = `<div class="fb" tabindex="-1" role="status"><h3>${T({ zh: '再想一想，換一個選項試試看。', en: 'Let’s think again. Try another choice.' })}</h3><p>${lo && lo.hint ? T(lo.hint) : ''}</p>${s.shown ? `<p class="why">${T({ zh: '答案是 ' + right.k + '：' + right.zh + '。' + q.why.zh, en: 'The answer is ' + right.k + ': ' + right.en + '. ' + q.why.en })}</p>${dn(q)}` : ''}</div>`;
        if (!s.shown) acts = `<div class="acts"><button type="button" class="qbtn" data-act="why">${T({ zh: '看原因', en: 'Show me why' })}</button></div>`;
      }
    } else if (kind === 'think') {
      const picked = q.options.find(o => o.k === s.pick);
      if (done(q, s)) {
        fb = `<div class="fb good" tabindex="-1" role="status"><h3>${T(s.pick ? { zh: '謝謝你告訴我。', en: 'Thank you for telling me.' } : { zh: '好，先往下讀。', en: 'OK, let’s keep reading.' })}</h3>${s.pick ? `<p>${T(picked.note)}</p>` : ''}<p>${T(q.result)}</p></div>`;
      } else {
        acts = `<div class="acts"><button type="button" class="qbtn text" data-act="skip">${T({ zh: '我想直接往下讀', en: 'Just keep reading' })}</button></div>`;
      }
    } else {
      const picked = q.options.find(o => o.k === s.pick);
      if (done(q, s)) {
        fb = `<div class="fb good" tabindex="-1" role="status"><h3>${T(s.pick ? { zh: '謝謝你的猜測。', en: 'Thanks for your guess.' } : { zh: '好，先往下讀。', en: 'OK, let’s keep reading.' })}</h3>${s.pick ? `<p>${T(picked.actual ? q.same : q.diff)}</p>` : ''}<p>${T(q.result)}</p>${dn(q)}</div>`;
      } else {
        if (s.hint) fb = `<div class="fb" tabindex="-1" role="status"><h3>${T({ zh: '小提示', en: 'A little hint' })}</h3><p>${T(q.hint)}</p></div>`;
        acts = `<div class="acts"><button type="button" class="qbtn" data-act="hint">${T({ zh: '給我一個提示', en: 'Give me a hint' })}</button><button type="button" class="qbtn text" data-act="skip">${T({ zh: '我想直接往下讀', en: 'Just keep reading' })}</button></div>`;
      }
    }
    const note = kind === 'choice' ? '不計分，慢慢想。' : kind === 'think' ? '想一想，沒有標準答案，你怎麼想都可以。' : V === 'classic' ? '預測題沒有對錯，猜完下一段才會出現。' : '猜猜看，沒有標準答案，猜完下一段才會出現。';
    const num = quizzes().indexOf(q.id) + 1;
    const print = `<div class="pq"><span class="ptag t">${`<span class="zh" lang="zh-Hant">第 ${num} 題　${KIND[kind].zh}</span><span class="en" lang="en">Question ${num}: ${KIND[kind].en}</span>`}</span><p class="stem">${T(q.stem)}</p><ul class="po">${q.options.map(o => `<li><span class="c" aria-hidden="true"></span>${T(o)}</li>`).join('')}</ul><p class="go">${T(kind === 'think' ? { zh: '沒有標準答案，想一想就好。', en: 'There is no set answer. Just think about it.' } : kind === 'choice' ? { zh: '答案在最後一頁。', en: 'The answer is on the last page.' } : { zh: '猜完再往下讀；答案在最後一頁。', en: 'Guess first, then keep reading. The answer is on the last page.' })}</p></div>`;
    return `<form class="iq" onsubmit="return false" aria-label="第 ${num} 題"><fieldset><legend><span class="qtag">${T(KIND[kind])}</span></legend><p class="stem">${T(q.stem)}</p><div class="opts" role="group" aria-label="選項">${opts}</div>${fb}${acts}<p class="qpriv" lang="zh-Hant">${note}</p></fieldset></form>${print}`;
  }
  let order = [];
  const quizzes = () => order;
  MAG.quiz = {
    html(q) { return `<div class="qwrap" data-node="${q.id}" data-q="${q.id}">${inner(q)}</div>`; },
    bind(L) {
      order = L.pages.flatMap(p => p.nodes).filter(id => MAG.nodes[id].type === 'quiz');
      order.forEach(id => { const q = MAG.nodes[id]; refresh(q, false); }); applyAllGates(false);
      // 題目進入畫面的事件（預設不做任何事）
      if ('IntersectionObserver' in window) {
        const seen = new Set();
        const io = new IntersectionObserver(es => es.forEach(en => { const id = en.target.dataset.q; if (en.isIntersecting && !seen.has(id)) { seen.add(id); const q = MAG.nodes[id]; MAG.emit('onQuizView', { quizId: id, rev: q.rev, kind: q.kind }); } }), { threshold: 0.6 });
        $$('.qwrap').forEach(e => io.observe(e));
      }
    },
    answersHTML(L) {
      const ids = L.pages.flatMap(p => p.nodes).filter(id => MAG.nodes[id].type === 'quiz'); if (!ids.length) return '';
      return `<h2 class="t"><span class="zh" lang="zh-Hant">答案頁</span><span class="en" lang="en">Answers</span></h2><ol>${ids.map((id, i) => {
        const q = MAG.nodes[id], r = q.options.find(o => isRight(q, o));
        const body = q.kind === 'choice' ? { zh: '答案是 ' + r.k + '：' + r.zh + '。' + q.why.zh, en: 'The answer is ' + r.k + ': ' + r.en + '. ' + q.why.en } : q.kind === 'think' ? { zh: '想一想，沒有標準答案。' + q.result.zh, en: 'There is no set answer. ' + q.result.en } : V === 'classic' ? { zh: '預測題沒有對錯。' + q.result.zh.split('你猜的')[0], en: 'There is no right or wrong in a guess. ' + q.result.en.split(' It is fine')[0] } : { zh: '猜一猜，沒有標準答案。' + q.result.zh, en: 'A guess has no set answer. ' + q.result.en };
        return `<li><span class="at t"><span class="zh" lang="zh-Hant">第 ${i + 1} 題</span><span class="en" lang="en">Question ${i + 1}</span></span> ${T(body)}${dn(q)}</li>`;
      }).join('')}</ol>`;
    }
  };
  function refresh(q, focus) {
    const w = $(`.qwrap[data-q="${q.id}"]`); if (!w) return;
    w.innerHTML = inner(q);
    if (focus) { const f = $('.fb', w); if (f) f.focus({ preventScroll: true }); }
  }
  /* 預測題：猜完之前，後面的節點先藏起來 */
  /* 閘門以「全部預測題」一起算：某個節點只要被任何一題（還沒猜）的 gate 列到，就先藏起來。這樣後面的題目本身也能被前面的題目藏住。 */
  function applyAllGates(animate) {
    const qs = order.map(id => MAG.nodes[id]).filter(x => x.kind === 'predict' && x.gate);
    const hidden = new Set();
    qs.forEach(x => { if (!done(x, load(x))) x.gate.forEach(id => hidden.add(id)); });
    qs.forEach(x => x.gate.forEach(id => {
      const el = $(`[data-node="${id}"]`); if (!el) return;
      const was = el.classList.contains('gated'), g = hidden.has(id);
      el.classList.toggle('gated', g); if (!g && was && animate) el.classList.add('reveal-in');
    }));
  }
  document.addEventListener('click', ev => {
    const w = ev.target.closest('.qwrap'); if (!w) return;
    const q = MAG.nodes[w.dataset.q], s = load(q);
    const o = ev.target.closest('.opt');
    if (o) {
      if (o.getAttribute('aria-disabled') === 'true') return;
      const opt = q.options.find(x => x.k === o.dataset.k);
      if (q.kind === 'choice') {
        if (opt.correct) s.solved = true; else { s.tried.push(opt.k); s.shown = false; }
        MAG.emit('onAnswer', { quizId: q.id, rev: q.rev, kind: q.kind, option: opt.k, correct: !!opt.correct, attempt: s.tried.length + (opt.correct ? 1 : 0) });
      } else {
        s.pick = opt.k;
        MAG.emit('onAnswer', { quizId: q.id, rev: q.rev, kind: q.kind, option: opt.k, correct: null, sameAsActual: !!opt.actual, attempt: 1 });
      }
      save(q, s); refresh(q, true); applyAllGates(true); return;
    }
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'why') { s.shown = true; MAG.emit('onReveal', { quizId: q.id, rev: q.rev, kind: q.kind }); }
    if (act === 'hint') { s.hint = true; MAG.emit('onHint', { quizId: q.id, rev: q.rev, kind: q.kind }); }
    if (act === 'skip') { s.skipped = true; MAG.emit('onSkip', { quizId: q.id, rev: q.rev, kind: q.kind }); }
    save(q, s); refresh(q, true); applyAllGates(true);
  });

  /* 作答摘要：只讀 localStorage，只含題目 id、題目版本、選項、是否看過提示；複製到剪貼簿，不傳網路。 */
  const KZ = { choice: '選擇題', predict: '預測題', think: '想一想題' };
  MAG.quiz.summary = function () {
    const rows = [];
    Object.values(MAG.nodes).filter(n => n.type === 'quiz').forEach(q => {
      const s = load(q);
      if (!(s.tried.length || s.solved || s.pick || s.skipped || s.hint)) return;
      const right = q.options.find(o => o.correct);
      const opt = q.kind === 'choice' ? (s.tried.length ? '先選 ' + s.tried.join('、') + '，後選對 ' : '一次選對 ') + (s.solved && right ? right.k : '尚未選對')
        : s.pick ? (q.kind === 'think' ? '選 ' : '猜 ') + s.pick : s.skipped ? '先跳過' : '還沒猜';
      const hint = q.kind === 'choice' ? (s.tried.length ? '是' : '否') : (s.hint ? '是' : '否');
      rows.push([q.id, 'v' + q.rev, KZ[q.kind], opt, hint, q.kind === 'choice' ? (s.shown ? '是' : '否') : '－'].join('｜'));
    });
    return ['100x學習天地 作答摘要（只在這台裝置上產生，沒有姓名或其他個資，沒有送到網路）',
      '文章：' + MAG.slug + '　文章版本：' + (MAG.content && MAG.content.articleRev != null ? MAG.content.articleRev : '－'),
      '欄位：題目 id｜題目版本｜題型｜選項｜看過提示｜看過原因',
      ...(rows.length ? rows : ['（這台裝置還沒有作答紀錄）'])].join('\n');
  };
  document.addEventListener('click', ev => {
    if (!ev.target.closest('#copy-summary')) return;
    const text = MAG.quiz.summary(), st = $('#copy-status'), box = $('#summary-box');
    const ok = () => { st.textContent = '已複製到剪貼簿，貼給 Paul 就可以了。'; box.hidden = true; };
    const manual = () => { box.value = text; box.hidden = false; box.focus(); box.select(); st.textContent = '這個瀏覽器不讓程式複製，請用手選取下面的文字再複製。'; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, () => { try { box.value = text; box.hidden = false; box.select(); document.execCommand('copy') ? ok() : manual(); } catch (e) { manual(); } });
      else { box.value = text; box.hidden = false; box.select(); document.execCommand('copy') ? ok() : manual(); }
    } catch (e) { manual(); }
  });
})();
