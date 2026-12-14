const p=require('puppeteer-core');const path=require('path');
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const pg=await b.newPage();await pg.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await pg.goto('file://'+path.resolve(__dirname,'..')+'/'+process.argv[2]+'.html');await new Promise(r=>setTimeout(r,800));
console.log(await pg.evaluate(()=>{const o=[];document.querySelectorAll('body *').forEach(e=>{if(e.closest('.mnav,.cdrawer,.filters,.toast'))return;const r=e.getBoundingClientRect();if(r.right>391&&r.width>0)o.push(e.tagName+'.'+e.className+' '+Math.round(r.right))});return innerWidth+' '+document.documentElement.scrollWidth+'\n'+o.slice(0,12).join('\n')}));await b.close()})();
