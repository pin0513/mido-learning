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

  const ZE = (zh,en,tag='p',cls='') => `<${tag} class="zh${cls}" lang="zh-Hant">${zh}</${tag}><${tag} class="en${cls}" lang="en">${en}</${tag}>`;
  function block(b){
    if(b.t==='p') return `<div class="pair">${ZE(b.zh,b.en)}</div>`;
    if(b.t==='quote') return `<figure class="qt"><blockquote>${ZE(b.zh,b.en)}</blockquote><figcaption>${ZE('—— '+b.who.zh,'— '+b.who.en,'span')}</figcaption></figure>`;
    if(b.t==='guess') return `<aside class="guess" aria-label="推測"><p class="guess-tag">${ZE('推測','Our guess','span')}</p>${ZE(b.zh,b.en)}</aside>`;
    if(b.t==='img') return `<figure class="pic"><img src="/mag/musk/${b.src}" width="${b.w}" height="${b.h}" alt="${b.zh}" loading="lazy"><figcaption>${ZE(b.cap.zh,b.cap.en,'span')}</figcaption></figure>`;
    if(b.t==='fig') return `<section class="fig" data-fig="${b.id}">${window.MAG_FIGS[b.id]()}</section>`;
    return '';
  }
  function renderBody(){
    const L = C.level[state.level];
    $('#mag-body').innerHTML = L.pages.map((pg,i) =>
      `<section class="page" aria-labelledby="pg-${i}"><p class="pg-no" aria-hidden="true">${i+1} / ${L.pages.length}</p><h2 id="pg-${i}" class="pg-h">${ZE(pg.h.zh,pg.h.en,'span')}</h2><div class="body">${pg.blocks.map(block).join('')}</div></section>`).join('');
    const t = $('#mag-think'); if(t) t.innerHTML = `<h2 class="think-h">${ZE('想一想','Think About It','span')}</h2><p class="think-sub">${ZE('沒有標準答案。挑一題，跟家人聊聊。','There is no single right answer. Pick one and talk with your family.','span')}</p><ol class="think-q">${L.think.map(q => `<li>${ZE(q.zh,q.en)}</li>`).join('')}</ol>`;
    const sv = $('#mag-src'); if(sv) sv.innerHTML = C.sources.slice().sort((a,b)=>a.n-b.n).map(s => `<li id="src-${s.n}"><span class="sn">[${s.n}]</span> <a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>${s.u2?` <a href="${s.u2}" target="_blank" rel="noopener">（存檔版）</a>`:''}${s.u3?` <a href="${s.u3}" target="_blank" rel="noopener">（科學背景 PDF）</a>`:''}</li>`).join('');
    $$('#mag-body w, #mag-think w').forEach(w => { w.tabIndex = 0; w.setAttribute('role','button'); w.setAttribute('aria-haspopup','dialog'); });
    renderWords(); closePop();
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

  const q = new URLSearchParams(location.search);
  const pick = (param, parse, fallback) => {
    if(q.has(param)){ const p = parse(q.get(param)); return p != null ? p : fallback; }
    const s = parse(readStore(param));
    return s != null ? s : fallback;
  };
  measure(); renderSecondary();
  setLevel(pick('level', parseLevel, 'beg')); setRound(pick('round', parseRound, 1), false); setId(pick('as', parseAs, null)); prefsReady = true; syncPrefs(); updateFb();
})();
