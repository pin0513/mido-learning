(function(){
  const C = window.MAG_CONTENT, LEX = C.lexicon;
  const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const state = {round:1, level:'beg', id:null, picked:new Set(), diff:null, sent:false, doneRounds:new Set()};
  const IDS = {visitor:{name:'Visitor',zh:'訪客',ch:'V'}, ian:{name:'Ian',zh:'Ian',ch:'I'}, justin:{name:'Justin',zh:'Justin',ch:'J'}};
  window.MAG = {state};

  /* 參數檢查與記住讀法：有效網址參數 > localStorage > 預設；localStorage 不可用時略過 */
  const slug = document.body.dataset.slug || '';
  const prefKey = (k) => 'mag:' + slug + ':' + k;
  function readStore(k){ try { return localStorage.getItem(prefKey(k)); } catch(e){ return null; } }
  function writeStore(k, v){
    try { if(v == null || v === '') localStorage.removeItem(prefKey(k)); else localStorage.setItem(prefKey(k), String(v)); }
    catch(e){}
  }
  const parseLevel = (v) => v === 'beg' || v === 'adv' ? v : null;
  const parseRound = (v) => { const n = +v; return n === 1 || n === 2 || n === 3 ? n : null; };
  const parseAs = (v) => v && Object.prototype.hasOwnProperty.call(IDS, v) ? v : null;
  let prefsReady = false;
  function syncPrefs(){
    if(!prefsReady) return;
    writeStore('level', state.level);
    writeStore('round', state.round);
    writeStore('as', state.id);
    try {
      const url = new URL(location.href);
      url.searchParams.set('level', state.level);
      url.searchParams.set('round', String(state.round));
      if(state.id) url.searchParams.set('as', state.id); else url.searchParams.delete('as');
      const next = url.pathname + url.search + url.hash;
      if(next !== location.pathname + location.search + location.hash) history.replaceState(null, '', next);
    } catch(e){}
  }

  const ZH = (s) => `<span class="zh" lang="zh-Hant">${s}</span>`, EN = (s) => `<span class="en" lang="en">${s}</span>`;
  const cite = (n) => `<a class="cite" href="#src-${n}" aria-label="出處 ${n}"><span>${n}</span></a>`;
  function block(b){
    if(b.t === 'p') return `<div class="pair"><p class="zh" lang="zh-Hant">${b.zh}</p><p class="en" lang="en">${b.en}</p></div>`;
    if(b.t === 'quote') return `<figure class="quote"><blockquote><p class="zh" lang="zh-Hant">${b.zh}</p><p class="en" lang="en">${b.en}</p></blockquote>
      ${b.plain ? `<p class="plain">${ZH(b.plain.zh)}${EN(b.plain.en)}</p>` : ''}
      <figcaption>${ZH('— ' + b.who.zh)}${EN('— ' + b.who.en)}${cite(b.src)}<span class="zh tr" lang="zh-Hant">原文為英文，中文為本刊翻譯</span></figcaption></figure>`;
    if(b.t === 'guess') return `<aside class="guess"><b class="tag">${ZH('推測')}${EN('Our guess')}</b><p class="zh" lang="zh-Hant">${b.zh}</p><p class="en" lang="en">${b.en}</p></aside>`;
    if(b.t === 'facts') return `<dl class="facts">${b.items.map(i => `<div><dt>${ZH(i.k.zh)}${EN(i.k.en)}</dt><dd>${ZH(i.v)}${EN(i.ve)}</dd></div>`).join('')}</dl>`;
    if(b.t === 'fig') return FIGS[b.id](state.level);
    return '';
  }
  function renderBody(){
    const L = C.level[state.level];
    $('#mag-body').innerHTML = L.sections.map((s,i) => `<section class="page sec" id="s${i+1}" aria-labelledby="s${i+1}-h">
      <h2 class="sec-h" id="s${i+1}-h"><span class="no" aria-hidden="true">${i+1}</span>${ZH(s.title.zh)}${EN(s.title.en)}</h2>
      <div class="body">${s.blocks.map(block).join('')}</div>
      <p class="sec-src">${ZH('出處')}${EN('Sources')}${s.src.map(cite).join('')}</p></section>`).join('');
    const t = $('#mag-think');
    if(t) t.innerHTML = `<h2 class="think-h">${ZH('想一想')}${EN('Think about it')}</h2>
      <p class="think-sub">${ZH('沒有標準答案。挑一題，和家人聊聊。')}${EN('There are no right answers. Pick one and talk about it with your family.')}</p>
      <ol class="qs">${L.think.map(q => `<li><p class="zh" lang="zh-Hant">${q.zh}</p><p class="en" lang="en">${q.en}</p></li>`).join('')}</ol>`;
    $$('#mag-body w, #mag-think w').forEach(w => { w.tabIndex = 0; w.setAttribute('role','button'); w.setAttribute('aria-haspopup','dialog'); });
    renderWords(); closePop();
  }
  function renderSources(){
    const s = $('#mag-src'); if(!s) return;
    s.innerHTML = C.sources.map(x => `<li id="src-${x.n}"><span class="n">${x.n}</span><span class="t">${x.t}<br><a href="${x.u}" target="_blank" rel="noopener">${x.u.replace(/^https?:\/\/(www\d?\.)?/,'')}</a>${x.u2?` <a href="${x.u2}" target="_blank" rel="noopener">（存檔版）</a>`:''}</span></li>`).join('');
  }
  function renderWords(){
    const box = $('#fb-words'); if(!box) return;
    box.innerHTML = C.level[state.level].keys.map(k => `<button type="button" class="wchip" data-k="${k}" aria-pressed="${state.picked.has(k)}"><span class="wc-en" lang="en">${LEX[k].en}</span><span class="wc-zh" lang="zh-Hant">${LEX[k].zh.split('（')[0]}</span></button>`).join('');
  }
  function setRound(n, scroll){
    n = parseRound(n) || 1;
    for(let i=1;i<n;i++) state.doneRounds.add(i);
    state.round = n; document.body.dataset.round = n;
    $$('[data-round-btn]').forEach(b => { const r = +b.dataset.roundBtn; b.setAttribute('aria-pressed', r===n); b.classList.toggle('done', state.doneRounds.has(r) && r!==n); });
    const nx = $('#mag-next'); if(nx){ nx.querySelector('span').textContent = C.next[n].zh; }
    updateRT();
    closePop();
    syncPrefs();
    if(scroll){ const b = $('#mag-body'), c = $('[data-ctrl]'); const off = c && getComputedStyle(c).position === 'sticky' && getComputedStyle(c).top === '0px' ? c.offsetHeight : 0; const t = b.getBoundingClientRect().top + scrollY - off - 32; window.scrollTo({top: Math.max(0, t), behavior:'instant'}); }
  }
  /* ===== 閱讀時間 + PDF 連結 + 轉述來源說明（改版 1；新文章整段照抄，放在 setLevel 之前） ===== */
  const RT_RATE = {zh:300, en:130};            // 中文每分鐘字數、英文每分鐘字數
  const RT_MODE = ['', '中文', '中英對照', '全英文'], RT_LV = {beg:'入門版', adv:'進階版'};
  const rtCount = {};
  function measure(){                            // 把每個程度各排版一次，數畫面上實際的字（含圖解與想一想）
    const keep = state.level;
    for(const lv of Object.keys(C.level)){
      state.level = lv; renderBody();
      const top = el => !el.parentElement.closest('.zh,.en');
      let z = 0, e = 0;
      $$('#mag-body .zh, #mag-think .zh').filter(top).forEach(el => { if(!el.closest('.sec-src,.tr,.pg-no')) z += el.textContent.replace(/\s/g,'').length; });
      $$('#mag-body .en, #mag-think .en').filter(top).forEach(el => { if(!el.closest('.sec-src')) e += (el.textContent.trim().match(/\S+/g) || []).length; });
      rtCount[lv] = {z, e};
    }
    state.level = keep;
  }
  const rtMins = (lv, r) => { const {z, e} = rtCount[lv]; const m = r === 1 ? z/RT_RATE.zh : r === 3 ? e/RT_RATE.en : z/RT_RATE.zh + e/RT_RATE.en; return Math.max(1, Math.round(m)); };
  function updateRT(){
    const r = state.round, lv = state.level, b = document.body;
    $$('[data-rt]').forEach(el => el.textContent = '中文約 ' + rtMins(el.dataset.rt, 1) + ' 分鐘');
    $$('[data-mins]').forEach(el => el.textContent = '中文約 ' + rtMins(lv, 1) + ' 分鐘');
    const note = $('[data-rt-note]');
    if(note) note.textContent = '三遍讀完：中文約 ' + rtMins(lv, 1) + ' 分 → 中英對照約 ' + rtMins(lv, 2) + ' 分 → 全英文約 ' + rtMins(lv, 3) + ' 分。含圖解與想一想；中文每分鐘約 ' + RT_RATE.zh + ' 字、英文每分鐘約 ' + RT_RATE.en + ' 字。';
    const pl = $('[data-pdf]');
    if(pl){ pl.href = '/mag/' + b.dataset.slug + '/pdf/' + b.dataset.slug + '-' + lv + '-r' + r + '.pdf'; const lab = $('[data-pdf-label]', pl); if(lab) lab.textContent = RT_LV[lv] + '・' + RT_MODE[r]; }
  }
  function renderSecondary(){
    const box = $('#mag-secondary'); if(!box || !C.secondary) return;
    box.innerHTML = `<h3><span class="h-zh" lang="zh-Hant">轉述來源說明</span><span lang="en">Notes on Secondhand Sources</span></h3>
      <p lang="zh-Hant">下面這些引文和事實，我們沒能讀到最原始的文件，只讀到可靠機構、存檔頁面或摘錄的轉述。內容照原意寫進文章；為了不打斷閱讀，文中不加記號，統一在這裡說明。</p>
      <p lang="en">For the items below, we could not read the very original document. We read a reliable institution’s quotation, an archived page, or an excerpt. They are kept in the article as reported; to avoid interrupting your reading, they are not marked in the text and are explained here instead.</p>
      <ol>${C.secondary.map(x => `<li><p class="sn-where" lang="zh-Hant">${x.where.zh}</p><p class="sn-where" lang="en">${x.where.en}</p>
        <p class="sn-what" lang="zh-Hant">${x.what.zh}</p><p class="sn-what" lang="en">${x.what.en}</p>
        <p lang="zh-Hant">${x.from.zh}</p><p lang="en">${x.from.en}</p></li>`).join('')}</ol>`;
  }
  /* 瀏覽器直接列印時，把收合的資料來源先打開 */
  addEventListener('beforeprint', () => $$('details').forEach(d => { d.dataset.wasOpen = d.open; d.open = true; }));
  addEventListener('afterprint', () => $$('details').forEach(d => { d.open = d.dataset.wasOpen === 'true'; }));

  function setLevel(l){
    l = parseLevel(l) || 'beg';
    state.level = l; document.body.dataset.level = l;
    $$('[data-level-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.levelBtn===l));
    renderBody(); updateRT();
    syncPrefs();
  }
  /* 點字查義 */
  let curW = null;
  function openPop(w){
    const k = w.getAttribute('k'), e = LEX[k]; if(!e) return;
    const isEn = w.closest('[lang]').lang === 'en';
    const pop = $('#pop');
    $$('w.on').forEach(x => x.classList.remove('on')); w.classList.add('on'); curW = w;
    pop.dataset.k = k;
    $('[data-pop-orig]', pop).textContent = isEn ? e.en : e.zh.split('（')[0];
    const head = $('[data-pop-head]', pop); head.textContent = isEn ? e.zh.split('（')[0] : e.en; head.lang = isEn ? 'zh-Hant' : 'en';
    $('[data-pop-pos]', pop).textContent = e.pos;
    $('[data-pop-ipa]', pop).textContent = e.ipa;
    $('[data-pop-note]', pop).textContent = e.note;
    $('[data-pop-star]', pop).setAttribute('aria-pressed', state.picked.has(k));
    pop.hidden = false;
    const vw = document.documentElement.clientWidth, r = w.getBoundingClientRect();
    const pw = Math.min(344, vw - 32); pop.style.setProperty('--pw', pw + 'px');
    const ph = pop.offsetHeight;
    let left = r.left + r.width/2 - pw/2; left = Math.max(16, Math.min(vw - 16 - pw, left));
    let place = 'below', top = r.bottom + 12;
    if(top + ph > innerHeight - 12 && r.top - ph - 12 > 12){ place = 'above'; top = r.top - ph - 12; }
    pop.dataset.place = place;
    pop.style.setProperty('--px', (left + scrollX) + 'px'); pop.style.setProperty('--py', (top + scrollY) + 'px');
    pop.style.setProperty('--ax', Math.max(20, Math.min(pw - 20, r.left + r.width/2 - left)) + 'px');
    document.body.classList.add('pop-open');
    if(pop.dataset.mode === 'sheet'){ const r2 = w.getBoundingClientRect(), room = innerHeight - pop.offsetHeight - 32; if(r2.bottom > room) scrollBy(0, r2.bottom - room); }
  }
  function closePop(){ const pop = $('#pop'); if(!pop) return; pop.hidden = true; $$('w.on').forEach(x => x.classList.remove('on')); document.body.classList.remove('pop-open'); curW = null; }
  /* 身分 */
  function setId(key){
    key = parseAs(key);
    state.id = key; const i = IDS[key];
    $$('[data-id-name]').forEach(e => e.textContent = i ? i.name : '選擇身分');
    $$('[data-id-avatar]').forEach(e => { e.textContent = i ? i.ch : '?'; e.dataset.who = key || ''; });
    $$('[data-id-choose]').forEach(b => b.setAttribute('aria-pressed', b.dataset.idChoose === key));
    syncPrefs();
  }
  function openSheet(){ closePop(); $('#idsheet').hidden = false; document.body.classList.add('sheet-open'); const f = $('[data-id-choose]'); f && f.focus({preventScroll:true}); }
  function closeSheet(){ $('#idsheet').hidden = true; document.body.classList.remove('sheet-open'); }
  /* 回饋 */
  function updateFb(){
    $$('[data-diff]').forEach(b => b.setAttribute('aria-pressed', b.dataset.diff === state.diff));
    $$('#fb-words .wchip').forEach(c => c.setAttribute('aria-pressed', state.picked.has(c.dataset.k)));
    const s = $('#fb-send'); if(s) s.disabled = !state.diff;
    const n = $('#fb-count'); if(n) n.textContent = state.picked.size ? `已選 ${state.picked.size} 個字` : '可以不選';
    const fb = $('#fb'); if(fb) fb.dataset.sent = state.sent;
  }

  document.addEventListener('click', ev => {
    const t = ev.target;
    const w = t.closest('w'); if(w){ ev.preventDefault(); if(curW === w) closePop(); else openPop(w); return; }
    if(t.closest('[data-pop-close]')){ closePop(); return; }
    if(t.closest('[data-pop-star]')){ const k = $('#pop').dataset.k; state.picked.has(k) ? state.picked.delete(k) : state.picked.add(k); $('[data-pop-star]').setAttribute('aria-pressed', state.picked.has(k)); updateFb(); return; }
    if(t.closest('[data-pop-speak]')){ const k = $('#pop').dataset.k; if('speechSynthesis' in window){ const u = new SpeechSynthesisUtterance(LEX[k].en); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } return; }
    if(!t.closest('#pop')) closePop();
    const rb = t.closest('[data-round-btn]'); if(rb){ setRound(+rb.dataset.roundBtn, true); return; }
    const lb = t.closest('[data-level-btn]'); if(lb){ setLevel(lb.dataset.levelBtn); return; }
    if(t.closest('#mag-next')){ if(state.round < 3) setRound(state.round + 1, true); else { state.doneRounds.add(3); $('#fb').scrollIntoView({behavior:'instant', block:'start'}); } return; }
    if(t.closest('[data-open-id]')){ openSheet(); return; }
    const ic = t.closest('[data-id-choose]'); if(ic){ setId(ic.dataset.idChoose); closeSheet(); return; }
    if(t.closest('[data-id-close]')){ closeSheet(); return; }
    const d = t.closest('[data-diff]'); if(d){ state.diff = d.dataset.diff; state.sent = false; updateFb(); return; }
    const wc = t.closest('.wchip'); if(wc){ const k = wc.dataset.k; state.picked.has(k) ? state.picked.delete(k) : state.picked.add(k); updateFb(); return; }
    if(t.closest('#fb-send')){ state.sent = true; updateFb(); return; }
  });
  document.addEventListener('keydown', ev => {
    if(ev.key === 'Escape'){ closePop(); closeSheet(); }
    if((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('w')){ ev.preventDefault(); ev.target.click(); }
  });
  addEventListener('scroll', () => {
    const p = $('#progress'); if(p){ const h = document.documentElement.scrollHeight - innerHeight; p.style.transform = `scaleX(${h>0?Math.min(1,scrollY/h):0})`; }
  }, {passive:true});

  /* 圖解（全息圖做法：全貌 → 主要 → 次要 → 輔助） */
  function arrow(x1,y1,x2,y2,w,cls){
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L, h=w*2.2, bx=x2-ux*h, by=y2-uy*h, px=-uy*w*1.1, py=ux*w*1.1;
    return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke-width="${w}" stroke-linecap="butt"/><polygon class="${cls}-f" points="${x2},${y2} ${bx+px},${by+py} ${bx-px},${by-py}"/>`;
  }
  const wrapFig = (id, h, body, cap) => `<section class="fig" id="fig-${id}" aria-label="圖解"><h3 class="fig-h">${ZH(h.zh)}${EN(h.en)}</h3>${body}<p class="fig-cap">${cap}</p></section>`;
  const lead = (zh, en) => `<p class="dg-lead">${ZH('<b>全貌：</b>' + zh)}${EN('<b>The big picture:</b> ' + en)}</p>`;
  const key = (rows) => `<ol class="dg-key">${rows.map(([c, zh, en]) => `<li class="k-${c}"><i></i>${ZH(`<b>${{main:'主要',sec:'次要',aux:'輔助'}[c]}</b>${zh}`)}${EN(`<b>${{main:'Main',sec:'Next',aux:'Extra'}[c]}</b> ${en}`)}</li>`).join('')}</ol>`;
  /* 置中標籤：x、y 是百分比座標（標籤中心） */
  const cl = (c, x, y, zh, en) => `<span class="dg-l dg-c ${c}" style="left:${x}%;top:${y}%">${ZH(zh)}${EN(en)}</span>`;

  const FIGS = {
    inside(lv){
      const A = lv === 'adv';
      const I = {
        touch:`<path d="M10 21V11.5a2 2 0 014 0V17"/><path d="M14 15.5a2 2 0 014 0V18"/><path d="M18 17a2 2 0 014 0v4c0 4-3 7-7 7h-1c-3 0-5-1.5-6.5-4L5 19.5a2 2 0 013.3-2.2L10 20"/><path d="M7 8.5a5 5 0 0110 0"/>`,
        chip:`<rect x="8" y="8" width="16" height="16" rx="3"/><rect x="12.5" y="12.5" width="7" height="7" rx="1.5"/><path d="M12 4v4M16 4v4M20 4v4M12 24v4M16 24v4M20 24v4M4 12h4M4 16h4M4 20h4M24 12h4M24 16h4M24 20h4"/>`,
        screen:`<rect x="9" y="3.5" width="14" height="25" rx="3"/><path d="M13.5 7h5M14 24.5h4"/><path d="M26 12.5a5 5 0 010 7M28.5 10a8.5 8.5 0 010 12"/>`,
        mem:`<rect x="4" y="10" width="24" height="12" rx="2"/><path d="M8 14h3v4H8zM14.5 14h3v4h-3zM21 14h3v4h-3zM7 22v3M12 22v3M17 22v3M22 22v3"/>`,
        bat:`<rect x="3" y="10" width="23" height="12" rx="3"/><path d="M28.5 14v4"/><path d="M15.5 12.5l-3 4h4l-3 4"/>`
      };
      const ic = k => `<svg class="ib-ic" viewBox="0 0 32 32" aria-hidden="true">${I[k]}</svg>`;
      const box = (area, c, k, name, role) => `<div class="ib ${c}" style="grid-area:${area}">${ic(k)}<span class="ib-t"><b>${ZH(name[0])}${EN(name[1])}</b><small>${ZH(role[0])}${EN(role[1])}</small></span></div>`;
      const ah = `<svg viewBox="0 0 40 24" aria-hidden="true"><line class="dg-main" x1="2" y1="12" x2="24" y2="12" stroke-width="7"/><polygon class="dg-main-f" points="38,12 22,2 22,22"/></svg>`;
      const av = `<svg viewBox="0 0 40 34" aria-hidden="true"><line class="dg-sec" x1="13" y1="30" x2="13" y2="12" stroke-width="4"/><polygon class="dg-sec-f" points="13,2 6,13 20,13"/><line class="dg-sec" x1="27" y1="4" x2="27" y2="22" stroke-width="4"/><polygon class="dg-sec-f" points="27,32 20,21 34,21"/></svg>`;
      const N = A ? {
        in:[['觸控螢幕','Touch&shy;screen'],['輸入','Input']], cpu:[['晶片','Chip'],['處理','Processing']], out:[['螢幕','Screen'],['輸出','Output']],
        mem:[['記憶','Memory'],['記憶體＋儲存','Memory + storage']], bat:[['鋰離子電池','Lithium-ion battery'],['供電','Power']]
      } : {
        in:[['觸控螢幕','Touch&shy;screen'],['感覺手指','Feels you']], cpu:[['晶片','Chip'],['思考','Thinks']], out:[['螢幕','Screen'],['秀出來','Shows']],
        mem:[['記憶','Memory'],['記住','Remembers']], bat:[['電池','Battery'],['供電','Power']]
      };
      const rows = A
        ? [['main','輸入 → 處理 → 輸出：觸控螢幕把位置傳給晶片，晶片算好，再交給螢幕和喇叭。','Input → processing → output: the touchscreen sends the spot to the chip, which works it out and sends the result to the screen and speaker.'],
           ['sec','晶片不停和記憶交換資料：主記憶體快，放正在處理的；儲存空間大，長久保存。','The chip constantly trades data with memory: main memory is fast for current work; storage is big for keeping things.'],
           ['aux','電池供電給每個零件；相機、感應器、天線等沒有畫出來。','The battery powers every part; cameras, sensors, and antennas are not shown.']]
        : [['main','手指碰螢幕 → 晶片思考 → 螢幕秀出結果。','Finger taps → chip thinks → screen shows the result.'],
           ['sec','晶片一邊想，一邊從記憶拿資料、放資料。','While thinking, the chip keeps taking data from memory and putting it back.'],
           ['aux','電池供電給每個零件。','The battery powers every part.']];
      return wrapFig('inside', {zh:'圖解・手機裡的小電腦',en:'Diagram: The Computer Inside a Phone'},
        lead(A ? '手機和所有電腦一樣：輸入 → 處理 → 輸出，旁邊有記憶，底下有電力。' : '手機就是一台小電腦：感覺、思考、記住、秀出來，全部靠電池。',
             A ? 'like every computer, a phone does input → processing → output, with memory beside it and power underneath.' : 'a phone is a little computer. It feels, thinks, remembers, and shows, all powered by a battery.') +
        `<div class="inx" role="img" aria-label="${A ? '示意圖：觸控螢幕（輸入）把訊號送到晶片（處理），晶片和記憶體交換資料，再送到螢幕和喇叭（輸出）；鋰離子電池供電給所有零件。' : '示意圖：手指碰觸控螢幕，晶片思考，和記憶交換資料，再由螢幕秀出來；電池供電給所有零件。'}">
          ${box('mem','sec','mem',N.mem[0],N.mem[1])}<span class="ia" style="grid-area:a0">${av}</span>
          ${box('in','sec','touch',N.in[0],N.in[1])}<span class="ia" style="grid-area:a1">${ah}</span>
          ${box('cpu','main','chip',N.cpu[0],N.cpu[1])}<span class="ia" style="grid-area:a2">${ah}</span>
          ${box('out','sec','screen',N.out[0],N.out[1])}
          <i class="pl" style="grid-area:p1"></i><i class="pl" style="grid-area:p2"></i><i class="pl" style="grid-area:p3"></i>
          ${box('bat','aux','bat',N.bat[0],N.bat[1])}
        </div>` + key(rows),
        '示意圖：只畫出最重要的零件和資料流向，不是實際的位置和大小；真實的手機裡還有相機、感應器、天線等零件。');
    },
    road(lv){
      const A = lv === 'adv';
      const items = A ? [
        ['up','1976','Apple I 開賣（沃茲尼克設計）','Apple I goes on sale (designed by Wozniak)'],
        ['down','1983','Lisa：9,995 美元，太貴、太慢','Lisa: $9,995, too costly and slow'],
        ['up','1984','麥金塔：2,495 美元，滑鼠加多種字體','Macintosh: $2,495, mouse and many fonts'],
        ['down','1985','30 歲被請離 Apple','Pushed out of Apple at 30'],
        ['up','1986','買下電腦部門，成立皮克斯','Buys a computer division, forms Pixar'],
        ['down','1988','NeXT 電腦：6,500 美元，市場失敗','NeXT computer: $6,500, fails in the market'],
        ['up','1995','《玩具總動員》上映','Toy Story opens'],
        ['up','1996','Apple 宣布收購 NeXT，賈伯斯回來','Apple to buy NeXT; Jobs returns'],
        ['up','2001','iPod：1,000 首歌放進口袋','iPod: 1,000 songs in your pocket'],
        ['up','2007','iPhone 發表','iPhone introduced']
      ] : [
        ['up','1976','Apple I','Apple I'],
        ['down','1983','Lisa 賣不好','The Lisa sells poorly'],
        ['up','1984','麥金塔','Macintosh'],
        ['down','1985','離開 Apple','Leaves Apple'],
        ['down','1988','NeXT 電腦賣不好','NeXT computer sells poorly'],
        ['up','1995','《玩具總動員》','Toy Story'],
        ['up','1996','宣布回到 Apple','Return to Apple announced'],
        ['up','2001','iPod','iPod'],
        ['up','2007','iPhone','iPhone']
      ];
      return wrapFig('road', {zh:'圖解・高高低低的一條路',en:'Diagram: A Road with Ups and Downs'},
        lead(A ? '成功和失敗交錯出現；幾次失敗的經驗，後來接上了成功的產品。' : '成功和失敗輪流出現，不是一路順利。',
             A ? 'successes and failures take turns, and some failures later connect to successful products.' : 'successes and failures take turns. It was not a smooth ride.') +
        `<ol class="road">${items.map(([k,y,zh,en]) => `<li class="r-${k}"><span class="ry">${y}</span><span class="rd" aria-hidden="true"></span><span class="rt">${ZH(zh)}${EN(en)}</span><span class="rk">${ZH(k==='up'?'成功':'失敗')}${EN(k==='up'?'Up':'Down')}</span></li>`).join('')}</ol>` +
        `<ol class="dg-key road-key"><li class="k-up"><i></i>${ZH('<b>主要</b>成功的一步（往右）')}${EN('<b>Main</b> A step up (to the right)')}</li><li class="k-down"><i></i>${ZH('<b>次要</b>失敗的一步（往左）')}${EN('<b>Next</b> A step down (to the left)')}</li><li class="k-aux"><i></i>${ZH('<b>輔助</b>年份')}${EN('<b>Extra</b> Year')}</li></ol>`,
        '年份依 Apple、電腦歷史博物館、皮克斯官網與 2005 年史丹佛演講整理；「成功／失敗」只是本刊為了好讀做的簡化分類。');
    }
  };

  const q = new URLSearchParams(location.search);
  const pick = (param, parse, fallback) => {
    if(q.has(param)){ const p = parse(q.get(param)); return p != null ? p : fallback; }
    const s = parse(readStore(param));
    return s != null ? s : fallback;
  };
  measure(); renderSecondary();
  renderSources(); setLevel(pick('level', parseLevel, 'beg')); setRound(pick('round', parseRound, 1), false); setId(pick('as', parseAs, null)); prefsReady = true; syncPrefs(); updateFb();
})();
