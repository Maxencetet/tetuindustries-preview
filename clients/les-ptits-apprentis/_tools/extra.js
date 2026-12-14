const p=require('puppeteer-core');const path=require('path');const root=path.resolve(__dirname,'..');
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
async function go(url,w,h,m,fn,out){const pg=await b.newPage();await pg.setViewport({width:w,height:h,deviceScaleFactor:m?2:1,isMobile:m,hasTouch:m});await pg.goto('file://'+root+'/'+url);await new Promise(r=>setTimeout(r,1500));await pg.evaluate(()=>window.__revealAll&&window.__revealAll());if(fn)await fn(pg);await new Promise(r=>setTimeout(r,900));await pg.screenshot({path:root+'/captures/'+out});await pg.close()}
await go('index.html',1440,900,false,null,'accueil-ecran-desktop.png');
await go('index.html',390,844,true,null,'accueil-ecran-mobile.png');
await go('collection.html',390,844,true,async pg=>{await pg.click('[data-open-filters]');await pg.evaluate(()=>document.querySelector('input[value="5-6"]').click())},'collection-filtres-mobile.png');
await go('collection.html?age=5-6',1440,900,false,null,'collection-filtre-5-6-desktop.png');
await go('produit.html',1440,900,false,async pg=>{await pg.click('.vnav.next');await pg.evaluate(()=>document.querySelector('input[value="cl"]').click())},'produit-feuilletage-desktop.png');
await go('produit.html',1440,900,false,async pg=>{await pg.click('[data-add="drawer"]')},'tiroir-panier-desktop.png');
await b.close()})();
