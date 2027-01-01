// Menguji syarat pemasangan dan pemakaian luring aplikasi di docs/. Jalankan: node uji/pwa.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.resolve(__dirname,'../docs'),T={html:'text/html',js:'text/javascript',png:'image/png',webmanifest:'application/manifest+json'};
// Sub-folder meniru alamat GitHub Pages: /modul-respirasi/
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0].replace('/modul-respirasi/','')||'index.html',f=path.join(D,u);
  if(!q.url.startsWith('/modul-respirasi/')||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]});r.end(fs.readFileSync(f));});
s.listen(0,async()=>{let b;try{const U=`http://localhost:${s.address().port}/modul-respirasi/`;b=await chromium.launch();
  const c=await b.newContext({viewport:{width:412,height:915}}),p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  const cdp=await c.newCDPSession(p);
  const m=await cdp.send('Page.getAppManifest');assert.deepStrictEqual(m.errors,[]);
  const k=(await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x=>x.errorId!=='in-incognito');assert.deepStrictEqual(k,[]);
  s.close();s.closeAllConnections();   // server mati = tanpa internet
  await p.goto(U+'#/viz?c=bga');await p.reload();assert.match(await p.locator('.viz .calcres').innerText(),/Asidosis metabolik/);
  await p.goto(U+'#/m/g17');await p.waitForTimeout(100);assert.match(await p.locator('#view').innerText(),/PPOK/);
  assert.deepStrictEqual(err,[]);console.log('PWA dapat dipasang dan berjalan tanpa internet');
}catch(e){console.error(e.message);process.exitCode=1;}finally{if(b)await b.close();s.close();}});
