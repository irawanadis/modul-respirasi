
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));

const ICP={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3"/><path d="M12 17h.01"/>',cards:'<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v11"/>',kase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M12 11v5M9.5 13.5h5"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2"/>',hash:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',bm:'<path d="M6 3h12v18l-6-4-6 4z"/>',note:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',check:'<path d="M5 12l5 5L20 7"/>'};
const ico=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICP[n]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- storage ---------- */
let storeOK=true; const MEM={}; const KEY='respirasi.v1.';
try{localStorage.setItem(KEY+'t','1');localStorage.removeItem(KEY+'t');}catch(e){storeOK=false;}
function load(k,d){try{if(storeOK){const v=localStorage.getItem(KEY+k);return v==null?d:JSON.parse(v);}}catch(e){} return k in MEM?MEM[k]:d;}
function save(k,v){MEM[k]=v; if(!storeOK) return; try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch(e){storeOK=false;$('#storeWarn').hidden=false;}}

/* ---------- language ---------- */
const LANG='id';
document.documentElement.lang=LANG;
const DATA=DATA_ALL[LANG];
const MODS=DATA.mods, SECS=[]; MODS.forEach(m=>m.sections.forEach(s=>{s.mod=m;SECS.push(s);}));
const SEC=Object.fromEntries(SECS.map(s=>[s.id,s])); const MOD=Object.fromEntries(MODS.map(m=>[m.id,m]));
const VIEW=$('#view');
const PARTNAME={A:'Faal Paru',B:'Gas Darah, Asam Basa, dan Elektrolit',C:'Penyakit dan Terapi'};
const PARTSHORT={A:'Faal paru',B:'Gas darah',C:'Penyakit'};
const PARTS=Object.keys(PARTNAME);
const mlab=m=>PARTSHORT[m.part]+' · '+m.num;
const backBar=()=>`<p class="crumb noprint"><a href="#/">Home</a></p>`;
const BAB='BAB';
const ST={done:load('done',{}),bm:load('bm',{}),cards:load('cards',{}),qres:load('qres',{})};

/* static template text */
function applyStatic(){
  document.title='Modul Respirasi KFR';
  $('.skip').textContent='Lewati ke konten';
  $('#menuBtn').setAttribute('aria-label','Buka menu navigasi');
  $('.brand').setAttribute('aria-label','Beranda');
  $('.brandtxt').innerHTML='<b>Respirasi KFR</b><small>Faal paru · Gas darah · Terapi</small>';
  $('label[for="searchInput"]').textContent='Cari istilah di seluruh materi';
  $('#searchInput').placeholder='Cari istilah… (tekan /)';
  $('#searchForm button').setAttribute('aria-label','Cari');
  $('.seg').setAttribute('aria-label','Mode belajar');
  $('#modeFull').textContent='Lengkap';$('#modeFull').title='Mode Belajar Lengkap';
  $('#modeReview').textContent='Review';$('#modeReview').title='Mode Review Cepat';
  $('#themeBtn').setAttribute('aria-label','Ganti tema terang/gelap');$('#themeBtn').title='Tema terang/gelap';
  $('#sidebar').setAttribute('aria-label','Navigasi materi');
  $('#resetBtn').textContent='Reset seluruh progres…';
  $('.navlabel').textContent='Modul';$('#drawTitle').textContent='Menu & daftar isi';$('#drawClose').setAttribute('aria-label','Tutup menu');
  $('#storeWarn').textContent='Penyimpanan lokal diblokir oleh browser: aplikasi tetap dapat dipakai, tetapi progres, bookmark, dan status flashcard tidak tersimpan setelah halaman ditutup.';
  $('#lightbox').setAttribute('aria-label','Gambar diperbesar');
  $('#lbClose').setAttribute('aria-label','Tutup gambar');
  $('#cfTitle').textContent='Konfirmasi';$('#cfNo').textContent='Batal';$('#cfYes').textContent='Ya, lanjutkan';

}
applyStatic();
if(!storeOK) $('#storeWarn').hidden=false;

/* ---------- theme & mode ---------- */
function setTheme(t){document.documentElement.setAttribute('data-theme',t);save('theme',t);}
setTheme(load('theme',(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'));
$('#themeBtn').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
function setMode(m){document.body.classList.toggle('mode-review',m==='review');$('#modeFull').setAttribute('aria-pressed',m!=='review');$('#modeReview').setAttribute('aria-pressed',m==='review');save('mode',m);}
setMode(load('mode','full'));
$('#modeFull').onclick=()=>{setMode('full');toast('Mode Belajar Lengkap');};
$('#modeReview').onclick=()=>{setMode('review');toast('Mode Review Cepat: ringkasan, tabel, poin ujian');};

function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200);}
function confirmDlg(msg){return new Promise(res=>{const d=$('#confirmDlg');$('#cfMsg').textContent=msg;const done=v=>{d.close();res(v);};$('#cfYes').onclick=()=>done(true);$('#cfNo').onclick=()=>done(false);d.oncancel=e=>{e.preventDefault();done(false);};d.showModal();$('#cfNo').focus();});}

/* ---------- nav ---------- */
if(window.self!==window.top)document.documentElement.classList.add('bingkai');
const NAV=[['#/','home','Home'],['#/m/g1','book','Faal Paru'],['#/m/g11','book','Gas Darah dan Elektrolit'],['#/m/g17','book','Penyakit dan Terapi'],['#/quiz','quiz','Kuis'],['#/flash','cards','Flashcard'],['#/case','kase','Kasus bertahap'],['#/viz','calc','Kalkulator skor'],['#/bm','bm','Bookmark'],['#/annotations','note','Catatan saya'],['#/print','print','Cetak ringkasan']];
function renderNav(){
  $('#navLinks').innerHTML=NAV.map(n=>`<li><a href="${n[0]}" data-nav="${n[0]}">${ico(n[1])}${esc(n[2])}</a></li>`).join('');
  $('.navlabel').textContent='Daftar isi';
  let lp='';
  $('#modList').innerHTML=MODS.map(m=>{let h='';if(m.part!==lp){lp=m.part;h=`<li class="navgrp ng-${m.part}">${esc(PARTNAME[m.part])}</li>`;}return h+`<li><a href="#/m/${m.id}" data-nav="#/m/${m.id}"><span class="mnum mn-${m.part}">${esc(m.num)}</span><span>${esc(m.title)}</span>${ST.done[m.id]?`<span class="mdone" aria-label="${'selesai'}">✓</span>`:''}</a></li>`;}).join('');
  const n=MODS.filter(m=>ST.done[m.id]).length;
  $('#progFill').style.width=(100*n/MODS.length)+'%';
  $('#progTxt').textContent=`${n} dari ${MODS.length} bab selesai`;
}
function markNav(route){$$('[data-nav]').forEach(a=>{const h=a.getAttribute('data-nav');const cur=(h==='#/'?route==='#/':route.startsWith(h));a.removeAttribute('aria-current');if(cur)a.setAttribute('aria-current','page');});}
const menuBtn=$('#menuBtn');
function closeNav(){document.body.classList.remove('navopen');menuBtn.setAttribute('aria-expanded','false');$('#scrim').hidden=true;}
menuBtn.onclick=()=>{const o=!document.body.classList.contains('navopen');document.body.classList.toggle('navopen',o);menuBtn.setAttribute('aria-expanded',String(o));$('#scrim').hidden=!o;};
$('#scrim').onclick=closeNav;$('#drawClose').onclick=()=>{closeNav();menuBtn.focus();};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navopen')){closeNav();menuBtn.focus();}});
$('#resetBtn').onclick=async()=>{if(await confirmDlg('Hapus seluruh progres modul, bookmark, status flashcard, dan riwayat kuis di perangkat ini? Tindakan ini tidak dapat dibatalkan.')){['done','bm','cards','qres'].forEach(k=>{ST[k]={};save(k,{});});renderNav();route();toast('Progres direset');}};

/* ---------- search ---------- */
$('#searchForm').onsubmit=e=>{e.preventDefault();const q=$('#searchInput').value.trim();if(q)location.hash='#/search?q='+encodeURIComponent(q);};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('#searchInput').focus();}});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function stripHTML(h){const d=document.createElement('div');d.innerHTML=h;return d.textContent;}
const CARDTXT=DATA.cards.map(c=>({c,t:norm(stripHTML(c.f)+' '+stripHTML(c.b))}));
SECS.forEach(s=>s.ntext=norm(s.title+' '+s.text));
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function hl(h,terms){terms.forEach(t=>{if(t.length<2)return;const re=new RegExp('('+reEsc(t)+')','gi');h=h.replace(/(>|^)([^<]*)/g,(m,p,txt)=>p+txt.replace(re,'<mark>$1</mark>'));});return h;}
function snippet(text,terms){const nt=norm(text);let i=nt.indexOf(terms[0]);if(i<0)i=0;const a=Math.max(0,i-90),b=Math.min(text.length,i+170);return hl(esc((a>0?'…':'')+text.slice(a,b)+(b<text.length?'…':'')),terms);}
function viewSearch(q){
  $('#searchInput').value=q;
  const terms=norm(q).split(/\s+/).filter(Boolean);
  const res=SECS.filter(s=>terms.every(t=>s.ntext.includes(t))).map(s=>{let sc=0;terms.forEach(t=>{if(norm(s.title).includes(t))sc+=5;sc+=(s.ntext.split(t).length-1);});return {s,sc};}).sort((a,b)=>b.sc-a.sc);
  const cr=CARDTXT.filter(x=>terms.every(t=>x.t.includes(t)));
  VIEW.innerHTML=`${backBar()}<p class="kicker">${'Hasil pencarian'}</p><h1>“${esc(q)}”</h1><p class="muted">${res.length} ${'bagian materi'} · ${cr.length} flashcard${''}</p>`+
   (res.length?res.slice(0,60).map(({s})=>`<a class="sres" href="#/s/${s.id}?hl=${encodeURIComponent(q)}"><div class="where">${mlab(s.mod)} · ${esc(s.mod.title)}</div><b>${hl(esc(s.title),terms)}</b><div>${snippet(s.text,terms)}</div></a>`).join(''):`<div class="card">${'Tidak ada bagian materi yang memuat semua kata kunci. Coba kata lain atau lebih sedikit kata.'}</div>`)+
   (cr.length?`<h3>${'Flashcard terkait'}</h3>`+cr.slice(0,20).map(x=>`<div class="sres"><div class="where">${mlab(MOD[x.c.m])} · ${esc(x.c.t)}</div><b>${x.c.f}</b><div>${x.c.b}</div></div>`).join(''):'');
}

/* ---------- home ---------- */
function viewHome(){
  const nDone=MODS.filter(m=>ST.done[m.id]).length;
  const ok=Object.values(ST.cards).filter(v=>v==='ok').length;
  const best=load('best',null);
  const last=load('last',null);
  const pct=Math.round(100*nDone/MODS.length);
  const go=last&&SEC[last]?{h:'#/s/'+last,t:'Lanjutkan'+': '+SEC[last].title}:{h:'#/m/g1',t:'Mulai belajar'};
  const ch=m=>`<a class="ch${ST.done[m.id]?' is-done':''}" href="#/m/${m.id}"><span class="n">${esc(m.num)}</span><span class="t">${esc(m.title)}</span>${ST.done[m.id]?`<span class="d" aria-label="${'selesai'}">${ico('check')}</span>`:''}</a>`;
  const ms=p=>MODS.filter(m=>m.part===p);
  const tools=[['#/quiz','quiz','Kuis',`${DATA.quiz.length} ${'soal pilihan ganda + pembahasan'}`],
    ['#/flash','cards','Flashcard',`${DATA.cards.length} ${'kartu ingat cepat'}`],
    ['#/case','kase','Kasus',`${DATA.cases.length} ${'kasus klinis bertahap'}`],
    ['#/viz','calc','Kalkulator',`${VIZLIST.length} ${'kalkulator klinis'}`],
    ['#/m/g24','hash','Angka wajib','Nilai normal dan ambang penting'],
    ['#/bm','bm','Penanda & catatan','Simpanan pribadi Anda']];
  VIEW.innerHTML=`<section class="hero"><div><span class="kick">${'Modul belajar KFR'}</span><h1>${'Respirasi untuk Residen KFR'}</h1><p>${MODS.length} bab: spirometri dan uji faal paru, analisis gas darah, gangguan elektrolit, PPOK, terapi inhalasi, tuberkulosis, dan inhalasi zat toksik.</p>
  <a class="btn" href="${go.h}"><span>${esc(go.t)}</span>${ico('arrow')}</a></div>
  <div class="hstat"><div class="ring" style="--p:${pct}" role="img" aria-label="${'Progres'} ${pct}%"><div><b>${pct}%</b><small>${'progres'}</small></div></div>
  <dl><div><dt>${'Bab selesai'}</dt><dd>${nDone}/${MODS.length}</dd></div><div><dt>${'Kartu dikuasai'}</dt><dd>${ok}/${DATA.cards.length}</dd></div><div><dt>${'Kuis terbaik'}</dt><dd>${best==null?'—':best+'%'}</dd></div></dl></div></section>
  <div class="shd"><h2>${'Alat belajar'}</h2></div>
  <nav class="tgrid" aria-label="${'Alat belajar'}">${tools.map(t=>`<a href="${t[0]}"><span class="ic">${ico(t[1])}</span><b>${t[2]}</b><small>${t[3]}</small></a>`).join('')}</nav>
  <div class="lists lists3">${PARTS.map(p=>`<section aria-labelledby="hl${p}"><h2 id="hl${p}">${esc(PARTNAME[p])} <em>${ms(p).length} BAB</em></h2><div class="grid">${ms(p).map(ch).join('')}</div></section>`).join('')}</div>
  <p class="about">${'Keputusan klinis tetap mengikuti pemeriksaan pasien dan pedoman yang berlaku. Progres, penanda, dan catatan tersimpan hanya di perangkat ini.'}</p>`;
  hydrate(VIEW);
}
/* ---------- floating Home + chapter TOC ---------- */
function setupFab(){
  if($('#fab'))return;
  document.body.insertAdjacentHTML('beforeend',`<div id="fab" class="fab noprint"><button type="button" id="fabToc" class="fabbtn" aria-expanded="false" aria-controls="fabPanel" title="${'Daftar isi'}" aria-label="${'Daftar isi'}">${ico('list')}<span>${'Isi'}</span></button><a id="fabHome" class="fabbtn" href="#/" title="${'Kembali ke Home'}" aria-label="${'Kembali ke Home'}">${ico('home')}<span>Home</span></a><div id="fabPanel" class="fabpanel" hidden></div></div>`);
  const b=$('#fabToc'),pn=$('#fabPanel');
  b.onclick=()=>{const o=pn.hidden;if(o)fillFab();pn.hidden=!o;b.setAttribute('aria-expanded',String(o));};
  document.addEventListener('click',e=>{if(!pn.hidden&&!e.target.closest('#fab')){pn.hidden=true;b.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pn.hidden){pn.hidden=true;b.setAttribute('aria-expanded','false');b.focus();}});
}
function fillFab(){
  const h=location.hash||'#/';let m=null,mm;
  if((mm=h.match(/^#\/m\/([\w-]+)/)))m=MOD[mm[1]];else if((mm=h.match(/^#\/s\/([\w-]+)/))&&SEC[mm[1]])m=SEC[mm[1]].mod;
  const pn=$('#fabPanel');
  pn.innerHTML=m?`<b>${esc(mlab(m))}: ${esc(m.title)}</b><ol>${m.sections.map(s=>`<li><a href="#/s/${s.id}">${esc(s.title)}</a></li>`).join('')}</ol><div class="fabgrp">${esc(PARTNAME[m.part])}</div><div class="btnrow">${MODS.filter(x=>x.part===m.part).map(x=>x===m?'':`<a class="chip" href="#/m/${x.id}" style="text-decoration:none;color:inherit" title="${esc(x.title)}">${esc(x.num)}</a>`).join('')}</div><div class="btnrow"><a class="btn ghost" href="#/">Home</a></div>`
   :`<b>${'Daftar isi'}</b>${PARTS.map(p=>`<div class="fabgrp">${esc(PARTNAME[p])}</div><ol>${MODS.filter(x=>x.part===p).map(x=>`<li><a href="#/m/${x.id}">${esc(x.title)}</a></li>`).join('')}</ol>`).join('')}`;
  $$('a',pn).forEach(a=>a.addEventListener('click',()=>{pn.hidden=true;$('#fabToc').setAttribute('aria-expanded','false');}));
}
/* ---------- kembali ke pertanyaan notulensi ---------- */
let BACKQ=null;try{BACKQ=JSON.parse(sessionStorage.getItem('respBackQ')||'null');}catch(e){BACKQ=null;}
function setBackQ(v){BACKQ=v;try{if(v)sessionStorage.setItem('respBackQ',JSON.stringify(v));else sessionStorage.removeItem('respBackQ');}catch(e){}}
document.addEventListener('click',e=>{const a=e.target.closest('a.learn');if(a)setBackQ({h:a.dataset.back,l:a.dataset.backlab||''});});
function showBackQ(){
  let b=$('#backq');if(b)b.remove();
  if(!BACKQ)return;
  const cur=(location.hash||'#/').split('?')[0],tgt=BACKQ.h.split('?')[0],ts=SEC[tgt.replace('#/s/','')];
  const curMod=(cur.match(/^#\/m\/([\w-]+)/)||[])[1]||((cur.match(/^#\/s\/([\w-]+)/)||[])[1]&&SEC[cur.slice(4)]?SEC[cur.slice(4)].mod.id:null);
  if(ts&&curMod===ts.mod.id){setBackQ(null);return;}
  document.body.insertAdjacentHTML('beforeend',`<div id="backq" class="backq noprint" role="region" aria-label="${'Kembali ke pertanyaan'}"><a href="${esc(BACKQ.h)}"><span>← ${'Kembali ke pertanyaan'}</span><small>${esc(BACKQ.l)}</small></a><button type="button" aria-label="${'Tutup'}">×</button></div>`);
  b=$('#backq');$('button',b).onclick=()=>{setBackQ(null);b.remove();};
}

/* ---------- module ---------- */
function bmLabel(on,title){return (on?'Hapus bookmark':'Bookmark bagian ini')+': '+title;}
function secHTML(s){return `<section class="sec" id="${s.id}" aria-labelledby="h-${s.id}"><div class="sechead"><div><h2 id="h-${s.id}">${esc(s.title)}</h2></div><button class="bmbtn" data-bm="${s.id}" aria-pressed="${!!ST.bm[s.id]}" aria-label="${esc(bmLabel(!!ST.bm[s.id],s.title))}" title="Bookmark">${ico('bm')}</button></div>${s.html}</section>`;}
function viewModule(id,secId,hlq){
  const m=MOD[id]; if(!m){VIEW.innerHTML=`<div class="card">${'Modul tidak ditemukan.'}</div>`;return;}
  const i=MODS.indexOf(m), prev=MODS[i-1], next=MODS[i+1];
  const nq=DATA.quiz.filter(q=>q.m===id).length, nc=DATA.cards.filter(c=>c.m===id).length;
  VIEW.innerHTML=`<header class="chead modhead"><p class="crumb"><a href="#/">Home</a> · ${esc(PARTNAME[m.part])} · Bab ${esc(m.num)}</p><h1>${esc(m.title)}</h1><div class="goal"><b>${'Tujuan belajar'}</b><p>${esc(m.goal)}</p></div></header>
  <div class="reviewbanner">${'Mode Review aktif: gambar, daftar poin, dan soal mengingat disembunyikan; teks inti, tabel, dan poin sering keliru tetap tampil.'}</div>
  <details class="toc" open><summary>${'Daftar bagian'} (${m.sections.length})</summary><ol>${m.sections.map(s=>`<li><a href="#/s/${s.id}">${esc(s.title)}</a></li>`).join('')}</ol></details>
  ${m.sections.map(secHTML).join('')}
  <div class="modfoot"><div class="btnrow" style="margin:0"><button class="btn ${ST.done[id]?'ghost':''}" id="doneBtn" aria-pressed="${!!ST.done[id]}">${ST.done[id]?'✓ Modul selesai (klik untuk membatalkan)':'Tandai modul selesai'}</button>${nq?`<a class="btn ghost" href="#/quiz?m=${id}">${'Kuis modul'} (${nq})</a>`:''}${nc?`<a class="btn ghost" href="#/flash?m=${id}">Flashcard${''} (${nc})</a>`:''}</div>
  <div class="pager"><a class="btn ghost" href="#/">${'Home / daftar isi'}</a>${prev?`<a class="btn ghost" href="#/m/${prev.id}" aria-label="${'Modul sebelumnya'}: ${esc(prev.title)}">← ${'Sebelumnya'}</a>`:''}${next?`<a class="btn" href="#/m/${next.id}" aria-label="${'Modul berikutnya'}: ${esc(next.title)}">${'Berikutnya'} →</a>`:''}</div></div>`;
  $('.modhead',VIEW).insertAdjacentHTML('afterend',anControls());
  hydrate(VIEW);
  anBindChapter(m);
  $('#doneBtn').onclick=()=>{ST.done[id]=!ST.done[id];if(!ST.done[id])delete ST.done[id];save('done',ST.done);renderNav();viewModule(id);toast(ST.done[id]?'Modul ditandai selesai':'Tanda selesai dihapus');};
  if(secId){const el=document.getElementById(secId);if(el){if(hlq)highlightIn(el,hlq);requestAnimationFrame(()=>{el.scrollIntoView({block:'start'});el.classList.add('flash');});save('last',secId);}}
  else{window.scrollTo(0,0);save('last',m.sections[0].id);}
}
function highlightIn(el,q){const terms=norm(q).split(/\s+/).filter(t=>t.length>1);if(!terms.length)return;
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  const re=new RegExp(terms.map(reEsc).join('|'),'g');
  nodes.forEach(n=>{const t=n.nodeValue;const nt=norm(t);if(nt.length!==t.length||!terms.some(x=>nt.includes(x))||n.parentNode.closest('button'))return;
    const frag=document.createDocumentFragment();let i=0,m;re.lastIndex=0;
    while((m=re.exec(nt))){frag.append(t.slice(i,m.index));const mk=document.createElement('mark');mk.textContent=t.slice(m.index,m.index+m[0].length);frag.append(mk);i=m.index+m[0].length;}
    frag.append(t.slice(i));n.parentNode.replaceChild(frag,n);});}

function hydrate(root){
  $$('img[data-key]',root).forEach(im=>{if(IMG[im.dataset.key])im.src=IMG[im.dataset.key];else im.alt='Gambar tidak tersedia';});
  $$('.figbtn',root).forEach(b=>b.onclick=()=>openLB(b));
  $$('.rbtn',root).forEach(b=>b.onclick=()=>{const a=b.nextElementSibling;a.hidden=!a.hidden;b.setAttribute('aria-expanded',String(!a.hidden));b.textContent=a.hidden?'Tampilkan jawaban':'Sembunyikan jawaban';});
  $$('[data-bm]',root).forEach(b=>b.onclick=()=>{const id=b.dataset.bm;if(ST.bm[id])delete ST.bm[id];else ST.bm[id]=Date.now();save('bm',ST.bm);const on=!!ST.bm[id];b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',bmLabel(on,SEC[id].title));toast(on?'Ditambahkan ke bookmark':'Bookmark dihapus');});
  $$('.vizmount',root).forEach(el=>{const f=VIZ[el.dataset.viz];if(f){el.className='viz';f(el);}});
  $$('a[href^="http"]',root).forEach(a=>{a.target='_blank';a.rel='noopener';});
}
const LB=$('#lightbox');let lbReturn=null;
function openLB(btn){const im=btn.querySelector('img');const fig=btn.closest('figure');lbReturn=btn;$('#lbImg').src=im.src;$('#lbImg').alt=im.alt;$('#lbImg').classList.remove('zoomed');$('#lbTitle').textContent=(fig.querySelector('figcaption b')||{}).textContent||'Gambar';$('#lbCap').innerHTML=fig.querySelector('figcaption').innerHTML+(fig.querySelector('.look')?'<div style="margin-top:6px">'+fig.querySelector('.look').innerHTML+'</div>':'');LB.showModal();$('#lbClose').focus();}
$('#lbClose').onclick=()=>LB.close();
LB.addEventListener('click',e=>{if(e.target===LB)LB.close();});
LB.addEventListener('close',()=>{if(lbReturn)lbReturn.focus();});
$('#lbImg').onclick=e=>e.target.classList.toggle('zoomed');

/* ---------- bookmarks ---------- */
function viewBM(){
  const ids=Object.keys(ST.bm).filter(id=>SEC[id]).sort((a,b)=>ST.bm[b]-ST.bm[a]);
  VIEW.innerHTML=`${backBar()}<p class="kicker">${'Materi untuk diulang'}</p><h1>${'Bookmark'}</h1>`+(ids.length?ids.map(id=>`<a class="sres" href="#/s/${id}"><div class="where">${mlab(SEC[id].mod)} · ${esc(SEC[id].mod.title)}</div><b>${esc(SEC[id].title)}</b></a>`).join('')+`<div class="btnrow"><button class="btn ghost" id="bmShow">${'Tampilkan semua bagian bookmark di satu halaman'}</button></div><div id="bmAll"></div>`:`<div class="card">${'Belum ada bookmark. Tekan ☆ di pojok kanan setiap bagian materi untuk menyimpannya di sini.'}</div>`);
  const b=$('#bmShow');if(b)b.onclick=()=>{$('#bmAll').innerHTML=ids.map(id=>secHTML(SEC[id])).join('');hydrate($('#bmAll'));b.remove();};
}

/* ---------- flashcards ---------- */
let FC={list:[],i:0};
function viewFlash(params){
  const pf=params.get('p');const mf=params.get('m')||(pf&&PARTNAME[pf]?'p'+pf:'all');
  VIEW.innerHTML=`${backBar()}<h1>Flashcard${''}</h1><p class="muted">${'Ketuk kartu atau tekan Spasi untuk membalik. Tandai <b>Sudah paham</b> atau <b>Perlu diulang</b>; kartu yang perlu diulang dapat ditampilkan kembali dengan filter.'}</p>
  <div class="card"><div class="fcfilters"><label>${'Modul'}<select id="fcMod"><option value="all">${'Semua bab'}</option>${PARTS.map(p=>`<option value="p${p}" ${mf==='p'+p?'selected':''}>${'Semua: '}${esc(PARTNAME[p])}</option>`).join('')}${MODS.map(m=>`<option value="${m.id}" ${m.id===mf?'selected':''}>${mlab(m)}: ${esc(m.title)}</option>`).join('')}</select></label>
  <label>${'Jenis'}<select id="fcType"><option value="all">${'Semua jenis'}</option>${[...new Set(DATA.cards.map(c=>c.t))].map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>
  <label>Status<select id="fcStat"><option value="all">${'Semua kartu'}</option><option value="rep">${'Hanya "Perlu diulang"'}</option><option value="new">${'Belum dinilai'}</option><option value="notok">${'Belum dikuasai'}</option></select></label>
  <label class="chk"><input type="checkbox" id="fcShuf" checked> ${'Acak urutan'}</label></div>
  <div class="fcstat" id="fcCount"></div></div><div id="fcArea"></div>`;
  ['fcMod','fcType','fcStat','fcShuf'].forEach(id=>$('#'+id).onchange=buildFC);
  buildFC();
}
function buildFC(){
  const m=$('#fcMod').value,t=$('#fcType').value,s=$('#fcStat').value;
  let L=DATA.cards.filter(c=>(m==='all'||c.m===m||(m[0]==='p'&&m.length===2&&MOD[c.m].part===m[1]))&&(t==='all'||c.t===t)&&(s==='all'||(s==='rep'&&ST.cards[c.id]==='rep')||(s==='new'&&!ST.cards[c.id])||(s==='notok'&&ST.cards[c.id]!=='ok')));
  if($('#fcShuf').checked)L=shuffle(L.slice());
  FC={list:L,i:0};drawFC();
}
function drawFC(){
  const all=FC.list, ok=all.filter(c=>ST.cards[c.id]==='ok').length, rep=all.filter(c=>ST.cards[c.id]==='rep').length;
  $('#fcCount').innerHTML=`<span>${all.length} ${'kartu dalam filter'}</span><span>✓ ${'Sudah paham'}: ${ok}</span><span>↻ ${'Perlu diulang'}: ${rep}</span>`;
  const A=$('#fcArea');
  if(!all.length){A.innerHTML=`<div class="card">${'Tidak ada kartu untuk filter ini. Ubah filter di atas.'}</div>`;return;}
  if(FC.i>=all.length){A.innerHTML=`<div class="card"><h2>${'Sesi selesai'}</h2><p>${`Anda telah melewati ${all.length} kartu. Sudah paham: ${ok}; perlu diulang: ${rep}.`}</p><div class="btnrow"><button class="btn" id="fcAgain">${'Ulangi set ini'}</button><button class="btn ghost" id="fcRep" ${rep?'':'disabled'}>${'Tampilkan kembali kartu "Perlu diulang"'}</button></div></div>`;
    $('#fcAgain').onclick=()=>{FC.i=0;drawFC();};$('#fcRep').onclick=()=>{$('#fcStat').value='rep';buildFC();};return;}
  const c=all[FC.i], st=ST.cards[c.id];
  A.innerHTML=`<div class="qmeta"><span>${'Kartu'} ${FC.i+1} ${'dari'} ${all.length}</span><span>${mlab(MOD[c.m])} · ${esc(c.t)}${st?(st==='ok'?' · ✓ '+'sudah paham':' · ↻ '+'perlu diulang'):''}</span></div>
  <div class="fcwrap"><button class="fc" id="fcCard" aria-label="${'Kartu: tekan untuk membalik'}"><div class="fcface"><span class="fctag">${'Pertanyaan'}</span><div>${c.f}</div><span class="fchint">${'Ketuk untuk melihat jawaban'}</span></div><div class="fcface fcback" aria-hidden="true"><span class="fctag">${'Jawaban'}</span><div>${c.b}</div></div></button></div>
  <div class="btnrow"><button class="btn ghost" id="fcPrev" ${FC.i?'':'disabled'}>← ${'Sebelumnya'}</button><button class="btn rep" id="fcBad">↻ ${'Perlu diulang'}</button><button class="btn ok" id="fcOk">✓ ${'Sudah paham'}</button><button class="btn ghost" id="fcSkip">${'Lewati'} →</button></div>`;
  const card=$('#fcCard');card.onclick=()=>{card.classList.toggle('flipped');const f=card.classList.contains('flipped');card.children[0].setAttribute('aria-hidden',f);card.children[1].setAttribute('aria-hidden',!f);};
  const mark=v=>{ST.cards[c.id]=v;save('cards',ST.cards);FC.i++;drawFC();};
  $('#fcOk').onclick=()=>mark('ok');$('#fcBad').onclick=()=>mark('rep');$('#fcSkip').onclick=()=>{FC.i++;drawFC();};$('#fcPrev').onclick=()=>{FC.i=Math.max(0,FC.i-1);drawFC();};
  card.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(!location.hash.startsWith('#/flash')||document.querySelector('dialog[open]'))return;if(/input|select|textarea/i.test(document.activeElement.tagName))return;const c=$('#fcCard');if(!c)return;
  if(e.key===' '){e.preventDefault();c.click();}else if(e.key==='ArrowRight'){$('#fcSkip').click();}else if(e.key==='ArrowLeft'&&!$('#fcPrev').disabled){$('#fcPrev').click();}});
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---------- quiz ---------- */
let QZ=null;
const qTitle=m=>'Kuis '+mlab(m)+': '+m.title;
function viewQuiz(params){
  const pm=params.get('m'),pp=params.get('p');
  if(pp&&PARTNAME[pp]){startQuiz(shuffle(DATA.quiz.filter(q=>MOD[q.m].part===pp)),'Kuis '+PARTNAME[pp]);return;}
  if(pm&&MOD[pm]){startQuiz(DATA.quiz.filter(q=>q.m===pm),qTitle(MOD[pm]));return;}
  const wrong=DATA.quiz.filter(q=>ST.qres[q.id]===false);
  const answered=Object.keys(ST.qres).length, right=Object.values(ST.qres).filter(Boolean).length;
  const qm=MODS.filter(m=>DATA.quiz.some(q=>q.m===m.id)), cnt=m=>DATA.quiz.filter(q=>q.m===m.id).length;
  VIEW.innerHTML=`${backBar()}<p class="kicker">${'Latihan soal dengan pembahasan'}</p><h1>${'Kuis'}</h1><p class="muted">${'Soal satu jawaban terbaik dari semua bab. Jawaban dan alasannya tampil setelah Anda memilih.'}</p>
  <div class="card"><h3 style="margin-top:0">${'Mulai kuis'}</h3><div class="qsetup"><div class="vfield"><label for="qMod">${'Cakupan'}</label><select id="qMod"><option value="mix">${'Campuran semua bab dan topik'}</option>${PARTS.map(p=>`<option value="p${p}">Semua soal ${esc(PARTNAME[p])}</option>`).join('')}${qm.map(m=>`<option value="${m.id}">${mlab(m)}: ${esc(m.title)} (${cnt(m)})</option>`).join('')}</select></div>
  <div class="vfield"><label for="qN">${'Jumlah soal'}</label><select id="qN"><option value="10">10 ${'soal'}</option><option value="20">20 ${'soal'}</option><option value="0">${'Semua soal dalam cakupan'}</option></select></div>
  <div><button class="btn" id="qGo">${'Mulai'}</button></div></div></div>
  <div class="card"><h3 style="margin-top:0">${'Riwayat'}</h3><p>${answered?`${right} benar dari ${answered} soal yang pernah dijawab (${Math.round(100*right/answered)}%). Soal yang terakhir dijawab salah: <b>${wrong.length}</b>.`:'Belum ada soal yang dijawab.'}</p>
  <div class="btnrow"><button class="btn ghost" id="qWrong" ${wrong.length?'':'disabled'}>${'Ulangi soal yang salah'} (${wrong.length})</button><button class="btn ghost" id="qReset" ${answered?'':'disabled'}>${'Reset riwayat kuis'}</button></div></div>
  <div class="card"><h3 style="margin-top:0">${'Kuis per bab'}</h3><div class="chips">${qm.map(m=>`<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit" href="#/quiz?m=${m.id}">${mlab(m)} (${cnt(m)})</a>`).join('')}</div></div>`;
  $('#qGo').onclick=()=>{const v=$('#qMod').value, n=+$('#qN').value;let L=v==='mix'?DATA.quiz.slice():v[0]==='p'&&v.length===2?DATA.quiz.filter(q=>MOD[q.m].part===v[1]):DATA.quiz.filter(q=>q.m===v);L=shuffle(L);if(n)L=L.slice(0,n);startQuiz(L,v==='mix'?'Kuis campuran':v[0]==='p'&&v.length===2?'Kuis '+PARTNAME[v[1]]:qTitle(MOD[v]));};
  $('#qWrong').onclick=()=>startQuiz(shuffle(wrong.slice()),'Ulangi soal yang salah');
  $('#qReset').onclick=async()=>{if(await confirmDlg('Hapus seluruh riwayat jawaban kuis?')){ST.qres={};save('qres',{});viewQuiz(new URLSearchParams());toast('Riwayat kuis direset');}};
}
function startQuiz(list,title){QZ={list,title,i:0,score:0,ans:[]};drawQ();}
function drawQ(){
  const {list,i}=QZ; if(i>=list.length)return drawQEnd();
  const q=list[i]; const order=shuffle(q.opts.map((_,k)=>k));
  VIEW.innerHTML=`<p class="kicker">${esc(QZ.title)}</p><div class="qmeta"><span>${'Soal'} ${i+1} ${'dari'} ${list.length}</span><span>${'Skor sementara'}: ${QZ.score}</span></div><div class="qbar" aria-hidden="true"><span style="width:${100*i/list.length}%"></span></div>
  <div class="card"><div class="qstem" id="qStem">${q.stem}</div><div class="opts" role="group" aria-labelledby="qStem">${order.map((k,j)=>`<button class="opt" data-k="${k}"><span class="ol">${'ABCDE'[j]}</span><span>${q.opts[k]}</span></button>`).join('')}</div><div id="qFb"></div></div>
  <div class="btnrow"><button class="btn ghost" id="qQuit">${'Akhiri kuis'}</button></div>`;
  $$('.opt').forEach(b=>b.onclick=()=>answerQ(q,+b.dataset.k,order));
  $('#qQuit').onclick=()=>{QZ.list=QZ.list.slice(0,QZ.i);drawQEnd();};
  $('.opt').focus({preventScroll:true});window.scrollTo(0,0);
}
function answerQ(q,k,order){
  const ok=k===q.ans; if(ok)QZ.score++; QZ.ans.push({q,k,ok}); ST.qres[q.id]=ok; save('qres',ST.qres);
  $$('.opt').forEach(b=>{b.disabled=true;const kk=+b.dataset.k;if(kk===q.ans){b.classList.add('correct');b.insertAdjacentHTML('beforeend',`<span class="verdict">✓ ${'Jawaban benar'}</span>`);}else if(kk===k){b.classList.add('wrong');b.insertAdjacentHTML('beforeend',`<span class="verdict">✗ ${'Pilihan Anda'}</span>`);}});
  const L='ABCDE';
  const wrongs=order.filter(x=>x!==q.ans).map(x=>`<li><b>${L[order.indexOf(x)]}.</b> ${q.opts[x]}: ${q.wrong[x]||'Kurang tepat dibanding jawaban terbaik.'}</li>`).join('');
  $('#qFb').innerHTML=`<div class="fb" role="status"><div class="res ${ok?'ok':'bad'}">${ok?'✓ '+'Benar':'✗ '+'Kurang tepat'}: ${'jawaban terbaik'}: ${L[order.indexOf(q.ans)]}</div>
  <h4>${'Alasan jawaban benar'}</h4><p>${q.why}</p><h4>${'Mengapa pilihan lain kurang tepat'}</h4><ul>${wrongs}</ul>
  <p><b>${'Konsep yang diuji'}:</b> ${q.concept}<br><b>${'Materi terkait'}:</b> <a href="#/s/${q.link}">${esc(SEC[q.link]?SEC[q.link].title:q.link)}</a></p></div>
  <div class="btnrow"><button class="btn" id="qNext">${QZ.i+1<QZ.list.length?'Soal berikutnya →':'Lihat skor'}</button></div>`;
  $('#qNext').onclick=()=>{QZ.i++;drawQ();};$('#qNext').focus();
}
function drawQEnd(){
  const n=QZ.ans.length, w=QZ.ans.filter(a=>!a.ok);
  if(n){const p=Math.round(100*QZ.score/n);if(p>load('best',-1))save('best',p);}
  VIEW.innerHTML=`<p class="kicker">${esc(QZ.title)}</p><h1>${'Hasil kuis'}</h1><div class="card"><div class="score">${QZ.score} / ${n}</div><p>${n?Math.round(100*QZ.score/n):0}% ${'benar'}.</p>
  ${w.length?`<h3>${'Soal yang perlu diulang'}</h3><ul>${w.map(a=>`<li>${esc(stripHTML(a.q.stem).slice(0,140))}…: <a href="#/s/${a.q.link}">${'baca materi'}</a></li>`).join('')}</ul>`:`<p>${'Semua jawaban benar.'}</p>`}
  <div class="btnrow">${w.length?`<button class="btn" id="qRetry">${'Ulangi soal yang salah'}</button>`:''}<a class="btn ghost" href="#/quiz">${'Kuis baru'}</a></div></div>`;
  const r=$('#qRetry');if(r)r.onclick=()=>startQuiz(shuffle(w.map(a=>a.q)),'Ulangi soal yang salah');
}

/* ---------- cases ---------- */
function viewCases(params){
  const id=params.get('c');
  if(id){const c=DATA.cases.find(x=>x.id===id);if(c){runCase(c);return;}}
  VIEW.innerHTML=`${backBar()}<h1>${'Kasus bertahap'}</h1><p class="muted">${'Setiap kasus dibuka langkah demi langkah: data klinis, interpretasi, lalu keputusan. Pembahasan tampil setelah Anda menjawab.'}</p>`+
   DATA.cases.map(c=>`<div class="card"><h2 style="margin-top:8px">${c.title}</h2><p class="muted">${c.focus}</p><p>${c.intro}</p><a class="btn" href="#/case?c=${c.id}">${'Mulai kasus'}</a></div>`).join('');
}
const caseWrong=(st,order)=>{const L='ABCDE';const w=order.filter(x=>x!==st.ans);return w.length?`<h4>${'Mengapa pilihan lain kurang sesuai'}</h4><ul>${w.map(x=>`<li><b>${L[order.indexOf(x)]}.</b> ${st.opts[x]}: ${(st.wrong&&st.wrong[x])||'Kurang tepat dibanding jawaban terbaik.'}</li>`).join('')}</ul>`:'';};
function runCase(c){
  const S={i:0,score:0};
  VIEW.innerHTML=`<p class="kicker"><a href="#/">⌂ Home</a> · <a href="#/case">← ${'Semua kasus'}</a></p><h1>${c.title}</h1><div class="card" style="margin-top:12px"><p>${c.intro}</p></div><div id="steps"></div>`;
  const host=$('#steps');
  function step(){
    if(S.i>=c.steps.length){host.insertAdjacentHTML('beforeend',`<div class="card"><h2>${'Kasus selesai'}</h2><p>${`${S.score} dari ${c.steps.length} keputusan tepat.`}</p><div class="btnrow"><a class="btn" href="#/case">${'Kasus lain'}</a><button class="btn ghost" id="cAgain">${'Ulangi kasus ini'}</button></div></div>`);$('#cAgain').onclick=()=>runCase(c);return;}
    const st=c.steps[S.i];const order=shuffle(st.opts.map((_,k)=>k));const L='ABCDE';
    const d=document.createElement('div');d.className='step cur card';
    d.innerHTML=`<h3>${st.title}</h3>${st.info||''}<div class="qstem">${st.stem}</div><div class="opts">${order.map((k,j)=>`<button class="opt" data-k="${k}"><span class="ol">${L[j]}</span><span>${st.opts[k]}</span></button>`).join('')}</div><div class="cfb"></div>`;
    host.appendChild(d);
    $$('.opt',d).forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===st.ans;if(ok)S.score++;
      $$('.opt',d).forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===st.ans){x.classList.add('correct');x.insertAdjacentHTML('beforeend',`<span class="verdict">✓ ${'Jawaban terbaik'}</span>`);}else if(kk===k){x.classList.add('wrong');x.insertAdjacentHTML('beforeend',`<span class="verdict">✗ ${'Pilihan Anda'}</span>`);}});
      $('.cfb',d).innerHTML=`<div class="fb" role="status"><div class="res ${ok?'ok':'bad'}">${ok?'✓ '+'Tepat':'✗ '+'Kurang tepat'}</div><h4>${'Pembahasan'}</h4><p>${st.why}</p>${caseWrong(st,order)}</div><div class="btnrow"><button class="btn cnext">${S.i+1<c.steps.length?'Langkah berikutnya →':'Selesai'}</button></div>`;
      const nb=$('.cnext',d);nb.onclick=()=>{nb.parentNode.remove();d.classList.remove('cur');S.i++;step();};nb.focus();});
    d.scrollIntoView({block:'start',behavior:'smooth'});
  }
  step();
}

/* ---------- refs / print / viz page ---------- */
function viewPrint(){
  VIEW.innerHTML=`${backBar()}<div class="noprint card"><h1 style="margin-top:0">${'Cetak ringkasan'}</h1><p>${'Halaman ini menampilkan teks inti dan tabel seluruh bab dalam Mode Review. Gunakan tombol di bawah atau menu Cetak browser; pilih "Simpan sebagai PDF" bila ingin berkas.'}</p><div class="btnrow"><button class="btn" onclick="window.print()">⎙ ${'Cetak / simpan PDF'}</button></div></div>
  <div class="printall">${MODS.map(m=>`<h1>${mlab(m)}: ${esc(m.title)}</h1>${m.sections.map(s=>`<section class="sec"><h2>${esc(s.title)}</h2>${s.html}</section>`).join('')}`).join('')}</div>`;
  document.body.classList.add('mode-review');$('#modeReview').setAttribute('aria-pressed','true');$('#modeFull').setAttribute('aria-pressed','false');
  $$('.vizmount,.fig',VIEW).forEach(e=>e.remove());
  hydrate(VIEW);toast('Mode Review diaktifkan untuk tampilan cetak');
}
/* ---------- VIZ helpers ---------- */
const VIZ={};
function vChooser(el,title,sub,items,render){
  el.innerHTML=`<h4>${title}</h4><div class="vsub">${sub}</div><div class="chips" role="group" aria-label="${esc(title)}">${items.map((it,i)=>`<button type="button" class="chip" aria-pressed="${i===0}" data-i="${i}">${esc(it[0])}</button>`).join('')}</div><div class="vout" aria-live="polite"></div>`;
  const out=$('.vout',el);const pick=i=>{$$('.chip',el).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)));out.innerHTML=render(items[i][1],i);};
  $$('.chip',el).forEach(b=>b.onclick=()=>pick(+b.dataset.i));pick(0);
}
function vStepper(el,title,sub,steps){
  el.innerHTML=`<div class="cascade"><h4>${title}</h4><div class="vsub">${sub}</div><div class="dots" role="group" aria-label="${esc(title)}">${steps.map((s,i)=>`<button type="button" class="dot" data-i="${i}" aria-label="${esc(s[0])}">${i+1}</button>`).join('')}</div><div class="stepbox" aria-live="polite"></div><div class="btnrow"><button type="button" class="btn ghost vprev">${'← Sebelumnya'}</button><button type="button" class="btn vnext">${'Berikutnya →'}</button></div></div>`;
  let i=0;const box=$('.stepbox',el);
  const go=k=>{i=Math.max(0,Math.min(steps.length-1,k));box.innerHTML=`<b>${steps[i][0]}</b><div style="margin-top:6px">${steps[i][1]}</div>`;$$('.dot',el).forEach(d=>{d.removeAttribute('aria-current');if(+d.dataset.i===i)d.setAttribute('aria-current','step');});$('.vprev',el).disabled=i===0;$('.vnext',el).disabled=i===steps.length-1;};
  $$('.dot',el).forEach(d=>d.onclick=()=>go(+d.dataset.i));$('.vprev',el).onclick=()=>go(i-1);$('.vnext',el).onclick=()=>go(i+1);go(0);
}
const kv=rows=>`<dl class="kv">${rows.filter(r=>r[1]).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const bar=(label,val,max,txt)=>`<div class="vbar"><span class="vbl">${label}</span><span class="vbt"><span class="vbf" style="width:${Math.max(2,Math.min(100,100*val/max))}%"></span></span><span class="vbv">${txt??val}</span></div>`;
const matLink=(id,label)=>`<p class="muted" style="margin-top:8px">${'Materi'}: <a href="#/s/${id}">${esc(label||(SEC[id]?SEC[id].title:id))}</a></p>`;

/* Pohon keputusan */
const dtInl=t=>esc(String(t).replace(/\{\{ext\}\}/g,'')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
function vTree(el,data,n){
  let path=[];
  const nodeAt=()=>{let nd=data.tree;for(const k of path){if(!nd.b||!nd.b[k]){path=[];return data.tree;}nd=nd.b[k].n;}return nd;};
  const draw=()=>{
    const nd=nodeAt();let crumbs='';let cur=data.tree;
    for(const k of path){crumbs+=`<li>${dtInl(cur.q)} → <b>${esc(cur.b[k].e)}</b></li>`;cur=cur.b[k].n;}
    el.innerHTML=`<h4>${'Pohon keputusan interaktif'} (hlm. ${n})</h4><div class="vsub">${dtInl(data.title)}: ${'jawab pertanyaan, ikuti cabang, lalu baca kesimpulan. Alat bantu belajar, bukan pengganti penilaian klinis.'}</div>
    ${crumbs?`<ol class="dt-path">${crumbs}</ol>`:''}
    ${nd.leaf?`<div class="dt-result"><span class="kicker">${'Kesimpulan'}</span><div class="big">${dtInl(nd.leaf)}</div></div>`:`<div class="dt-ask"><div class="dt-qbig">${dtInl(nd.q)}</div><div class="btnrow">${nd.b.map((b,i)=>`<button type="button" class="btn ${/^(ya|yes)/i.test(b.e)?'':'ghost'}" data-k="${i}">${esc(b.e)}</button>`).join('')}</div></div>`}
    <div class="btnrow">${path.length?`<button type="button" class="btn ghost dt-back">${'← Kembali satu langkah'}</button><button type="button" class="btn ghost dt-reset">${'Ulangi dari awal'}</button>`:''}</div>`;
    $$('[data-k]',el).forEach(b=>b.onclick=()=>{const cur=nodeAt();if(!b.isConnected||!cur.b||!cur.b[+b.dataset.k])return;path.push(+b.dataset.k);draw();});
    const bk=$('.dt-back',el);if(bk)bk.onclick=()=>{path.pop();draw();};
    const rs=$('.dt-reset',el);if(rs)rs.onclick=()=>{path=[];draw();};
  };
  draw();
}



/* ---------- kalkulator ---------- */
const vNum=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isNaN(x)?null:x;};
const vFmt=(x,d=1)=>{const p=Math.pow(10,d);const s=String(Math.round(x*p)/p);return LANG==='en'?s:s.replace('.',',');};
const vInt=x=>String(Math.round(x));
function vOut(el,html){$('.vout',el).innerHTML=html;}
const RES=(head,cls,txt)=>`<div class="calcres ${cls||''}"><b>${head}</b></div>${txt?`<p>${txt}</p>`:''}`;
const fNum=(k,l,ph,v)=>`<label>${l}<input data-k="${k}" inputmode="decimal" placeholder="${ph||''}" value="${v??''}"></label>`;
const fSel=(k,l,o)=>`<label>${l}<select data-k="${k}">${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>`;
const YN=()=>[['0','Tidak'],['1','Ya']];
const steps=a=>`<ol class="vcalc">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const note=t=>`<p class="muted">${t}</p>`;
const REFX={};
function vForm(el,title,sub,fields,calc,extra){
  el.innerHTML=`<h4>${title}</h4><div class="vsub">${sub}</div>${extra||''}<div class="cgrid">${fields}</div><div class="vout" aria-live="polite"></div>`;
  const g=k=>{const x=$(`[data-k="${k}"]`,el);return x?x.value:'';};
  const n=k=>vNum(g(k));
  const run=()=>{let h;try{h=calc(g,n,el);}catch(e){h=RES('Periksa kembali isian','warn');}vOut(el,h||RES('Lengkapi isian untuk melihat hasil',''));};
  $$('input,select',el).forEach(x=>{x.addEventListener('input',run);x.addEventListener('change',run);});run();
}
function scaleViz(id){return el=>{
  const S=SC[id];
  el.innerHTML=`<h4>${S.t}</h4><div class="vsub">${S.sub}</div>${S.pre||''}<div class="qitems">${S.items.map((it,k)=>`<label class="qi"><span class="qn">${k+1}</span><span class="ql">${it.l}${it.h?`<small>${it.h}</small>`:''}</span><select data-i="${k}">${it.o.map((o,j)=>`<option value="${j}">${o[0]}${S.hidePts?'':` (${o[1]})`}</option>`).join('')}</select></label>`).join('')}</div><div class="vout" aria-live="polite"></div>`;
  const upd=()=>{const v=$$('select[data-i]',el).map(x=>S.items[+x.dataset.i].o[+x.value][1]);const ex=S.extra?S.extra(el):null;
    const tot=v.reduce((a,b)=>a+(typeof b==='number'?b:0),0);vOut(el,S.out(tot,v,ex,el));};
  $$('select,input',el).forEach(x=>{x.addEventListener('change',upd);x.addEventListener('input',upd);});upd();};}
const SC={};

/*KALKULATOR*/
function addRefs(id){const r=REFX[id];if(r&&r.length)$('.vlink',VIEW).insertAdjacentHTML('beforebegin',`<details class="refs"><summary>Referensi</summary><ol>${r.map(x=>`<li>${x}</li>`).join('')}</ol></details>`);}
const VIZLIST=VIZGRP.flatMap(g=>g[1]);
function viewViz(c){
  const it=VIZLIST.find(v=>v[0]===c);
  if(it){VIEW.innerHTML=`${backBar()}<p class="vback"><a href="#/viz">← ${'Semua kalkulator'}</a></p>${PROC[it[0]]?`<details class="vproc" open><summary>${'Tahapan pemeriksaan'}</summary><ol>${PROC[it[0]].map(x=>`<li>${x}</li>`).join('')}</ol></details>`:''}<div class="vizmount" data-viz="${it[0]}"></div><p class="vlink">${'Materi'}: <a href="#/s/${it[2]}">${esc(SEC[it[2]]?SEC[it[2]].title:it[2])}</a></p>`;hydrate(VIEW);addRefs(it[0]);window.scrollTo(0,0);return;}
  VIEW.innerHTML=`${backBar()}<h1>${'Kalkulator'}</h1><p class="muted">${`${VIZLIST.length} alat: kalkulator klinis dengan tahapan, langkah hitung, dan interpretasi.`}</p>`+
  VIZGRP.map(g=>`<h2 class="vgh">${g[0]}</h2><div class="vgrid">${g[1].map(v=>`<a class="vcard" href="#/viz?c=${v[0]}"><b>${esc(v[1])}</b><span>${esc(v[3]||'')}</span></a>`).join('')}</div>`).join('');
}

const ANKEY='annotations.v1';
let annotations=load(ANKEY,[]), past=[], future=[], pending=null, selectedAnnotation=null;
const colors={yellow:'Kuning',green:'Hijau',blue:'Biru',pink:'Merah muda',underline:'Garis bawah'};
const annButtons=()=>Object.entries(colors).map(([k,v])=>`<button type="button" class="an-color an-${k}" data-color="${k}">${v}</button>`).join('');
document.body.insertAdjacentHTML('beforeend',`<div id="anToolbar" class="card" hidden aria-label="${'Anotasi teks'}">${annButtons()}<button class="btn ghost" id="anNewNote">${'Catatan…'}</button></div>
<dialog id="anDialog" aria-labelledby="anTitle"><form id="anEdit"><h2 id="anTitle">${'Catatan pada teks'}</h2><p id="anQuote"></p><label for="anColor">${'Penanda'}</label><select id="anColor">${Object.entries(colors).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><label for="anNote">${'Catatan pribadi'}</label><textarea id="anNote" maxlength="4000" rows="5"></textarea><div class="btnrow"><button class="btn">${'Simpan'}</button><button type="button" class="btn ghost" id="anCancel">${'Batal'}</button><button type="button" class="btn danger" id="anDelete">${'Hapus'}</button></div></form></dialog>`);
const anBar=$('#anToolbar'), anDialog=$('#anDialog');
function anNodes(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('button,a,input,textarea,select,.vizmount,.sechead,script,style,svg')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];let offset=0;
  while(w.nextNode()){const node=w.currentNode;nodes.push({node,start:offset,end:offset+node.length});offset+=node.length;}
  return nodes;
}
function anRefresh(){
  $$('.an-mark',VIEW).forEach(x=>x.replaceWith(...x.childNodes));
  $$('.sec[id]',VIEW).forEach(root=>{
    root.normalize();
    const nodes=anNodes(root), content=nodes.map(x=>x.node.data).join('');
    const items=annotations.filter(a=>a.lang===LANG&&a.section===root.id&&content.slice(a.start,a.end)===a.quote);
    for(const {node,start,end} of nodes){
      const hits=items.filter(a=>a.start<end&&a.end>start).sort((a,b)=>a.start-b.start);
      if(!hits.length)continue;
      const frag=document.createDocumentFragment();let cursor=start;
      for(const a of hits){
        const from=Math.max(start,a.start), to=Math.min(end,a.end);
        if(from<cursor)continue;
        frag.append(node.data.slice(cursor-start,from-start));
        const span=document.createElement('span');
        span.className='an-mark an-'+a.color;span.dataset.ann=a.id;
        if(start<=a.start){span.tabIndex=0;span.setAttribute('role','button');span.setAttribute('aria-label','Edit anotasi: '+a.quote.slice(0,70));}
        span.title=a.note||'Edit anotasi';
        span.textContent=node.data.slice(from-start,to-start);frag.append(span);cursor=to;
      }
      frag.append(node.data.slice(cursor-start));node.replaceWith(frag);
    }
  });
  if($('#anUndo'))$('#anUndo').disabled=!past.length;
  if($('#anRedo'))$('#anRedo').disabled=!future.length;
}
function anPersist(){
  save(ANKEY,annotations);if(!storeOK)$('#storeWarn').hidden=false;
  if(location.hash==='#/annotations')viewAnnotations();else anRefresh();
}
function anCommit(next){past.push(annotations);if(past.length>50)past.shift();future=[];annotations=next;anPersist();}
function anHistory(back){const from=back?past:future,to=back?future:past;if(!from.length)return;to.push(annotations);annotations=from.pop();anPersist();}
function anControls(){return `<details class="card an-controls noprint"><summary><b>${'Stabilo dan catatan pribadi'}</b></summary><p>${'Pilih teks di satu bagian dengan mouse atau sentuhan (boleh beberapa baris, tebal atau miring), lalu pilih stabilo kuning/hijau/biru/merah muda, garis bawah, atau Catatan. Klik teks beranotasi untuk mengubah warna, mengedit catatan, atau menghapus.'}</p><div class="btnrow"><button class="btn ghost" id="anUndo">Undo</button><button class="btn ghost" id="anRedo">Redo</button><button class="btn ghost" id="anClear">${'Hapus anotasi bab…'}</button><a class="btn ghost" href="#/annotations">${'Catatan &amp; Anotasi Saya'}</a></div></details>`;}
function anBindChapter(mod){
  $('#anUndo').onclick=()=>anHistory(true);
  $('#anRedo').onclick=()=>anHistory(false);
  $('#anClear').onclick=async()=>{
    const target=annotations.filter(a=>a.lang===LANG&&SEC[a.section]?.mod===mod);
    if(!target.length)return toast('Bab ini belum memiliki anotasi.');
    if(await confirmDlg(`Hapus ${target.length} anotasi pada bab aktif dalam bahasa ini?`))anCommit(annotations.filter(a=>!target.includes(a)));
  };
  anRefresh();
}
function readSelection(){
  const sel=getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed||anDialog.open)return;
  const r=sel.getRangeAt(0), root=r.startContainer.parentElement?.closest('.sec[id]'), end=r.endContainer.parentElement?.closest('.sec[id]');
  if(!root||root!==end||!SEC[root.id])return;
  const nodes=anNodes(root).filter(x=>r.intersectsNode(x.node));
  if(!nodes.length)return;
  const first=nodes[0],last=nodes.at(-1);
  const start=first.start+(first.node===r.startContainer?r.startOffset:0);
  const finish=last.start+(last.node===r.endContainer?r.endOffset:last.node.length);
  const quote=anNodes(root).map(x=>x.node.data).join('').slice(start,finish);
  if(!quote.trim()||quote.length>8000)return;
  return {lang:LANG,section:root.id,start,end:finish,quote};
}
let anTimer;
document.addEventListener('selectionchange',()=>{
  clearTimeout(anTimer);anTimer=setTimeout(()=>{
    if(anDialog.open)return;
    pending=readSelection()||null;
    anBar.hidden=!pending;
  },110);
});
function anHide(){clearTimeout(anTimer);pending=null;anBar.hidden=true;}
function anAdd(target,color,note=''){
  if(!target)return;
  if(annotations.some(a=>a.lang===target.lang&&a.section===target.section&&a.start<target.end&&a.end>target.start)){
    toast('Pilihan bertumpuk dengan anotasi yang ada. Klik penanda untuk mengeditnya.');return;
  }
  anCommit([...annotations,{...target,id:globalThis.crypto?.randomUUID?.()||'a-'+Date.now()+'-'+Math.random().toString(36).slice(2),color,note}]);
}
anBar.addEventListener('mousedown',e=>e.preventDefault());
anBar.addEventListener('click',e=>{
  const target=pending;if(!target)return;
  if(e.target.dataset.color){getSelection()?.removeAllRanges();anHide();anAdd(target,e.target.dataset.color);}
  if(e.target.id==='anNewNote'){getSelection()?.removeAllRanges();anHide();anOpen({...target,color:'yellow',note:''});}
});
function anOpen(a){
  selectedAnnotation=a;$('#anQuote').textContent='“'+a.quote+'”';$('#anColor').value=a.color;$('#anNote').value=a.note;
  $('#anDelete').hidden=!a.id;if(!anDialog.open)anDialog.showModal();
}
$('#anEdit').onsubmit=e=>{
  e.preventDefault();const a=selectedAnnotation,color=$('#anColor').value,note=$('#anNote').value.trim();
  anDialog.close();
  if(a.id)anCommit(annotations.map(x=>x.id===a.id?{...x,color,note}:x));else anAdd(a,color,note);
};
$('#anCancel').onclick=()=>anDialog.close();
$('#anDelete').onclick=()=>{const id=selectedAnnotation.id;anDialog.close();anCommit(annotations.filter(a=>a.id!==id));};
function anActivate(e){
  const target=e.target.closest('[data-ann]');if(!target||(!getSelection()?.isCollapsed&&e.type==='click'))return;
  const a=annotations.find(x=>x.id===target.dataset.ann);if(a)anOpen(a);
}
VIEW.addEventListener('click',anActivate);
VIEW.addEventListener('keydown',e=>{if(e.target.matches('.an-mark')&&['Enter',' '].includes(e.key)){e.preventDefault();anActivate(e);}});
function anExport(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'respirasi-kfr-annotations',version:1,annotations},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Anotasi_Respirasi_KFR.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function anValid(a){
  return a&&typeof a.id==='string'&&/^[\w-]{1,100}$/.test(a.id)&&a.lang==='id'&&DATA_ALL[a.lang].mods.some(m=>m.sections.some(s=>s.id===a.section))&&
    Number.isSafeInteger(a.start)&&Number.isSafeInteger(a.end)&&a.start>=0&&typeof a.quote==='string'&&a.quote.trim()&&a.end-a.start===a.quote.length&&a.quote.length<=8000&&
    typeof a.note==='string'&&a.note.length<=4000&&Object.hasOwn(colors,a.color);
}
async function anImport(file){
  if(!file)return;
  try{
    if(file.size>5e6)throw Error();
    const d=JSON.parse(await file.text());
    if(d.format!=='respirasi-kfr-annotations'||d.version!==1||!Array.isArray(d.annotations)||!d.annotations.every(anValid))throw Error();
    const next=[...annotations];let skipped=0;
    for(const a of d.annotations){
      if(next.some(x=>x.id===a.id||x.lang===a.lang&&x.section===a.section&&x.start<a.end&&x.end>a.start)){skipped++;continue;}
      next.push(a);
    }
    const count=next.length-annotations.length;if(count)anCommit(next);
    toast(`${count} diimpor · ${skipped} duplikat atau bertumpuk dilewati.`);
  }catch{toast('Berkas anotasi tidak valid atau terlalu besar.');}
}
function viewAnnotations(){
  VIEW.innerHTML=`${backBar()}<h1>${'Catatan &amp; Anotasi Saya'}</h1><p>${'Catatan tersimpan pada browser ini bila penyimpanan lokal tersedia (kunci khusus aplikasi ini). Ekspor JSON untuk cadangan atau pindah perangkat.'}</p>
  <div class="btnrow"><button class="btn" id="anExport">${'Ekspor JSON'}</button><button class="btn ghost" id="anImport">${'Impor JSON'}</button><input id="anFile" type="file" accept=".json,application/json" hidden><button class="btn ghost" id="anUndo">Undo</button><button class="btn ghost" id="anRedo">Redo</button></div>
  ${annotations.map(a=>{
    const mod=DATA_ALL[a.lang].mods.find(m=>m.sections.some(s=>s.id===a.section));
    const sec=mod?.sections.find(s=>s.id===a.section);
    return `<article class="card"><p class="kicker">${mod?esc(mlab(mod))+' · ':''}${esc(mod?.title||'')} · ${esc(sec?.title||a.section)}</p><blockquote class="an-${a.color}">${esc(a.quote)}</blockquote>${a.note?`<p class="an-note">${esc(a.note)}</p>`:''}
    <div class="btnrow">${a.lang===LANG?`<a class="btn ghost" href="#/s/${a.section}?ann=${a.id}">${'Menuju teks'}</a>`:`<span class="muted">${'Ganti bahasa modul untuk membuka lokasi teks.'}</span>`}<button class="btn ghost" data-ann="${a.id}">${'Edit / hapus'}</button></div></article>`;
  }).join('')||`<div class="card">${'Belum ada anotasi.'}</div>`}`;
  $('#anExport').onclick=anExport;$('#anImport').onclick=()=>$('#anFile').click();
  $('#anFile').onchange=e=>{anImport(e.target.files[0]);e.target.value='';};
  $('#anUndo').onclick=()=>anHistory(true);$('#anRedo').onclick=()=>anHistory(false);
  $('#anUndo').disabled=!past.length;$('#anRedo').disabled=!future.length;
}
function anJump(id){
  if(!id)return;
  requestAnimationFrame(()=>{
    const mark=$$('.an-mark',VIEW).find(x=>x.dataset.ann===id);
    if(!mark)return toast('Lokasi anotasi tidak ditemukan pada teks ini.');
    if(!mark.getClientRects().length)setMode('full');
    const details=mark.closest('details');if(details)details.open=true;
    mark.scrollIntoView({block:'center'});mark.focus({preventScroll:true});
  });
}

/* ---------- router ---------- */
function route(){
  const h=location.hash||'#/';const [path,qs]=h.split('?');$('#main').dataset.view=(path.split('/')[1]||'home');const params=new URLSearchParams(qs||'');
  closeNav();markNav(path);anHide();{const fp=$('#fabPanel');if(fp){fp.hidden=true;$('#fabToc').setAttribute('aria-expanded','false');}}
  if(path!=='#/print')setMode(load('mode','full'));
  let m;
  if(path==='#/'||path==='#')viewHome();
  else if((m=path.match(/^#\/m\/([\w-]+)$/)))viewModule(m[1]);
  else if((m=path.match(/^#\/s\/([\w-]+)$/))){const s=SEC[m[1]];if(s){viewModule(s.mod.id,s.id,params.get('hl'));anJump(params.get('ann'));const qq=params.get('q');if(qq)setTimeout(()=>{const e=document.getElementById(qq);if(e){e.scrollIntoView({block:'start'});e.classList.add('flash');}},80);}else viewHome();}
  else if(path==='#/annotations')viewAnnotations();
  else if(path==='#/flash')viewFlash(params);
  else if(path==='#/quiz')viewQuiz(params);
  else if(path==='#/case')viewCases(params);
  else if(path==='#/viz')viewViz(params.get('c'));
  else if(path==='#/bm')viewBM();
  else if(path==='#/print')viewPrint();
  else if(path==='#/search')viewSearch(params.get('q')||'');
  else viewHome();
  if(!/^#\/s\//.test(path))window.scrollTo(0,0);
  $('#main').focus({preventScroll:true});
  showBackQ();
}
window.addEventListener('hashchange',route);
const TOP=$('.top');const setHH=()=>document.documentElement.style.setProperty('--hh',TOP.offsetHeight+'px');
if(window.ResizeObserver)new ResizeObserver(setHH).observe(TOP);else window.addEventListener('resize',setHH);
renderNav();setHH();setupFab();route();
})();
