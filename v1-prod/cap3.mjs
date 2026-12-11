// usage: node cap3.mjs jobs.json ; job={url,sel,out,zoom:{sel?,x,y,w,h,dsf},motion?:'reduce'|'no-preference',clipH?}
import { chromium } from 'playwright-core'; import fs from 'fs';
const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const B='http://127.0.0.1:8915';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const open=async(w,dsf,j)=>{const m=w===390;const ctx=await b.newContext({viewport:{width:w,height:m?844:900},deviceScaleFactor:dsf,isMobile:m,hasTouch:m,reducedMotion:j.motion||'reduce'});const p=await ctx.newPage();
 await p.goto(B+j.url,{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;for(let y=0;y<document.documentElement.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});await p.waitForTimeout(400);
 await p.evaluate(()=>{for(const el of document.querySelectorAll('body *')){if(getComputedStyle(el).position==='fixed'&&!el.closest('header'))el.style.setProperty('visibility','hidden','important')}});return [ctx,p]};
for(const j of jobs){
 for(const w of [1440,390]){const [ctx,p]=await open(w,1,j);
  const m=await p.evaluate((sel)=>{const e=document.querySelector(sel);const r=e.getBoundingClientRect();const ov=document.documentElement.scrollWidth-innerWidth;
   const wd=document.querySelector('.ft-word');let word=null;if(wd){const a=wd.getBoundingClientRect(),f=document.querySelector('footer.ft').getBoundingClientRect();word={L:Math.round(a.left),R:Math.round(a.right),T:Math.round(a.top-f.top),B:Math.round(a.bottom-f.top),fL:Math.round(f.left),fR:Math.round(f.right),fH:Math.round(f.height),scrollW:wd.scrollWidth,clientW:wd.clientWidth,fs:getComputedStyle(wd).fontSize}}
   return {h:Math.round(r.height),ov,word}},j.sel);
  const out=j.out.replace('{w}',w);
  if(j.clipH) await p.screenshot({path:out,fullPage:true,clip:{x:0,y:0,width:w,height:j.clipH[w]}}); else await p.locator(j.sel).first().screenshot({path:out});
  console.log(JSON.stringify({out,w,...m}));await ctx.close();}
 if(j.zoom){const z=j.zoom;const [ctx,p]=await open(z.vw||1440,z.dsf||3,j);const e=await p.locator(z.sel||j.sel).first();await e.scrollIntoViewIfNeeded();const bb=await e.boundingBox();
  await p.screenshot({path:j.out.replace('{w}','zoom'),clip:{x:bb.x+z.x,y:bb.y+z.y,width:z.w,height:z.h}});console.log(JSON.stringify({zoom:j.out.replace('{w}','zoom'),dsf:z.dsf}));await ctx.close();}
}
await b.close();
