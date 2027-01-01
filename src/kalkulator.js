const PROC={};
const jk=()=>fSel('jk','Jenis kelamin',[['L','Pria'],['P','Wanita']]);
const baris=a=>`<div class="tscroll"><table class="sempit"><thead><tr>${a[0].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${a.slice(1).map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* Prediksi Pneumobile Indonesia */
VIZ.pneumo=el=>vForm(el,'Nilai prediksi Pneumobile Indonesia','Isi usia, tinggi, dan jenis kelamin. Hasil pengukuran boleh dikosongkan.',
  jk()+fNum('u','Usia (tahun, 13-70)','','40')+fNum('tb','Tinggi badan (cm)','','165')+fNum('kvp','KVP/FVC terukur (mL)','mis. 2800')+fNum('fev','FEV1 terukur (mL)','mis. 1900')+fNum('ape','APE terukur (L/menit)','mis. 400'),
  (g,n)=>{const u=n('u'),tb=n('tb');if(u===null||tb===null)return '';if(u<13||u>70||tb<120||tb>200)return RES('Di luar rentang persamaan','warn','Gunakan usia 13-70 tahun dan tinggi 120-200 cm.');
    const L=g('jk')==='L',c=u>21?1:0;
    const kvp=1000*(L?-5.44018+.06114*u+.04849*tb+1.62398*c-.07768*c*u:-3.37068+.02824*u+.03583*tb+1.00051*c-.04546*c*u);
    const fev=L?1000*(-4.10074+.04864*u+.03947*tb+1.4969*c-.07433*c*u):null;
    const ape=60*(L?-10.8604+.12766*u+.11169*tb-.0000319344*u**3:-5.12502+.09006*u+.0698*tb-.00145669*u*u);
    const r=L?96.63286-.36507*u:97.89444-.31804*u,rb=r-(L?10:9);
    const P=(x,p)=>x===null?'':` (${vInt(100*x/p)}%)`,uk=(x,s)=>x===null?'Belum diisi':vInt(x)+' '+s;
    const mk=n('kvp'),mf=n('fev'),ma=n('ape');
    return RES(`FVC prediksi ${vInt(kvp)} mL${fev?`; FEV1 prediksi ${vInt(fev)} mL`:''}`,'')+baris([['Parameter','Prediksi','Batas bawah','Terukur'],
      ['FVC',vInt(kvp)+' mL',vInt(kvp-(L?673:499))+' mL',uk(mk,'mL')+P(mk,kvp)],
      ['FEV1',fev?vInt(fev)+' mL':'Tidak tersedia',fev?vInt(fev-642)+' mL':'Tidak tersedia',uk(mf,'mL')+(fev?P(mf,fev):'')],
      ['FEV1/FVC',vInt(r)+'%',vInt(rb)+'%',mk&&mf?vInt(100*mf/mk)+'%':'Belum diisi'],
      ['APE',vInt(ape)+' L/menit',vInt(ape-60*(L?2.8:2.44))+' L/menit',uk(ma,'L/menit')+P(ma,ape)]])+
      (L?'':note('Persamaan FEV1 wanita tidak tersedia pada acuan ini karena tabel aslinya memuat ulang persamaan pria. Gunakan nilai prediksi alat.'))+note('Persamaan berasal dari 4.118 orang sehat berusia 13-60 tahun di Jakarta dan Surabaya. Hasil di atas 60 tahun adalah ekstrapolasi.');});
PROC.pneumo=['Ukur tinggi tanpa alas kaki. Pakai rentang tangan bila pasien tidak dapat berdiri tegak.','Catat usia dan jenis kelamin.','Kerjakan spirometri dan APE sesuai prosedur, lalu pilih nilai terbaik.','Bandingkan nilai terukur dengan prediksi dan batas bawah.'];
REFX.pneumo=['Alsagaff H, Mangunnegoro H, editors. Nilai Normal Faal Paru Orang Indonesia pada Usia Sekolah dan Pekerja Dewasa Berdasarkan Rekomendasi American Thoracic Society 1987. Surabaya: Airlangga University Press; 1993.'];

/* Interpretasi spirometri */
VIZ.spiro=el=>vForm(el,'Interpretasi spirometri','Isi hasil terbaik dari manuver yang layak. TLC membantu memastikan restriksi.',
  fNum('r','FEV1/FVC terukur (%)','','58')+fNum('rl','LLN FEV1/FVC (%)','','70')+fNum('f','FEV1 (% prediksi)','','55')+fNum('v','FVC (% prediksi)','','82')+fNum('vl','Batas bawah FVC (% prediksi)','','80')+fNum('t','TLC (% prediksi, bila ada)','')+fNum('tl','Batas bawah TLC (% prediksi)','','80'),
  (g,n)=>{const r=n('r'),rl=n('rl'),f=n('f'),v=n('v'),vl=n('vl'),t=n('t'),tl=n('tl');if([r,rl,f,v,vl].includes(null))return '';
    const O=r<rl,K=v<vl;let h,x;
    if(O&&t!==null&&t<tl){h='Gangguan campuran';x='Rasio dan TLC sama-sama di bawah batas.';}
    else if(O&&K&&t===null){h='Obstruksi dengan FVC rendah';x='FVC rendah dapat berasal dari udara terperangkap atau restriksi tambahan. Periksa TLC.';}
    else if(O){h='Gangguan obstruktif';x=K?'TLC normal, sehingga FVC rendah disebabkan oleh udara terperangkap.':'Rasio di bawah batas dengan FVC normal.';}
    else if(t!==null&&t<tl){h='Gangguan restriktif';x='TLC di bawah batas. Lanjutkan dengan DLCO untuk membedakan penyebab parenkim dan di luar paru.';}
    else if((K||f<80)&&t===null){h='Kemungkinan restriksi atau pola nonspesifik';x='Spirometri saja tidak memastikan restriksi. Periksa TLC.';}
    else if(K||f<80){h='Pola nonspesifik (PRISm)';x='Rasio dan TLC normal dengan FEV1 atau FVC rendah. Periksa usaha pasien, obesitas, kelemahan otot, dan penyakit jalan napas kecil.';}
    else{h='Spirometri dalam batas normal';x='Spirometri normal tidak menyingkirkan asma atau penyakit vaskular paru.';}
    const d5=f>=70?'Ringan':f>=60?'Sedang':f>=50?'Sedang-berat':f>=35?'Berat':'Sangat berat',dg=f>=80?'GOLD 1':f>=50?'GOLD 2':f>=30?'GOLD 3':'GOLD 4';
    const dr=v>=80?'Normal':v>=70?'Ringan':v>=60?'Sedang':v>=50?'Sedang-berat':v>=35?'Berat':'Sangat berat',dp=f>80?'Ringan':f>=50?'Sedang':f>=30?'Berat':'Sangat berat';
    const nrm=h.startsWith('Spirometri');
    return RES(h,nrm?'':O&&f<50?'bad':'warn',x)+(nrm?'':baris([['Sistem derajat','Hasil'],['ATS/ERS 2005 (FEV1)',d5],...(O?[['Pneumobile, obstruksi (FEV1)',dp],['GOLD, hanya PPOK pascabronkodilator dengan rasio di bawah 70%',r<70?dg:'Tidak berlaku']]:[['Pneumobile, restriksi (FVC)',dr]])]));});
PROC.spiro=['Pastikan manuver layak dan dapat diulang (selisih dua nilai terbaik 0,150 L atau kurang).','Bandingkan FEV1/FVC dengan LLN.','Bandingkan FVC dan TLC dengan batas bawahnya.','Tentukan derajat dan sebutkan sistem yang dipakai.','Cocokkan dengan bentuk kurva, riwayat, dan hasil sebelumnya.'];
REFX.spiro=['Stanojevic S, Kaminsky DA, Miller MR, et al. ERS/ATS technical standard on interpretive strategies for routine lung function tests. Eur Respir J 2022;60:2101499. doi:10.1183/13993003.01499-2021','Pellegrino R, Viegi G, Brusasco V, et al. Interpretative strategies for lung function tests. Eur Respir J 2005;26:948-968. doi:10.1183/09031936.05.00035205'];

/* Uji bronkodilator */
VIZ.bd=el=>vForm(el,'Uji bronkodilator','Isi FEV1 atau FVC sebelum dan sesudah bronkodilator.',
  fSel('p','Parameter',[['FEV1','FEV1'],['FVC','FVC']])+fNum('a','Sebelum (mL)','','1740')+fNum('b','Sesudah (mL)','','2040')+fNum('p0','Nilai prediksi (mL)','mis. 2900'),
  (g,n)=>{const a=n('a'),b=n('b'),p=n('p0');if(!a||b===null)return '';const d=b-a,q=100*d/a,y5=d>=200&&q>=12,r=p?100*d/p:null,y22=r!==null&&r>10;
    return RES(y5||y22?`Respons ${g('p')} bermakna`:`Respons ${g('p')} tidak bermakna`,y5||y22?'warn':'','')+steps([`Perubahan = ${vInt(b)} - ${vInt(a)} = <b>${vInt(d)} mL</b>`,`ATS/ERS 2005: ${vInt(d)} / ${vInt(a)} = <b>${vFmt(q)}%</b>. Syarat 12% dan 200 mL ${y5?'terpenuhi':'tidak terpenuhi'}.`,p?`ERS/ATS 2022: ${vInt(d)} / ${vInt(p)} = <b>${vFmt(r)}%</b> nilai prediksi. Syarat lebih dari 10% ${y22?'terpenuhi':'tidak terpenuhi'}.`:'ERS/ATS 2022: isi nilai prediksi untuk menghitung.'])+note('Hasil negatif tidak menyingkirkan asma.');});
PROC.bd=['Pastikan bronkodilator sudah ditunda sesuai lama kerjanya.','Ambil nilai terbaik sebelum obat.','Berikan salbutamol 400 mikrogram melalui spacer.','Tunggu 10-15 menit, ulangi, lalu ambil nilai terbaik.'];
REFX.bd=REFX.spiro;

/* DLCO */
VIZ.dlco=el=>vForm(el,'Koreksi DLCO terhadap hemoglobin','Isi DLCO terukur dan Hb. Nilai prediksi dipakai untuk menentukan derajat.',
  fSel('jk','Kelompok',[['L','Pria'],['P','Wanita atau anak di bawah 15 tahun']])+fNum('d','DLCO terukur (mL/menit/mmHg)','','14')+fNum('hb','Hb (g/dL)','','8')+fNum('p','DLCO prediksi','mis. 27'),
  (g,n)=>{const d=n('d'),h=n('hb'),p=n('p');if(!d||!h)return '';const k=g('jk')==='L'?10.22:9.38,x=d*(k+h)/(1.7*h),q=p?100*x/p:null;
    return RES(`DLCO terkoreksi ${vFmt(x)} mL/menit/mmHg`,q===null||q>=75?'':q<40?'bad':'warn',q===null?'':`${vInt(q)}% prediksi: ${q<40?'penurunan berat':q<=60?'penurunan sedang':q<75?'penurunan ringan bila di bawah LLN':'umumnya normal; periksa LLN'}.`)+steps([`${vFmt(d)} x (${vFmt(k,2)} + ${vFmt(h)}) / (1,7 x ${vFmt(h)}) = <b>${vFmt(x)}</b>`]);});
PROC.dlco=['Minta pasien tidak merokok pada hari pemeriksaan.','Periksa Hb pada hari yang sama bila memungkinkan.','Ambil rerata dua manuver DLCO yang layak.','Koreksi terhadap Hb, lalu bandingkan dengan LLN.'];
REFX.dlco=['Graham BL, Brusasco V, Burgos F, et al. 2017 ERS/ATS standards for single-breath carbon monoxide uptake in the lung. Eur Respir J 2017;49:1600016. doi:10.1183/13993003.00016-2016'];

/* 6MWT */
VIZ.sixmwt=el=>vForm(el,'Uji jalan 6 menit','Membandingkan jarak tempuh dengan dua persamaan prediksi.',
  jk()+fNum('u','Usia (tahun)','','45')+fNum('tb','Tinggi (cm)','','165')+fNum('bb','Berat (kg)','','65')+fNum('d','Jarak tempuh (m)','','420')+fNum('d0','Jarak sebelumnya (m)','mis. 380')+fNum('s1','SpO2 awal (%)','','96')+fNum('s2','SpO2 terendah (%)','','92'),
  (g,n)=>{const u=n('u'),t=n('tb'),b=n('bb'),d=n('d'),d0=n('d0'),s1=n('s1'),s2=n('s2');if([u,t,b,d].includes(null))return '';const L=g('jk')==='L';
    const e=L?7.57*t-5.02*u-1.76*b-309:2.11*t-2.29*b-5.78*u+667,l=e-(L?153:139),i=586.254+.622*b-.265*t-63.343*(L?0:1)+.117*u;
    const ds=s1!==null&&s2!==null&&s1-s2>=4;
    return RES(`${vInt(d)} m = ${vInt(100*d/i)}% prediksi Indonesia, ${vInt(100*d/e)}% prediksi Enright`,s2!==null&&s2<80?'bad':d<350||ds?'warn':'','')+baris([['Persamaan','Prediksi','Keterangan'],['Nusdwinuringtyas',vInt(i)+' m',u<18||u>50?'Usia di luar rentang 18-50 tahun':'Lintasan 15 m'],['Enright dan Sherrill',vInt(e)+' m',`Batas bawah ${vInt(l)} m; usia 40-80 tahun`]])+steps([
      d<350?'Jarak di bawah 350 m berhubungan dengan prognosis yang lebih buruk pada PPOK.':'Jarak 350 m atau lebih.',
      ...(d0!==null?[`Perubahan ${vInt(d-d0)} m. ${Math.abs(d-d0)>=30?'Melewati batas bermakna klinis 30 m.':'Belum mencapai batas bermakna klinis 30 m.'}`]:[]),
      ...(s1!==null&&s2!==null?[`SpO2 turun ${vInt(s1-s2)} poin. ${s2<80?'Uji harus dihentikan pada SpO2 di bawah 80%.':ds?'Desaturasi bermakna; pertimbangkan titrasi O2 latihan.':'Tidak ada desaturasi bermakna.'}`]:[])]);});
PROC.sixmwt=['Siapkan lintasan datar 30 m, oksimeter, kerucut, kursi, O2, dan skala Borg.','Singkirkan angina tidak stabil atau infark dalam 1 bulan.','Istirahatkan pasien 10 menit. Catat denyut, tekanan darah, SpO2, dan Borg.','Minta pasien berjalan sejauh mungkin selama 6 menit. Pakai kalimat penyemangat baku setiap menit.','Hentikan bila SpO2 di bawah 80%, nyeri dada, sesak berat, kram, atau terhuyung.','Catat jarak, SpO2 terendah, Borg, dan alasan berhenti. Ulangi uji setelah 30 menit dan pakai jarak terbaik.'];
REFX.sixmwt=['Holland AE, Spruit MA, Troosters T, et al. An official ERS/ATS technical standard: field walking tests in chronic respiratory disease. Eur Respir J 2014;44:1428-1446. doi:10.1183/09031936.00150314','Enright PL, Sherrill DL. Reference equations for the six-minute walk in healthy adults. Am J Respir Crit Care Med 1998;158:1384-1387. doi:10.1164/ajrccm.158.5.9710086','Nusdwinuringtyas N, Widjajalaksmi, Yunus F, Alwi I. Reference equation for prediction of a total distance during six-minute walk test using Indonesian anthropometrics. Acta Med Indones 2014;46(2):90-96.'];

/* Karvonen */
VIZ.karvonen=el=>vForm(el,'Target denyut latihan (Karvonen)','Isi denyut puncak hasil uji latih bila ada.',
  fNum('u','Usia (tahun)','','55')+fNum('r','Denyut istirahat','','80')+fNum('m','Denyut puncak terukur','')+fNum('a','Intensitas bawah (%)','','60')+fNum('b','Intensitas atas (%)','','80')+fSel('bb','Memakai penyekat beta atau ada fibrilasi atrium?',YN()),
  (g,n)=>{const u=n('u'),r=n('r'),a=n('a'),b=n('b');let m=n('m');if([u,r,a,b].includes(null))return '';const k=m===null;if(k)m=208-.7*u;if(m<=r)return RES('Denyut puncak harus lebih besar daripada denyut istirahat','bad');
    const x=(m-r)*a/100+r,y=(m-r)*b/100+r,bb=g('bb')==='1';
    return RES(`Target ${vInt(x)}-${vInt(y)} denyut/menit`,bb?'warn':'',bb?'Denyut tidak dapat dipakai sebagai patokan utama. Gunakan Borg sesak 4-6, SpO2, dan uji bicara.':'Cocokkan dengan Borg sesak 4-6.')+steps([k?`Denyut puncak perkiraan = 208 - 0,7 x ${vInt(u)} = ${vInt(m)}`:`Denyut puncak terukur = ${vInt(m)}`,`Cadangan = ${vInt(m)} - ${vInt(r)} = ${vInt(m-r)}`,`Batas bawah = ${vInt(m-r)} x ${vInt(a)}% + ${vInt(r)} = <b>${vInt(x)}</b>`,`Batas atas = ${vInt(m-r)} x ${vInt(b)}% + ${vInt(r)} = <b>${vInt(y)}</b>`]);});
PROC.karvonen=['Kerjakan uji latih bila memungkinkan.','Ukur denyut istirahat setelah duduk tenang 5-10 menit.','Pilih intensitas, mulai lebih rendah pada pasien yang lama tidak aktif.','Pantau denyut, SpO2, tekanan darah, dan Borg selama latihan.'];
REFX.karvonen=['Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol 2001;37:153-156. doi:10.1016/S0735-1097(00)01054-8','Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate: a longitudinal study. Ann Med Exp Biol Fenn 1957;35:307-315.'];

/* ppoFEV1 */
VIZ.ppo=el=>vForm(el,'ppoFEV1 dan ppoDLCO','Pilih bagian paru yang akan diangkat.',
  fNum('f','FEV1 (L)','','2,0')+fNum('fp','FEV1 (% prediksi)','mis. 70')+fNum('dp','DLCO (% prediksi)','mis. 65')+fSel('s','Bagian yang diangkat',[['5','Lobus bawah kanan (5 segmen)'],['3','Lobus atas kanan (3)'],['2','Lobus tengah (2)'],['7','Lobus tengah dan bawah kanan (7)'],['10','Paru kanan (10)'],['5','Lobus atas kiri dengan lingula (5)'],['4','Lobus bawah kiri (4)'],['9','Paru kiri (9)']]),
  (g,n)=>{const f=n('f'),s=+g('s'),fp=n('fp'),dp=n('dp');if(!f)return '';const k=(19-s)/19,x=f*k,a=fp===null?null:fp*k,b=dp===null?null:dp*k,m=Math.min(a??999,b??999);
    return RES(`ppoFEV1 ${vFmt(x,2)} L${a===null?'':` (${vInt(a)}%)`}${b===null?'':`; ppoDLCO ${vInt(b)}%`}`,m<30||x<.8?'bad':m<=60?'warn':'',m===999?(x<.8?'ppoFEV1 di bawah 800 mL.':'Isi persen prediksi untuk menentukan risiko.'):m<30?'Di bawah 30%: kerjakan CPET dan bahas pilihan selain operasi.':m<=60?'30-60%: kerjakan uji jalan shuttle atau naik tangga.':'Di atas 60%: risiko rendah.')+steps([`${vFmt(f,2)} x (19 - ${s}) / 19 = <b>${vFmt(x,2)} L</b>`,`Dengan 18 segmen: ${vFmt(f*(18-s)/18,2)} L`])+note('Hitungan segmen menganggap semua segmen berfungsi sama. Pakai skintigrafi perfusi bila fungsinya tidak merata.');});
PROC.ppo=['Pakai FEV1 pascabronkodilator terbaik dan DLCO terkoreksi Hb.','Tentukan segmen yang akan diangkat dari CT dan rencana bedah.','Kerjakan skintigrafi perfusi bila pneumonektomi direncanakan atau ada obstruksi bronkus.','Hitung ppo, lalu pilih uji berikutnya.'];
REFX.ppo=['Brunelli A, Kim AW, Berger KI, Addrizzo-Harris DJ. Physiologic evaluation of the patient with lung cancer being considered for resectional surgery. Chest 2013;143(5 Suppl):e166S-e190S. doi:10.1378/chest.12-2395'];

/* STOP-Bang */
SC.stopbang={t:'STOP-Bang',sub:'Jawab setiap pertanyaan. Ya bernilai 1.',items:['Mendengkur keras sampai terdengar dari luar kamar','Sering lelah atau mengantuk pada siang hari','Ada yang melihat pasien berhenti bernapas saat tidur','Hipertensi atau sedang diobati','IMT di atas 35 kg/m²','Usia di atas 50 tahun','Lingkar leher 43 cm atau lebih (pria), 41 cm atau lebih (wanita)','Jenis kelamin pria'].map(l=>({l,o:[['Tidak',0],['Ya',1]]})),
 out:(t,v)=>{const s=v.slice(0,4).reduce((a,b)=>a+b,0),hi=t>=5||(s>=2&&(v[4]||v[6]||v[7]));return RES(`Skor ${t} dari 8: risiko ${hi?'tinggi':t>=3?'sedang':'rendah'}`,hi?'bad':t>=3?'warn':'',hi?'Rujuk untuk polisomnografi atau uji tidur di rumah.':t>=3?'Pertimbangkan uji tidur sesuai gejala dan rencana operasi.':'OSA sedang sampai berat kecil kemungkinannya.')+note('Dua jawaban ya pada empat pertanyaan pertama ditambah pria, IMT di atas 35, atau leher besar juga termasuk risiko tinggi. Skrining tidak menegakkan diagnosis.');}};
VIZ.stopbang=scaleViz('stopbang');
PROC.stopbang=['Tanyakan empat gejala kepada pasien dan teman tidurnya.','Ukur tekanan darah, IMT, dan lingkar leher setinggi jakun.','Jumlahkan jawaban ya.','Periksa HCO3 atau gas darah bila pasien obesitas dan dicurigai hipoventilasi.'];
REFX.stopbang=['Chung F, Yegneswaran B, Liao P, et al. STOP questionnaire: a tool to screen patients for obstructive sleep apnea. Anesthesiology 2008;108:812-821. doi:10.1097/ALN.0b013e31816d83e4','Chung F, Abdullah HR, Liao P. STOP-Bang questionnaire: a practical approach to screen for obstructive sleep apnea. Chest 2016;149:631-638. doi:10.1378/chest.15-0903'];

/* Epworth */
SC.ess={t:'Epworth Sleepiness Scale',sub:'Nilai kemungkinan tertidur pada keadaan sehari-hari akhir-akhir ini.',items:['Duduk membaca','Menonton televisi','Duduk diam di tempat umum','Menjadi penumpang mobil selama satu jam','Berbaring pada sore hari','Duduk sambil berbincang','Duduk tenang setelah makan siang tanpa alkohol','Di mobil yang berhenti beberapa menit karena lalu lintas'].map(l=>({l,o:[['Tidak pernah',0],['Kecil',1],['Sedang',2],['Besar',3]]})),
 out:t=>RES(`Skor ${t} dari 24`,t>=16?'bad':t>10?'warn':'',t>=16?'Kantuk berat. Nilai keamanan mengemudi dan rujuk.':t>10?'Kantuk siang berlebihan. Cari OSA, kurang tidur, obat, dan depresi.':'Dalam batas normal. Skor normal tidak menyingkirkan OSA.')+note('Gunakan formulir resmi untuk rekam medis atau penelitian.')};
VIZ.ess=scaleViz('ess');
PROC.ess=['Minta pasien menilai keadaan akhir-akhir ini.','Bila suatu keadaan belum dialami, minta pasien membayangkannya.','Pilih nilai 0-3 untuk setiap keadaan.','Jumlahkan dan cocokkan dengan keterangan teman tidur.'];
REFX.ess=['Johns MW. A new method for measuring daytime sleepiness: the Epworth sleepiness scale. Sleep 1991;14:540-545. doi:10.1093/sleep/14.6.540'];

/* Gas darah */
function bacaBGA(ph,c,h,ag){
  let p=null,t='',lain=[],har='';const cek=(x,lo,hi,rendah,tinggi)=>{if(x<lo)lain.push(rendah);else if(x>hi)lain.push(tinggi);};
  const r=(a,b)=>`${vFmt(Math.min(a,b))} sampai ${vFmt(Math.max(a,b))}`;
  if(ph<7.35){if(c>45&&h<22){p='Asidosis respiratorik dan asidosis metabolik';t='campuran';}else if(h<22)p='Asidosis metabolik';else if(c>45)p='Asidosis respiratorik';}
  else if(ph>7.45){if(c<35&&h>26){p='Alkalosis respiratorik dan alkalosis metabolik';t='campuran';}else if(h>26)p='Alkalosis metabolik';else if(c<35)p='Alkalosis respiratorik';}
  else if(c>45&&h>26){p='Asidosis respiratorik dan alkalosis metabolik';t='campuran';}
  else if(c<35&&h<22){p='Alkalosis respiratorik dan asidosis metabolik';t='campuran';}
  if(ph>=7.35&&ph<=7.45&&t)har='pH normal dengan PaCO2 dan HCO3 abnormal. Alkalosis respiratorik kronik atau asidosis respiratorik kronik ringan dapat memberi gambaran serupa.';
  if(!t&&p==='Asidosis metabolik'){const w=1.5*h+8;har=`PaCO2 harapan (Winter) = 1,5 x ${vFmt(h)} + 8 = ${r(w-2,w+2)} mmHg`;cek(c,w-2,w+2,'alkalosis respiratorik','asidosis respiratorik');}
  if(!t&&p==='Alkalosis metabolik'){const w=40+.7*(h-24);har=`PaCO2 harapan = 40 + 0,7 x (${vFmt(h)} - 24) = ${r(w-5,w+5)} mmHg`;cek(c,w-5,w+5,'alkalosis respiratorik','asidosis respiratorik');}
  if(!t&&/respiratorik$/.test(p||'')){const d=Math.abs(c-40)/10,as=p[1]==='s',s=as?1:-1,ak=24+s*d*(as?1:2),kr=24+s*d*(as?3.5:5);
    har=`HCO3 harapan: akut ${vFmt(ak)}, kronik ${vFmt(kr)} mEq/L`;const lo=Math.min(ak,kr)-2,hi=Math.max(ak,kr)+2;cek(h,lo,hi,'asidosis metabolik','alkalosis metabolik');
    if(h>=lo&&h<=hi)har+=Math.abs(h-ak)<=2&&Math.abs(h-kr)>2?'. Sesuai proses akut':Math.abs(h-kr)<=2&&Math.abs(h-ak)>2?'. Sesuai proses kronik':'. Di antara akut dan kronik; cocokkan dengan riwayat';}
  let d='';
  if(ag!==null&&ag>16){if(!/sidosis metabolik/.test(p||''))lain.push('asidosis metabolik anion gap tinggi');
    if(h>=24){d='HCO3 tidak turun walaupun anion gap tinggi';if(!/lkalosis metabolik/.test(p||'')&&!lain.includes('alkalosis metabolik'))lain.push('alkalosis metabolik');}
    else{const q=(ag-12)/(24-h);d=`Delta rasio = (${vFmt(ag)} - 12) / (24 - ${vFmt(h)}) = ${vFmt(q,2)}`;if(q<1){d+='. Ada asidosis anion gap normal yang menyertai';lain.push('asidosis metabolik anion gap normal');}else if(q>2){d+='. Ada alkalosis metabolik yang menyertai atau HCO3 awal tinggi';if(!/lkalosis metabolik/.test(p||''))lain.push('alkalosis metabolik');}else d+='. Sesuai asidosis anion gap tinggi murni';}}
  return {p,t,har,lain,d};}
VIZ.bga=el=>vForm(el,'Pembacaan gas darah','pH, PaCO2, dan HCO3 wajib diisi. Nilai lain melengkapi anion gap dan oksigenasi.',
  fNum('ph','pH','','7,08')+fNum('c','PaCO2 (mmHg)','','14')+fNum('h','HCO3 (mEq/L)','','4')+fNum('na','Na (mEq/L)','','140')+fNum('cl','Cl (mEq/L)','','114')+fNum('alb','Albumin (g/dL)','mis. 4,0')+fNum('o','PaO2 (mmHg)','mis. 75')+fNum('fi','FiO2 (%)','','21')+fNum('u','Usia (tahun)','','50'),
  (g,n)=>{const ph=n('ph'),c=n('c'),h=n('h'),na=n('na'),cl=n('cl'),al=n('alb'),o=n('o'),fi=n('fi'),u=n('u');if([ph,c,h].includes(null))return '';if(ph<6.5||ph>8||c<=0||h<=0)return RES('Periksa kembali nilai yang diisi','bad');
    const H=24*c/h,Hp=10**(9-ph),ok=Math.abs(H-Hp)<=.1*Hp+1;let ag=null,S=[`Konsistensi: H+ = 24 x ${vFmt(c)} / ${vFmt(h)} = ${vInt(H)} nmol/L; dari pH ${vInt(Hp)}. ${ok?'Cocok.':'Tidak cocok, periksa ulang sampel atau pencatatan.'}`,`pH ${ph<7.35?'asidemia':ph>7.45?'alkalemia':'dalam rentang normal'}.`];
    if(na!==null&&cl!==null){ag=na-cl-h;let a=ag;if(al!==null)ag=ag+2.5*(4.5-al);S.push(`Anion gap = ${vInt(na)} - (${vInt(cl)} + ${vFmt(h)}) = ${vFmt(a)}${al!==null?`; terkoreksi albumin ${vFmt(ag)}`:''} mEq/L${ag>16?' (tinggi)':''}`);}
    const r=bacaBGA(ph,c,h,ag);if(r.har)S.splice(2,0,r.har);if(r.d)S.push(r.d);
    if(o!==null&&fi){const A=fi/100*713-c/.8,gr=A-o,nr=2.5+.21*(u??40),pf=o/(fi/100);S.push(`PAO2 = ${vInt(A)}, gradien A-a = ${vInt(gr)} mmHg (harapan usia ${vInt(nr)})${fi<=21.5?gr>nr+5?'. Ada gangguan pertukaran gas':o<80?'. Hipoksemia karena hipoventilasi':'':'. Batas usia hanya berlaku pada udara ruangan'}`,`P/F = ${vInt(pf)}${pf<=300?'. Memenuhi batas oksigenasi ARDS bila syarat lain ada':''}`);}
    const nama=r.p||(r.lain.length?'':'Tidak ada gangguan asam basa yang terlihat'),h1=[nama,...r.lain].filter(Boolean).join(' + ');
    return RES(h1[0].toUpperCase()+h1.slice(1),ph<7.2||ph>7.6?'bad':r.p||r.lain.length?'warn':'',ok?'':'Data tidak konsisten, sehingga kesimpulan belum dapat dipakai.')+steps(S)+note('Cocokkan dengan riwayat dan elektrolit. Gangguan respiratorik akut dan kronik dibedakan dari lama sakit.');});
PROC.bga=['Ambil darah arteri tanpa gelembung udara dan catat FiO2 serta suhu.','Periksa konsistensi H+, PaCO2, dan HCO3.','Tentukan gangguan primer dari pH.','Hitung kompensasi.','Hitung anion gap, koreksi albumin, lalu delta rasio.','Nilai oksigenasi dan cocokkan dengan pasien.'];
REFX.bga=['Berend K, de Vries APJ, Gans ROB. Physiological approach to assessment of acid-base disturbances. N Engl J Med 2014;371:1434-1445. doi:10.1056/NEJMra1003327','Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol 2007;2:162-174. doi:10.2215/CJN.03020906'];

/* Osmolal gap */
VIZ.osm=el=>vForm(el,'Osmolalitas hitung dan osmolal gap','Pilih satuan ureum atau BUN sesuai hasil laboratorium.',
  fNum('na','Na (mEq/L)','','140')+fNum('gl','Glukosa (mg/dL)','','100')+fSel('j','Jenis pemeriksaan',[['u','Ureum'],['b','BUN']])+fNum('ur','Nilai (mg/dL)','','30')+fNum('os','Osmolalitas terukur (mOsm/kg)','mis. 310'),
  (g,n)=>{const na=n('na'),gl=n('gl'),x=n('ur'),os=n('os');if([na,gl,x].includes(null))return '';const b=g('j')==='u'?x/2.14:x,h=2*na+gl/18+b/2.8,d=os===null?null:os-h;
    return RES(`Osmolalitas hitung ${vInt(h)} mOsm/kg${d===null?'':`; osmolal gap ${vInt(d)}`}`,d!==null&&d>=10?'warn':'',d===null?'':d>=10?'Ada zat osmotik lain, misalnya etanol, metanol, atau etilen glikol.':'Dalam batas normal.')+steps([`BUN = ${vFmt(b)} mg/dL`,`2 x ${vInt(na)} + ${vInt(gl)}/18 + ${vFmt(b)}/2,8 = <b>${vInt(h)}</b>`,`Tonisitas = 2 x ${vInt(na)} + ${vInt(gl)}/18 = ${vInt(2*na+gl/18)} mOsm/kg`]);});
PROC.osm=['Ambil Na, glukosa, ureum, dan osmolalitas dari sampel yang sama.','Ubah ureum menjadi BUN.','Hitung selisih terukur dan hitung.'];
REFX.osm=['Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol 2007;2:162-174. doi:10.2215/CJN.03020906'];

/* Natrium */
VIZ.na=el=>vForm(el,'Hiponatremia dan hipernatremia','Isi Na saat ini dan target kenaikan atau penurunan dalam 24 jam.',
  fSel('k','Kelompok',[['.6','Pria dewasa'],['.5','Wanita dewasa atau pria lansia'],['.45','Wanita lansia']])+fNum('bb','Berat badan (kg)','','50')+fNum('na','Na (mEq/L)','','112')+fNum('gl','Glukosa (mg/dL)','','100')+fNum('t','Target perubahan 24 jam (mEq/L)','','6'),
  (g,n)=>{const b=n('bb'),na=n('na'),gl=n('gl')??100,t=n('t'),w=b*+g('k');if(!b||!na||!t)return '';const S=[`TBW = ${vInt(b)} x ${g('k').replace('.','0,')} = <b>${vFmt(w)} L</b>`];let kor=na;
    if(gl>100){kor=na+1.6*(gl-100)/100;S.push(`Na terkoreksi glukosa = <b>${vFmt(kor)}</b> mEq/L`);}
    if(kor<135){const k=t*w;S.push(`Kebutuhan Na = ${vFmt(t)} x ${vFmt(w)} = <b>${vInt(k)} mEq</b>`,`Setara NaCl 3% = ${vInt(k)} / 513 = <b>${vInt(1000*k/513)} mL</b>`);
      return RES('Hiponatremia',t>10?'bad':na<120?'bad':'warn',t>10?'Target melewati batas aman 8-10 mEq/L per 24 jam.':'Batasi kenaikan 8 mEq/L per 24 jam bila ada risiko mielinolisis.')+steps(S)+note('Volume ini perkiraan awal. Tentukan penyebab dan status volume, lalu periksa Na setiap 2-4 jam saat memakai NaCl 3%. Pada kejang atau koma, beri bolus 100-150 mL.');}
    if(na>145){const d=w*(na-140)/140,hr=w*Math.min(t,na-140)/(na-Math.min(t,na-140));S.push(`Defisit air sampai Na 140 = ${vFmt(w)} x (${vInt(na)} - 140) / 140 = <b>${vFmt(d)} L</b>`,`Air bebas untuk target 24 jam kira-kira <b>${vFmt(hr)} L</b>, ditambah kehilangan yang masih berjalan`);
      return RES('Hipernatremia',t>12||na>160?'bad':'warn',t>12?'Target melewati batas 10-12 mEq/L per 24 jam.':'Turunkan perlahan dan periksa Na setiap 4-6 jam.')+steps(S);}
    return RES('Na dalam rentang normal','',gl>100&&na<135?'Na rendah disebabkan oleh glukosa tinggi.':'')+steps(S);});
PROC.na=['Nilai kesadaran, kejang, dan status volume.','Periksa osmolalitas serum, osmolalitas urine, Na urine, glukosa, dan K.','Tentukan target dengan batas aman.','Hitung kebutuhan, berikan, lalu periksa ulang Na secara berkala.'];
REFX.na=['Verbalis JG, Goldsmith SR, Greenberg A, et al. Diagnosis, evaluation, and treatment of hyponatremia: expert panel recommendations. Am J Med 2013;126(10 Suppl 1):S1-S42. doi:10.1016/j.amjmed.2013.07.006','Spasovski G, Vanholder R, Allolio B, et al. Clinical practice guideline on diagnosis and treatment of hyponatraemia. Eur J Endocrinol 2014;170:G1-G47. doi:10.1530/EJE-13-1020','Adrogue HJ, Madias NE. Hypernatremia. N Engl J Med 2000;342:1493-1499. doi:10.1056/NEJM200005183422006'];

/* GOLD */
VIZ.gold=el=>vForm(el,'Derajat GOLD dan kelompok ABE','Pakai FEV1 pascabronkodilator dan riwayat 12 bulan terakhir.',
  fNum('r','FEV1/FVC pascabronkodilator (%)','','58')+fNum('f','FEV1 (% prediksi)','','45')+fSel('m','mMRC',[0,1,2,3,4].map(x=>[x,x]))+fNum('c','CAT (0-40, bila ada)','')+fNum('s','Eksaserbasi sedang tanpa rawat inap','','1')+fNum('b','Eksaserbasi dengan rawat inap','','0')+fNum('e','Eosinofil (/µL)','mis. 250'),
  (g,n)=>{const r=n('r'),f=n('f'),m=+g('m'),c=n('c'),s=n('s')??0,b=n('b')??0,e=n('e');if(r===null||f===null)return '';if(r>=70)return RES('Bukan PPOK menurut batas GOLD','','FEV1/FVC pascabronkodilator 70% atau lebih. Cari penyebab gejala yang lain.');
    const G=f>=80?1:f>=50?2:f>=30?3:4,sy=m>=2||(c!==null&&c>=10),B=sy?'B':'A',E26=s+b>=1?'E':B,E23=s>=2||b>=1?'E':B;
    const o={A:'Satu bronkodilator, lebih baik kerja panjang.',B:'LABA + LAMA.',E:e!==null&&e>=300?'LABA + LAMA; pertimbangkan LABA + LAMA + ICS karena eosinofil 300/µL atau lebih.':'LABA + LAMA.'};
    return RES(`GOLD ${G}, kelompok ${E26} (GOLD 2026)`,E26==='E'||G>=3?'bad':B==='B'?'warn':'',o[E26])+steps([`FEV1 ${vInt(f)}% = GOLD ${G}`,`Gejala ${sy?'bermakna':'ringan'} (mMRC ${m}${c!==null?`, CAT ${vInt(c)}`:''})`,`Menurut batas GOLD 2023-2025: kelompok <b>${E23}</b>`])+(r>=60?note('Rasio 60-80% perlu diulang pada hari lain untuk memastikan diagnosis.'):'')+note('Semua pasien memerlukan berhenti merokok, vaksinasi, aktivitas fisik, dan teknik inhaler yang benar. Kelompok B dan E dirujuk ke rehabilitasi paru.');});
PROC.gold=['Pastikan spirometri pascabronkodilator layak.','Tentukan derajat dari FEV1.','Nilai mMRC atau CAT.','Hitung eksaserbasi sedang dan berat dalam 12 bulan.','Periksa eosinofil sebelum memutuskan ICS.'];
REFX.gold=['Global Initiative for Chronic Obstructive Lung Disease. Global Strategy for the Diagnosis, Management, and Prevention of COPD: 2026 Report. https://goldcopd.org','Global Initiative for Chronic Obstructive Lung Disease. 2023 Report. https://goldcopd.org'];

/* BODE */
SC.bode={t:'Indeks BODE',sub:'Pilih kategori untuk keempat komponen.',items:[
 {l:'Indeks massa tubuh',o:[['Di atas 21',0],['21 atau kurang',1]]},{l:'FEV1 (% prediksi)',h:'Pascabronkodilator',o:[['65 atau lebih',0],['50-64',1],['36-49',2],['35 atau kurang',3]]},
 {l:'Sesak mMRC',o:[['0-1',0],['2',1],['3',2],['4',3]]},{l:'Jarak 6MWT (m)',o:[['350 atau lebih',0],['250-349',1],['150-249',2],['149 atau kurang',3]]}],
 out:(t,v)=>RES(`BODE ${t} dari 10: kuartil ${t<=2?1:t<=4?2:t<=6?3:4}`,t>=7?'bad':t>=3?'warn':'',t>=7?'Risiko kematian tertinggi. Pertimbangkan rujukan transplantasi sesuai syarat dan perawatan paliatif bersama rehabilitasi.':'Ulangi setelah rehabilitasi untuk menilai perubahan.')+steps([`${v.join(' + ')} = <b>${t}</b>`])};
VIZ.bode=scaleViz('bode');
PROC.bode=['Hitung IMT.','Ambil FEV1 pascabronkodilator.','Tanyakan mMRC.','Kerjakan 6MWT, lalu jumlahkan nilai.'];
REFX.bode=['Celli BR, Cote CG, Marin JM, et al. The body-mass index, airflow obstruction, dyspnea, and exercise capacity index in chronic obstructive pulmonary disease. N Engl J Med 2004;350:1005-1012. doi:10.1056/NEJMoa021322'];

/* Mantoux */
VIZ.tst=el=>vForm(el,'Pembacaan uji tuberkulin','Ukur indurasi melintang pada 48-72 jam.',
  fNum('mm','Diameter indurasi (mm)','','8')+fSel('k','Kelompok risiko',[['5','HIV'],['5','Kontak baru dengan pasien TB menular'],['5','Foto toraks dengan bekas TB'],['5','Transplantasi atau prednison 15 mg/hari atau lebih selama 1 bulan'],['5','Penghambat TNF-alfa'],['10','Berasal dari daerah beban TB tinggi'],['10','Petugas kesehatan atau laboratorium'],['10','Penghuni lapas atau panti'],['10','Diabetes, gagal ginjal, silikosis, atau berat badan kurang'],['10','Anak di bawah 5 tahun'],['15','Tanpa faktor risiko']])+fNum('j','Waktu baca (jam)','','48'),
  (g,n)=>{const m=n('mm'),k=+g('k'),j=n('j');if(m===null)return '';const p=m>=k;
    return RES(`${p?'Positif':'Negatif'}: ${vFmt(m)} mm, batas ${k} mm`,p?'warn':'',p?'Singkirkan sakit TB dengan skrining gejala dan foto toraks sebelum memberi terapi pencegahan.':'Hasil negatif tidak menyingkirkan infeksi, terutama pada imunosupresi atau pajanan kurang dari 8 minggu.')+(j!==null&&(j<48||j>72)?note('Waktu baca berada di luar 48-72 jam, sehingga hasil kurang dapat dipercaya.'):'')+note('Kemerahan tanpa indurasi dicatat 0 mm. Riwayat BCG tidak mengubah batas.');});
PROC.tst=['Suntikkan 0,1 mL PPD intradermal di volar lengan bawah sampai timbul gelembung 6-10 mm.','Baca setelah 48-72 jam.','Raba tepi indurasi dan ukur diameter melintang terhadap sumbu lengan.','Catat dalam milimeter, lalu cocokkan dengan faktor risiko.'];
REFX.tst=['Centers for Disease Control and Prevention. Latent Tuberculosis Infection: A Guide for Primary Health Care Providers. Atlanta: CDC; 2013.'];

/* Dosis OAT */
VIZ.kdt=el=>vForm(el,'Dosis OAT harian dewasa','Isi berat badan dan pilih paduan.',
  fNum('bb','Berat badan (kg)','','52')+fSel('p','Paduan',[['so','TB sensitif obat: 2RHZE/4RH'],['h','Monoresisten isoniazid: 6R(H)ZE-Lfx'],['ro','TB RO: dosis tiap obat']]),
  (g,n)=>{const b=n('bb'),p=g('p');if(!b)return '';if(b<30)return RES('Berat di bawah 30 kg: rujuk untuk penentuan dosis','bad');
    if(p==='so'){if(b>70)return RES('Berat di atas 70 kg: rujuk untuk penentuan dosis','warn','Panduan WHO memakai 5 tablet RHZE 150/75/400/275.');const t=b<40?2:b<55?3:4;
      return RES(`${t} tablet per hari pada kedua fase`,'','Fase awal RHZE 150/75/400/275 mg selama 2 bulan, lalu RH 150/75 mg selama 4 bulan.')+baris([['Obat','Dosis','Per kg'],...[['Rifampisin',150],['Isoniazid',75],['Pirazinamid',400],['Etambutol',275]].map(x=>[x[0],t*x[1]+' mg',vFmt(t*x[1]/b)+' mg/kg'])]);}
    if(p==='h'){const t=b<38?2:b<55?3:b<71?4:5,l=b<38?3:4;return RES(`${t} tablet 4KDT + levofloksasin ${l*250} mg per hari`,'',`Levofloksasin ${l} tablet 250 mg. Lama 6 bulan; periksa dahak pada bulan ke-2, 5, dan 6.`);}
    const i=b<36?0:b<46?1:b<56?2:b<=70?3:4;const D=[['Levofloksasin','750 mg','750 mg','1.000 mg','1.000 mg','1.000 mg'],['Moksifloksasin','400 mg','400 mg','600 mg','600 mg','600 mg'],['Linezolid','600 mg','600 mg','600 mg','600 mg','600 mg'],['Klofazimin','100 mg','100 mg','100 mg','100 mg','100 mg'],['Sikloserin','500 mg','500 mg','750 mg','750 mg','750 mg'],['Etambutol','800 mg','800 mg','1.200 mg','1.200 mg','1.200 mg'],['Pirazinamid','1.000-1.200 mg','1.500-1.600 mg','1.500-1.600 mg','1.500-1.600 mg','2.000 mg'],['Etionamid','500 mg','500 mg','750 mg','750 mg','1.000 mg'],['Isoniazid dosis tinggi','450 mg','450 mg','600 mg','600 mg','600 mg']];
    return RES(`Kelompok berat ${['30-35','36-45','46-55','56-70','di atas 70'][i]} kg`,'')+baris([['Obat','Dosis per hari'],['Bedaquilin','400 mg selama 2 minggu, lalu 200 mg 3 kali seminggu'],['Delamanid','100 mg 2 kali sehari'],...D.map(x=>[x[0],x[i+1]])])+note('Tabel memuat semua pilihan obat. Susunan paduan mengikuti uji kepekaan dan keputusan tim ahli klinis.');});
PROC.kdt=['Timbang pasien setiap kunjungan.','Pastikan hasil uji kepekaan dan riwayat obat.','Pilih paduan, lalu baca dosis menurut berat badan.','Sesuaikan pada gangguan ginjal, hati, kehamilan, dan interaksi obat.'];
REFX.kdt=['Kementerian Kesehatan Republik Indonesia. Peraturan Menteri Kesehatan Nomor 67 Tahun 2016 tentang Penanggulangan Tuberkulosis. Jakarta: Kemenkes RI; 2016.','Kementerian Kesehatan Republik Indonesia. Petunjuk Teknis Penatalaksanaan Tuberkulosis Resistan Obat di Indonesia. Jakarta: Kemenkes RI; 2020.'];

/* QTcF */
VIZ.qtcf=el=>vForm(el,'QTcF (Fridericia)','Isi QT dan RR dalam milidetik. RR dapat diganti dengan denyut jantung.',
  jk()+fNum('qt','QT (ms)','','320')+fNum('rr','RR (ms)','','800')+fNum('hr','Atau denyut jantung (kali/menit)','')+fNum('q0','QTcF awal (ms)','mis. 400')+fSel('s','Sinkop, palpitasi, atau aritmia?',YN()),
  (g,n)=>{const qt=n('qt'),hr=n('hr'),rr=hr?60000/hr:n('rr'),q0=n('q0');if(!qt||!rr)return '';const q=qt/Math.cbrt(rr/1000),L=g('jk')==='L',hi=L?450:470,lo=L?430:450,up=q0!==null?q-q0:null,s=g('s')==='1';const bad=q>=500||(up!==null&&up>=60)||(s&&q>hi);
    return RES(`QTcF ${vInt(q)} ms: ${q>=500?'berbahaya':q>hi?'memanjang':q>=lo?'batas':'normal'}`,bad?'bad':q>=lo?'warn':'',s&&q>=lo?'Rawat, hentikan obat pemanjang QT, koreksi elektrolit, dan monitor jantung.':q>=500?'Ulangi setelah 30 menit. Bila menetap, hentikan obat pemanjang QT sesuai keputusan tim dan monitor.':q>hi?'Periksa K, Mg, Ca, TSH, dan obat lain. EKG tiap minggu.':q>=lo?'Periksa elektrolit dan obat penyerta.':'Lanjutkan pemantauan berkala.')+steps([`RR = ${vFmt(rr/1000,2)} detik; akar pangkat tiga = ${vFmt(Math.cbrt(rr/1000),3)}`,`${vInt(qt)} / ${vFmt(Math.cbrt(rr/1000),3)} = <b>${vInt(q)} ms</b>`,...(up!==null?[`Perubahan dari awal ${vInt(up)} ms${up>=60?'. Kenaikan 60 ms atau lebih berbahaya':''}`]:[])]);});
PROC.qtcf=['Rekam EKG setelah pasien berbaring tenang, kecepatan 25 mm/detik.','Pilih sadapan II atau V5.','Ukur QT dari awal QRS sampai akhir gelombang T pada 3 denyut. Ambil yang terpanjang.','Ukur RR sebelum denyut itu. Satu kotak kecil = 40 ms.','Hitung QTcF dan bandingkan dengan nilai awal.'];
REFX.qtcf=['Fridericia LS. Die Systolendauer im Elektrokardiogramm bei normalen Menschen und bei Herzkranken. Acta Med Scand 1920;53:469-486. doi:10.1111/j.0954-6820.1920.tb18266.x','Kementerian Kesehatan Republik Indonesia. Petunjuk Teknis Penatalaksanaan Tuberkulosis Resistan Obat di Indonesia. Jakarta: Kemenkes RI; 2020.'];

/* Cockcroft-Gault */
VIZ.cg=el=>vForm(el,'Klirens kreatinin Cockcroft-Gault','Hasil dipakai untuk menyesuaikan dosis OAT.',
  jk()+fNum('u','Usia (tahun)','','60')+fNum('bb','Berat badan (kg)','','50')+fNum('cr','Kreatinin (mg/dL)','','1,5'),
  (g,n)=>{const u=n('u'),b=n('bb'),c=n('cr');if(!u||!b||!c)return '';const P=g('jk')==='P',x=(140-u)*b/(72*c)*(P?.85:1);
    return RES(`Klirens kreatinin ${vInt(x)} mL/menit`,x<30?'bad':x<60?'warn':'',x<30?'Sesuaikan dosis OAT menurut tabel klirens di bawah 30 mL/menit.':x<60?'Hindari aminoglikosida dan pantau ketat.':'Umumnya tidak memerlukan penyesuaian dosis OAT.')+steps([`(140 - ${vInt(u)}) x ${vFmt(b)} / (72 x ${vFmt(c,2)})${P?' x 0,85':''} = <b>${vInt(x)}</b>`])+(x<30?baris([['Obat','Dosis'],['Isoniazid','300 mg tiap hari atau 900 mg 3 kali seminggu'],['Pirazinamid','25-35 mg/kg 3 kali seminggu'],['Etambutol','15-25 mg/kg 3 kali seminggu'],['Levofloksasin','750-1.000 mg 3 kali seminggu'],['Sikloserin','250 mg tiap hari atau 500 mg 3 kali seminggu']]):'');});
PROC.cg=['Ambil kreatinin saat fungsi ginjal stabil.','Pakai berat badan aktual; pada obesitas pakai berat badan yang disesuaikan.','Hitung klirens, lalu sesuaikan obat.','Ulangi bila kreatinin berubah.'];
REFX.cg=['Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron 1976;16:31-41. doi:10.1159/000180580'];

/* Billewicz */
SC.billewicz={t:'Skor Billewicz untuk hipotiroid',sub:'Pilih ada atau tidak ada untuk setiap tanda.',items:[['Keringat berkurang',6,-2],['Kulit kering',3,-6],['Tidak tahan dingin',4,-5],['Berat badan naik atau menetap',1,-1],['Konstipasi',2,-2],['Suara serak',4,-6],['Kesemutan',5,-1],['Pendengaran berkurang',2,-1],['Gerakan lambat',11,-3],['Kulit kasar',7,-7],['Kulit dingin',3,-2],['Bengkak di sekitar mata',4,-6],['Denyut di bawah 60 kali/menit',4,-6],['Refleks Achilles lambat',15,-6]].map(x=>({l:x[0],o:[['Tidak ada',x[2]],['Ada',x[1]]]})),
 out:t=>RES(`Skor ${t>0?'+':''}${t}`,t>19?'bad':t>=-24?'warn':'',t>19?'Mendukung hipotiroid. Konfirmasi dengan TSH dan T4 bebas.':t>=-24?'Meragukan. Periksa TSH.':'Mendukung eutiroid.')+note('Bobot beberapa butir pada panduan TB Indonesia sedikit berbeda dari artikel asli tahun 1969. Skor ini tidak menggantikan TSH.')};
VIZ.billewicz=scaleViz('billewicz');
PROC.billewicz=['Tanyakan gejala selama beberapa bulan terakhir.','Periksa kulit, wajah, denyut, kecepatan gerak, dan refleks Achilles.','Jumlahkan nilai positif dan negatif.','Konfirmasi dengan TSH.'];
REFX.billewicz=['Billewicz WZ, Chapman RS, Crooks J, et al. Statistical methods applied to the diagnosis of hypothyroidism. Q J Med 1969;38:255-266.'];

const VIZGRP=[
 ['Faal paru dan uji latih',[['pneumo','Nilai prediksi Pneumobile','g3-s6','FVC, FEV1, rasio, dan APE orang Indonesia'],['spiro','Interpretasi spirometri','g5-s1','Pola dan derajat menurut beberapa sistem'],['bd','Uji bronkodilator','g6-s1','Kriteria 2005 dan 2022'],['dlco','Koreksi DLCO','g7-s4','Koreksi hemoglobin'],['sixmwt','Uji jalan 6 menit','g8-s2','Prediksi Indonesia dan Enright'],['karvonen','Target denyut latihan','g17-s7','Metode Karvonen'],['ppo','ppoFEV1 dan ppoDLCO','g9-s4','Kelayakan reseksi paru'],['stopbang','STOP-Bang','g8-s5','Risiko sleep apnea'],['ess','Epworth Sleepiness Scale','g8-s5','Kantuk siang hari']]],
 ['Gas darah dan elektrolit',[['bga','Pembacaan gas darah','g13-s1','Kompensasi, anion gap, delta, A-a, dan P/F'],['osm','Osmolal gap','g13-s5','Osmolalitas dan tonisitas'],['na','Koreksi natrium','g15-s5','NaCl 3% dan defisit air']]],
 ['PPOK',[['gold','GOLD dan kelompok ABE','g17-s3','Batas 2023 dan 2026'],['bode','Indeks BODE','g17-s7','Prognosis PPOK']]],
 ['Tuberkulosis',[['tst','Uji tuberkulin','g19-s2','Batas 5, 10, dan 15 mm'],['kdt','Dosis OAT','g20-s5','TB SO, monoresisten isoniazid, dan TB RO'],['qtcf','QTcF','g22-s4','Keamanan obat TB RO'],['cg','Klirens kreatinin','g22-s7','Penyesuaian dosis OAT'],['billewicz','Skor Billewicz','g22-s9','Kecurigaan hipotiroid']]]];
