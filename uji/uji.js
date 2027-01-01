// Menguji semua rute, kalkulator, dan lebar layar. Jalankan: node uji/uji.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
const F='file://'+path.resolve(__dirname,'../Belajar_Respirasi_Interaktif.html'),SHOT=process.env.SHOT;
(async()=>{
  const b=await chromium.launch();const gagal=[];
  const buka=async(w,h,tema)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600});const p=await c.newPage();p.setDefaultTimeout(1500);
    p.on('pageerror',e=>gagal.push(`JS ${w}: ${e.message}`));p.on('request',r=>{if(/^https?:/.test(r.url()))gagal.push('permintaan luar: '+r.url());});
    await p.goto(F);if(tema==='dark')await p.evaluate(()=>document.documentElement.dataset.theme='dark');return p;};
  const ke=(p,h)=>p.evaluate(x=>{location.hash=x;},h).then(()=>p.waitForTimeout(40));
  const jalan=async([w,h,tema])=>{const p=await buka(w,h,tema);
    await ke(p,'#/viz');const r=await p.evaluate(()=>['#/',...DATA_ALL.id.mods.map(m=>'#/m/'+m.id),'#/quiz','#/flash','#/case',...DATA_ALL.id.cases.map(c=>'#/case?c='+c.id),'#/viz',...[...document.querySelectorAll('.vcard')].map(a=>a.getAttribute('href'))]);
    for(const x of r){await ke(p,x);const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const teks=document.querySelector('#view,main').innerText;
        const kecil=[...document.querySelectorAll('main button,main a.btn,main input,main select')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43&&e.type!=='checkbox').map(e=>e.className+':'+e.textContent.trim().slice(0,20)+':'+Math.round(e.getBoundingClientRect().height));
        return {over:document.documentElement.scrollWidth-W,undef:/undefined|NaN|\[object/.test(teks),pjg:teks.length,kecil:[...new Set(kecil)].slice(0,4)};});
      if(o.over>0)gagal.push(`${w} ${x} meluber ${o.over}px`);if(o.undef)gagal.push(`${w} ${x} undefined/NaN`);if(o.pjg<80)gagal.push(`${w} ${x} kosong`);if(w<600&&o.kecil.length)gagal.push(`${w} ${x} sentuh: ${o.kecil}`);}
    if(SHOT)for(const [n,x] of [['home','#/'],['bab','#/m/g17'],['bga','#/viz?c=bga'],['kuis','#/quiz'],['kasus','#/case'],['flash','#/flash'],['viz','#/viz']]){await ke(p,x);await p.waitForTimeout(350);await p.screenshot({path:`${SHOT}/${w}-${tema}-${n}.png`});}
    await p.context().close();};
  await Promise.all([[375,812,'light'],[390,844,'dark'],[1280,900,'light'],[1280,900,'dark']].map(jalan));
  // angka kalkulator: [id, isian, teks yang harus muncul]
  const K=[['pneumo',{u:70,tb:150},'FVC prediksi 2300 mL; FEV1 prediksi 1518'],['pneumo',{jk:'P',u:70,tb:150},'FVC prediksi 1799'],['spiro',{},'Obstruksi|obstruktif'],['spiro',{r:82,f:60,v:55,t:62},'restriktif'],['spiro',{r:55,t:70},'campuran'],['spiro',{r:80,f:95,v:98,t:100},'normal'],
   ['bd',{},'FEV1 bermakna'],['bd',{a:1800,b:2010},'tidak bermakna'],['dlco',{},'18,8'],['ppo',{},'1,47'],['sixmwt',{jk:'L',u:45,tb:165,bb:65,d:420},'% prediksi Indonesia'],
   ['bga',{},'Asidosis metabolik \\+ asidosis metabolik anion gap normal'],['bga',{ph:7.4,c:40,h:24,na:145,cl:89},'Asidosis metabolik anion gap tinggi \\+ alkalosis metabolik'],['bga',{ph:7.2,c:32,h:10,na:140,cl:105},'asidosis respiratorik'],['bga',{ph:7.36,c:54,h:30,na:'',cl:''},'Asidosis respiratorik'],['bga',{ph:7.52,c:47,h:37,na:138,cl:88},'^Alkalosis metabolik$'],['bga',{ph:7.18,c:20,h:7,na:132,cl:88},'^Asidosis metabolik$'],['bga',{ph:7.4,c:40,h:24,na:140,cl:104,o:90},'Tidak ada gangguan'],['bga',{ph:7.22,c:60,h:24,na:140,cl:104},'^Asidosis respiratorik$'],
   ['osm',{},'hitung 291'],['na',{k:'.5'},'Hiponatremia'],['na',{k:'.6',bb:70,na:160,t:10},'Hipernatremia'],['gold',{},'GOLD 3, kelompok E'],['gold',{s:0,m:2},'kelompok B'],['tst',{},'Positif'],['kdt',{},'3 tablet'],['kdt',{p:'h'},'1000 mg'],['qtcf',{},'345'],['qtcf',{qt:440,rr:640},'511'],['cg',{},'37'],['karvonen',{},'134-152'],['bode',{},'BODE 0'],['stopbang',{},'Skor 0'],['ess',{},'Skor 0'],['billewicz',{},'Skor -54']];
  const p=await buka(1280,900,'light');
  for(const [id,v,re] of K){await ke(p,'#/');await ke(p,'#/viz?c='+id);
    for(const [k,x] of Object.entries(v)){const e=p.locator(`[data-k="${k}"]`);if(await e.evaluate(n=>n.tagName)==='SELECT')await e.selectOption(String(x));else await e.fill(String(x));}
    const t=await p.locator('.viz .calcres').first().innerText().catch(()=>'(tidak ada hasil)');if(!new RegExp(re).test(t))gagal.push(`kalkulator ${id} ${JSON.stringify(v)}: "${t}" tidak sesuai ${re}`);}
  await ke(p,'#/viz?c=na');await p.locator('[data-k=k]').selectOption('.5');const t=await p.locator('.vout').innerText();if(!/292 mL/.test(t))gagal.push('na: '+t);
  // alur: kasus sampai selesai, kuis, flashcard
  const jml=await p.evaluate(()=>DATA_ALL.id.cases.map(c=>[c.id,c.steps.length]));
  for(const [id,n] of jml){await ke(p,'#/case?c='+id);for(let i=0;i<n;i++){await p.locator('.step').last().locator('.opt').first().click();await p.locator('.cfb').last().locator('button').last().click();}
    if(!/Kasus selesai/.test(await p.locator('#view').innerText()))gagal.push('kasus tidak selesai: '+id);}
  await ke(p,'#/quiz');await p.locator('#qGo').click();await p.locator('.opt').first().click();if(!/Mengapa|Benar|Kurang/.test(await p.locator('#qFb').innerText()))gagal.push('pembahasan kuis kosong');
  await ke(p,'#/flash');if(!/Kartu 1 dari 131/.test(await p.locator('#view').innerText()))gagal.push('flashcard');
  await b.close();console.log(gagal.length?gagal.join('\n'):'Semua uji lulus');process.exit(gagal.length?1:0);
})();
