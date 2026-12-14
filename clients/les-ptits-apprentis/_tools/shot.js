const p=require('puppeteer-core');const path=require('path');
const root=path.resolve(__dirname,'..');
const pages=process.argv[2]?process.argv[2].split(','):['index','collection','produit','a-propos','panier'];
const extra=process.argv[3]||'';
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const res=[];
for(const [tag,w,h,m] of [['desktop',1440,900,false],['mobile',390,844,true]]){
 for(const n of pages){
  const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',c=>{if(c.type()==='error')errs.push(c.text())});
  await pg.setViewport({width:w,height:h,deviceScaleFactor:m?2:1,isMobile:m,hasTouch:m});
  await pg.goto('file://'+root+'/'+n+'.html'+extra,{waitUntil:'load'});
  await new Promise(r=>setTimeout(r,1500));
  await pg.evaluate(()=>window.__revealAll&&window.__revealAll());
  await new Promise(r=>setTimeout(r,1100));
  const o=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));
  res.push(`${n} ${tag} scrollWidth=${o.sw} innerWidth=${o.iw} ${o.sw<=o.iw?'OK':'DEBORDE'} ${errs.join('|')}`);
  await pg.addStyleTag({content:'.stickybar{display:none!important}'});await pg.screenshot({path:`${root}/captures/${n}-${tag}.png`,fullPage:true});
  await pg.close();
 }}
console.log(res.join('\n'));await b.close()})();
