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
    s.innerHTML = C.sources.map(x => `<li id="src-${x.n}"><span class="n">${x.n}</span><span class="t">${x.t}<br><a href="${x.u}" target="_blank" rel="noopener">${x.u.replace(/^https?:\/\/(www\d?\.)?/,'')}</a></span></li>`).join('');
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
  /* 1903 飛行者號側面示意：右為機頭（前方雙層升降舵），左為機尾（雙方向舵），螺旋槳在機翼後方 */
  const FLYER = `<rect x="20" y="20" width="230" height="12" rx="6"/><rect x="20" y="78" width="230" height="12" rx="6"/>
    <line x1="55" y1="32" x2="55" y2="78"/><line x1="135" y1="32" x2="135" y2="78"/><line x1="215" y1="32" x2="215" y2="78"/>
    <rect x="268" y="40" width="46" height="8" rx="4"/><rect x="268" y="62" width="46" height="8" rx="4"/><line x1="285" y1="48" x2="285" y2="62"/><line x1="250" y1="82" x2="272" y2="68"/>
    <rect x="-40" y="34" width="8" height="44" rx="4"/><rect x="-22" y="34" width="8" height="44" rx="4"/><line x1="-32" y1="56" x2="20" y2="84"/>
    <path d="M30 108 H222 Q252 108 268 92"/><line x1="80" y1="90" x2="80" y2="108"/><line x1="190" y1="90" x2="190" y2="108"/>
    <rect x="100" y="62" width="58" height="16" rx="8"/><ellipse cx="6" cy="55" rx="5" ry="26"/>`;
  function arrow(x1,y1,x2,y2,w,cls){
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L, h=w*2.2, bx=x2-ux*h, by=y2-uy*h, px=-uy*w*1.1, py=ux*w*1.1;
    return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke-width="${w}" stroke-linecap="butt"/><polygon class="${cls}-f" points="${x2},${y2} ${bx+px},${by+py} ${bx-px},${by-py}"/>`;
  }
  /* 弧形箭頭：圓心 cx,cy 半徑 r，從角度 a0 到 a1（度，0 = 右，順時針為正） */
  function arc(cx,cy,r,a0,a1,w,cls){
    const P = a => [cx + r*Math.cos(a*Math.PI/180), cy + r*Math.sin(a*Math.PI/180)];
    const d = a1 > a0 ? 1 : -1, stop = a1 - d*10, [x0,y0] = P(a0), [x1,y1] = P(stop), [x2,y2] = P(a1);
    const big = Math.abs(stop - a0) > 180 ? 1 : 0, sw = d > 0 ? 1 : 0;
    const tx = x2 - x1, ty = y2 - y1, L = Math.hypot(tx,ty), px = -ty/L*w*1.2, py = tx/L*w*1.2;
    return `<path class="${cls}" d="M${x0} ${y0} A${r} ${r} 0 ${big} ${sw} ${x1} ${y1}" stroke-width="${w}" fill="none"/><polygon class="${cls}-f" points="${x2+tx/L*w*.6},${y2+ty/L*w*.6} ${x1+px},${y1+py} ${x1-px},${y1-py}"/>`;
  }
  const wrapFig = (id, h, body, cap) => `<section class="fig" id="fig-${id}" aria-label="圖解"><h3 class="fig-h">${ZH(h.zh)}${EN(h.en)}</h3>${body}<p class="fig-cap">${cap}</p></section>`;
  const lead = (zh, en) => `<p class="dg-lead">${ZH('<b>全貌：</b>' + zh)}${EN('<b>The big picture:</b> ' + en)}</p>`;
  const key = (rows) => `<ol class="dg-key">${rows.map(([c, zh, en]) => `<li class="k-${c}"><i></i>${ZH(`<b>${{main:'主要',sec:'次要',aux:'輔助'}[c]}</b>${zh}`)}${EN(`<b>${{main:'Main',sec:'Next',aux:'Extra'}[c]}</b> ${en}`)}</li>`).join('')}</ol>`;
  const lbl = (c, x, y, zh, en) => `<span class="dg-l ${c}" style="left:${x}%;top:${y}%">${ZH(zh.split(/(：|（)/).map(t => t==='：' ? t : t==='（' ? '' : `<span class="nw">${t.startsWith('機') || /）$/.test(t) ? '（'+t : t}</span>`).join(''))}${EN(en)}</span>`;

  const FIGS = {
    forces(lv){
      const svg = `<svg viewBox="0 0 640 360" role="img" class="dg-svg"><title>飛行者號受到四種力的示意圖：升力向上、重力向下、推力向前、阻力向後。</title>
        <g class="fl dg-plane" transform="translate(204 136) scale(.85)">${FLYER}</g>
        ${arrow(322,146,322,42,10,'dg-main')}${arrow(322,238,322,330,10,'dg-main')}
        ${arrow(484,187,596,187,6,'dg-sec')}${arrow(158,187,52,187,6,'dg-sec')}
        <polyline class="dg-aux" points="268,156 92,78"/><polyline class="dg-aux" points="206,210 108,278"/>
      </svg>`;
      const rows = [['main','升力和重力：一上一下。','Lift and weight: up and down.'],['sec','推力和阻力：一前一後。','Thrust and drag: forward and back.']];
      rows.push(lv === 'adv' ? ['aux','四力平衡時等速飛行；哪邊大，就往哪邊加速。','Balanced forces mean steady flight; the bigger force wins.'] : ['aux','零件名稱：機翼、螺旋槳。','Part names: wing and propeller.']);
      return wrapFig('forces', {zh:'圖解・四種力',en:'Diagram: The Four Forces'},
        lead('飛機在空中，同時被四種力拉著。','an airplane in the air is pulled by four forces at once.') +
        `<div class="dg"><div class="dg-box">${svg}
          ${lbl('main',54,5,'升力','Lift')}${lbl('main',54,84,'重力','Weight')}
          ${lbl('sec',79,27,'推力','Thrust')}${lbl('sec',5,27,'阻力','Drag')}
          ${lbl('aux',6,11,'機翼','Wing')}${lbl('aux',4,74,'螺旋槳','Propeller')}
        </div></div>` + key(rows),
        '示意圖：依 1903 萊特飛行者號側面配置簡化，右邊是機頭（前方升降舵），左邊是機尾。箭頭長短只表示方向，不代表力的大小。');
    },
    axes(lv){
      /* 主要：正面看翼端扭曲 → 兩側升力不同 → 翻滾 */
      const main = `<svg viewBox="0 -20 600 300" role="img" class="dg-svg"><title>正面示意：機翼一側扭向迎風、升力較大，另一側升力較小，飛機因此向一側傾斜。</title>
        <g transform="rotate(6 300 150)">
          <g class="fl"><rect x="40" y="118" width="520" height="10" rx="5"/><rect x="40" y="168" width="520" height="10" rx="5"/>
          ${[70,150,230,370,450,530].map(x => `<line x1="${x}" y1="128" x2="${x}" y2="168"/>`).join('')}
          <rect x="282" y="150" width="36" height="18" rx="6"/><ellipse cx="236" cy="148" rx="30" ry="30" class="prop"/><ellipse cx="364" cy="148" rx="30" ry="30" class="prop"/>
          <line x1="300" y1="178" x2="300" y2="206"/><line x1="270" y1="206" x2="330" y2="206"/></g>
          ${arrow(62,112,62,36,10,'dg-main')}${arrow(538,112,538,84,6,'dg-main')}
        </g>
        ${arc(300,150,92,-150,-40,5,'dg-sec')}
        <circle cx="300" cy="150" r="7" class="dg-axis"/><circle cx="300" cy="150" r="2.5" class="dg-axis-f"/>
        <polyline class="dg-aux" points="306,158 352,222"/>
      </svg>`;
      const pitch = `<svg viewBox="0 0 280 170" role="img" class="dg-svg"><title>側面示意：前方升降舵讓機頭抬起或壓低。</title>
        <g class="fl"><rect x="96" y="70" width="80" height="7" rx="3"/><rect x="96" y="104" width="80" height="7" rx="3"/><line x1="110" y1="77" x2="110" y2="104"/><line x1="162" y1="77" x2="162" y2="104"/>
        <line x1="40" y1="70" x2="40" y2="104"/><line x1="48" y1="70" x2="48" y2="104"/><line x1="48" y1="90" x2="96" y2="100"/><line x1="176" y1="104" x2="214" y2="92"/>
        <path d="M100 126 H200 Q222 126 232 112"/></g>
        <g transform="rotate(-18 236 88)"><rect class="hl" x="214" y="78" width="44" height="6" rx="3"/><rect class="hl" x="214" y="96" width="44" height="6" rx="3"/></g>
        ${arc(140,92,74,-150,-30,4,'dg-sec')}
        <circle cx="136" cy="92" r="6" class="dg-axis"/><circle cx="136" cy="92" r="2" class="dg-axis-f"/></svg>`;
      const yaw = `<svg viewBox="0 0 280 170" role="img" class="dg-svg"><title>由上往下看的示意：尾部方向舵讓機頭往左或往右轉。</title>
        <g class="fl"><rect x="120" y="14" width="34" height="142" rx="5"/><line x1="154" y1="85" x2="206" y2="85"/><rect x="206" y="62" width="18" height="46" rx="4"/>
        <line x1="120" y1="85" x2="66" y2="85"/></g>
        <g transform="rotate(22 64 85)"><rect class="hl" x="40" y="81" width="26" height="8" rx="3"/></g>
        ${arc(137,85,96,-24,24,4,'dg-sec')}
        <circle cx="137" cy="85" r="6" class="dg-axis"/><circle cx="137" cy="85" r="2" class="dg-axis-f"/></svg>`;
      const A = lv === 'adv';
      return wrapFig('axes', {zh:'圖解・三個方向的控制',en:'Diagram: Control in Three Directions'},
        lead(A ? '飛機能繞三條軸轉動，飛行者號各用一種裝置控制。' : '飛機在空中會往三個方向轉，各有一個控制的方法。',
             A ? 'an airplane can turn around three axes, and the Flyer had one control for each.' : 'an airplane can turn three ways, and each way has its own control.') +
        `<div class="dg"><div class="dg-box ax-main">${main}
          ${lbl('main',2,66,A?'扭向迎風：升力大':'這邊升力變大',A?'Into the wind: more lift':'More lift here')}
          ${lbl('main',70,3,A?'另一側：升力小':'那邊升力變小',A?'Other side: less lift':'Less lift here')}
          ${lbl('sec',45,3,'翻滾','Roll')}
          ${lbl('aux',60,82,A?'翻滾軸（機頭到機尾）':'中心線（機頭到機尾）',A?'Roll axis (nose to tail)':'Center line (nose to tail)')}
        </div>
        <p class="ax-cap">${ZH('<b>主要</b>從正面看：翼端扭曲讓飛機向一側傾斜')}${EN('<b>Main</b> Front view: wing warping makes the airplane lean')}</p>
        <div class="ax-pair">
          <div><div class="dg-box ax-sm">${pitch}${lbl('sec',6,4,'俯仰','Pitch')}${lbl('aux',66,76,'升降舵（前）','Elevator (front)')}</div>
            <p class="ax-cap">${ZH('<b>次要</b>側面看：升降舵讓機頭抬起或壓低')}${EN('<b>Next</b> Side view: the elevator tips the nose up or down')}</p></div>
          <div><div class="dg-box ax-sm">${yaw}${lbl('sec',6,4,'偏航','Yaw')}${lbl('aux',4,76,'方向舵（後）','Rudder (back)')}</div>
            <p class="ax-cap">${ZH('<b>次要</b>從上面看：方向舵讓機頭左轉或右轉')}${EN('<b>Next</b> Top view: the rudder turns the nose left or right')}</p></div>
        </div></div>` +
        key([['main','翼端扭曲 → 翻滾（左右傾斜）。','Wing warping → roll (lean left or right).'],
             ['sec','升降舵 → 俯仰；方向舵 → 偏航。','Elevator → pitch; rudder → yaw.'],
             ['aux', A ? '圓點是轉動軸；駕駛扭動臀部托架，就能同時扭曲機翼、轉動方向舵。' : '圓點是轉動的中心；三個一起控制，飛機才穩。', A ? 'Dots mark the axes; a hip cradle worked warping and rudder together.' : 'Dots mark the turning centers; using all three keeps the plane steady.']]),
        '示意圖：機身大幅簡化，扭曲角度和舵面角度都畫得比實際誇張，方便看出差別；不是實際尺寸。');
    },
    loop(lv){
      const A = lv === 'adv';
      const steps = A ? [
        ['用李林塔爾的資料預測升力','Predict lift from Lilienthal’s data'],
        ['1901 年實測：只有約 1/3','1901 test: only about 1/3'],
        ['提出假設：舊資料可能有錯','Hypothesis: the old data may be wrong'],
        ['腳踏車測試，再用風洞自己量','Bicycle test, then their own wind tunnel'],
        ['用新數據設計 1902 滑翔機，成功','New data → the 1902 glider works']
      ] : [
        ['照書上的數字算升力','Work out lift from the book'],
        ['實際飛：只有約 1/3','Real flight: only about 1/3'],
        ['懷疑：是不是數字錯了？','Wonder: is the number wrong?'],
        ['做風洞，自己量','Build a wind tunnel and measure'],
        ['用新數字，1902 年飛得好','New numbers: 1902 flies well']
      ];
      return wrapFig('loop', {zh:'圖解・用實驗檢驗資料',en:'Diagram: Testing the Data by Experiment'},
        lead(A ? '預測和實測不合時，他們回頭檢查資料，用實驗找出答案。' : '算出來的和飛出來的不一樣，他們就自己做實驗找答案。',
             A ? 'when prediction and test disagreed, they went back to check the data and used experiments to find the answer.' : 'when the math and the real flight did not match, they did experiments to find out why.') +
        `<ol class="flow">${steps.map((s,i) => `<li class="${i===1?'bad':''}${i===4?'good':''}"><span class="fn" aria-hidden="true">${i+1}</span><span class="ft">${ZH(s[0])}${EN(s[1])}</span></li>`).join('')}</ol>
        <div class="flow-side">
          <p class="method">${ZH('<b>次要・關鍵方法</b>每次只改一個條件，其他都不動。')}${EN('<b>Next · Key method</b> Change one thing at a time; keep the rest the same.')}</p>
          <ul class="nums">
            <li>${ZH(A?'粗測多達 200 種翼片':'約 200 種機翼模型')}${EN(A?'Up to 200 wing shapes':'About 200 model wings')}</li>
            <li>${ZH('升力只有預測的約 1/3')}${EN('Lift: about 1/3 of prediction')}</li>
            ${A ? `<li>${ZH('斯米頓係數 0.005 → 約 0.0033')}${EN('Smeaton’s coefficient 0.005 → about 0.0033')}</li>` : ''}
          </ul>
        </div>` +
        key([['main','一步接一步：預測 → 實測 → 懷疑 → 再量 → 改設計。','Step by step: predict → test → doubt → measure → redesign.'],
             ['sec','一次只改一個條件。','Change one thing at a time.'],
             ['aux','重要數字。','Key numbers.']]),
        '流程整理自 NASA 格倫研究中心與史密森尼國家航空太空博物館的說明；各來源記載的模型數量略有不同（約 30～50 種正式測試，粗測多達 200 種）。');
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
