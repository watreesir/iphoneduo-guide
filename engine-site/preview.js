// node preview.js — serves out/*.html with the local wallpapers (../walls) and the old site's public folder, then checks and screenshots all languages
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const E=__dirname+'/',W=process.env.WALLS||path.join(E,'..'),P=process.env.PUBLIC||'/home/user/iphoneduo-guide/public',S=process.env.SHOTS||path.join(E,'../shots');
const T={css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',png:'image/png',html:'text/html'};
const A=fs.existsSync(E+'assets.json')?Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(E+'assets.json'))).map(([k,v])=>[v,k])):{};
http.createServer((q,r)=>{let u=q.url.split('?')[0];u=A[u]?(A[u][0]=='/'?A[u]:'/'+A[u]):u;
 const f=/^\/(\w\w)\.html$/.test(u)?E+'out'+u:u=='/s.css'?E+'theme/style.css':u=='/s.js'?E+'theme/script.js':u.startsWith('/walls/')?W+u:P+u;
 fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(d)})}).listen(4100);
(async()=>{const b=await chromium.launch();
await Promise.all(['en','zh','es','ru','ko','ja'].map(async l=>{for(const w of [1440,1280,1100,768,390]){
 const p=await b.newPage({reducedMotion:'reduce',viewport:{width:w,height:w==390?844:900}});
 p.on('pageerror',e=>console.log(l,w,'ERR',e.message));p.on('response',r=>r.status()>399&&console.log(l,w,r.status(),r.url()));
 await p.goto(`http://localhost:4100/${l}.html`,{waitUntil:'domcontentloaded'});
 await p.evaluate(async()=>{for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
 const o=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,clip:[...document.querySelectorAll('.wall-item p,.header-inner,.duo-tools')].filter(e=>e.scrollWidth>e.clientWidth+1).length,sizes:new Set([...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())).map(e=>getComputedStyle(e).fontSize)).size}));
 if(o.over>0||o.clip||o.sizes>4)console.log(l,w,JSON.stringify(o));
 if(w==1440||w==390)await p.screenshot({path:`${S}/${l}-${w}.jpg`,type:'jpeg',fullPage:true});
 if(l=='en'||l=='zh')await p.locator('.walls').screenshot({path:`${S}/${l}-${w}-walls.jpg`,type:'jpeg'});
 if(l=='zh'&&(w==1440||w==390)){
  // every wallpaper: tap it, the phone must show it
  const n=await p.locator('.wall-item button').count();let ok=0;
  for(let i=0;i<n;i++){const x=p.locator('.wall-item button').nth(i);await x.click();ok+=await p.evaluate(a=>document.querySelector('.duo').style.getPropertyValue('--wall').includes(a),await x.getAttribute('data-inner'))}
  console.log(w,'tried on',ok,'/',n);
  await p.locator('.duo-fold input').evaluate((e)=>{e.value=0;e.dispatchEvent(new Event('input'))});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(900);await p.screenshot({path:`${S}/zh-${w}-folded.jpg`,type:'jpeg'})}
 await p.close()}}));
// downloads one by one: the browser drops clicks that come too fast
const d=await b.newPage({reducedMotion:'reduce'});let dl=0;d.on('download',async x=>{if(/^iphone-duo-.*(inner|outer)\.jpg$/.test(x.suggestedFilename())&&fs.statSync(await x.path()).size>3e5)dl++});
await d.goto('http://localhost:4100/zh.html',{waitUntil:'domcontentloaded'});const L=d.locator('.wall-item a'),c=await L.count();for(let i=0;i<c;i++){await L.nth(i).click();await d.waitForTimeout(400)}
console.log('downloads',dl,'/',c);await b.close();process.exit()})()
