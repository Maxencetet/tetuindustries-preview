/* Les P'tits Apprentis — maquette v2 : données d'exemple, rendu SVG, panier, filtres, aperçu */
(function(){
"use strict";
document.documentElement.classList.add("js");
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var EUR=function(n){return n.toFixed(2).replace(".",",").replace(",00","")+" €"};
var NS="http://www.w3.org/2000/svg";

var AGES={"3-4":{l:"3-4 ans",c:"#F2C14E",s:"#FBEBBE",d:"#8A5F00"},"5-6":{l:"5-6 ans",c:"#6FB297",s:"#D9EDE3",d:"#245C45"},"7-8":{l:"7-8 ans",c:"#7FAEE0",s:"#DDEAF8",d:"#244F86"},"9-10":{l:"9-10 ans",c:"#EE8A6B",s:"#FADCD0",d:"#8E2F18"}};
var THEMES={graphisme:"Graphisme",lecture:"Lecture",maths:"Maths",logique:"Logique",sciences:"Sciences"};
/* Exemples : titres, pages et prix sont des placeholders */
var P=[
{id:"premiers-graphismes",t:"Mes premiers graphismes",age:"3-4",th:"graphisme",use:"both",pages:24,price:6.9,cl:14.9,d:"Lignes, vagues, boucles et ponts : un cahier d'ateliers pour apprendre à tenir le crayon avec plaisir, à son rythme."},
{id:"formes-couleurs",t:"Formes et couleurs en jeux",age:"3-4",th:"logique",use:"both",pages:20,price:5.9,cl:12.9,d:"Trier, associer, repérer : des jeux de tri à découper pour reconnaître les formes et les couleurs."},
{id:"je-dechiffre",t:"Je déchiffre mes premières syllabes",age:"5-6",th:"lecture",use:"both",pages:32,price:8.9,cl:18.9,d:"Du son à la syllabe, de la syllabe au mot : un parcours progressif avec cartes à manipuler."},
{id:"compter-20",t:"Compter jusqu'à 20",age:"5-6",th:"maths",use:"both",pages:28,price:7.9,cl:16.9,d:"Dénombrer, comparer, décomposer avec des collections à colorier et des jeux de cartes."},
{id:"oie-lettres",t:"Le jeu de l'oie des lettres",age:"5-6",th:"lecture",use:"maison",pages:12,price:6.9,cl:14.9,d:"Un plateau de jeu à imprimer pour retrouver les lettres et les sons en famille."},
{id:"additions-jeux",t:"Additions en jeux",age:"7-8",th:"maths",use:"both",pages:30,price:8.9,cl:18.9,d:"Dominos, bingo et défis chronométrés pour rendre le calcul mental évident."},
{id:"histoires-courtes",t:"Histoires courtes à comprendre",age:"7-8",th:"lecture",use:"classe",pages:36,price:9.9,cl:19.9,d:"Des textes courts suivis de questions pour lire, comprendre et raconter."},
{id:"petits-explorateurs",t:"Petits explorateurs du vivant",age:"7-8",th:"sciences",use:"both",pages:26,price:8.9,cl:17.9,d:"Observer, classer, dessiner : des fiches d'exploration pour comprendre le monde vivant."},
{id:"missions-logique",t:"Missions logique",age:"9-10",th:"logique",use:"both",pages:30,price:8.9,cl:17.9,d:"Énigmes, suites et labyrinthes : des missions à résoudre seul ou en équipe."},
{id:"tables-jeux",t:"Les tables en jeux",age:"9-10",th:"maths",use:"classe",pages:34,price:9.9,cl:19.9,d:"Multiplications à apprivoiser avec des jeux de cartes et des défis par niveaux."}
];
var PACK={id:"pack-decouverte",t:"Pack découverte",age:"all",th:"pack",use:"both",pages:36,price:14.9,cl:29.9,d:"Quatre mini-ateliers, un par tranche d'âge, pour essayer l'univers avant de choisir."};
var ALL=P.concat([PACK]);
function byId(id){return ALL.filter(function(p){return p.id===id})[0]}

/* ---------- illustrations ---------- */
var p_=0;function motif(th,col,dk,seed){p_=seed||0;
  var s="";
  if(th==="graphisme"){
    s+='<path d="M30 140 q20 -40 40 0 t40 0 t40 0 t40 0" fill="none" stroke="'+dk+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>';
    s+='<path d="M30 190 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30" fill="none" stroke="'+dk+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>';
    s+='<path d="M34 240 c30 -50 60 50 90 0 s60 50 90 0" fill="none" stroke="'+dk+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>';
    s+='<circle cx="30" cy="140" r="7" fill="'+col+'"/><circle cx="30" cy="190" r="7" fill="'+col+'"/><circle cx="34" cy="240" r="7" fill="'+col+'"/>';
  }else if(th==="lecture"){
    (function(){var S=[["ma","pi","lo"],["ra","du","mi"],["ba","fo","ne"]];return S[(p_||0)%3]})().forEach(function(t,i){s+='<rect x="'+(30+i*80)+'" y="130" width="68" height="78" rx="12" fill="#fff" stroke="'+dk+'" stroke-width="3"/><rect x="'+(30+i*80)+'" y="130" width="68" height="12" rx="6" fill="'+col+'"/><text x="'+(64+i*80)+'" y="186" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="34" fill="'+dk+'">'+t+'</text>'});
    s+='<path d="M64 224 q30 22 64 0 M144 224 q30 22 64 0" fill="none" stroke="'+dk+'" stroke-width="3" stroke-linecap="round"/>';
  }else if(th==="maths"){
    for(var r=0;r<2;r++)for(var c=0;c<5;c++){s+='<rect x="'+(30+c*42)+'" y="'+(130+r*42)+'" width="42" height="42" fill="#fff" stroke="'+dk+'" stroke-width="2.5"/>';if(r*5+c<(p_%6)+3)s+='<circle cx="'+(51+c*42)+'" cy="'+(151+r*42)+'" r="13" fill="'+col+'"/>'}
    s+='<text x="150" y="258" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="34" fill="'+dk+'">'+((p_%6)+3)+' + '+(10-((p_%6)+3))+' = 10</text>';
  }else if(th==="logique"){
    s+='<rect x="30" y="126" width="240" height="140" rx="14" fill="#fff" stroke="'+dk+'" stroke-width="3"/>';
    s+='<circle cx="80" cy="170" r="24" fill="'+col+'"/><rect x="126" y="148" width="44" height="44" rx="6" fill="'+dk+'"/><path d="M226 148 l26 44 h-52z" fill="'+col+'"/>';
    s+='<circle cx="80" cy="236" r="12" fill="'+dk+'"/><rect x="138" y="224" width="24" height="24" rx="4" fill="'+col+'"/><path d="M226 224 l14 24 h-28z" fill="none" stroke="'+dk+'" stroke-width="3" stroke-dasharray="4 5"/>';
  }else if(th==="sciences"){
    s+='<path d="M150 266 V160" stroke="'+dk+'" stroke-width="5" stroke-linecap="round"/>';
    s+='<path d="M150 200 c-60 -6 -86 -40 -90 -66 c50 -4 86 20 90 66z" fill="'+col+'" stroke="'+dk+'" stroke-width="3"/>';
    s+='<path d="M150 180 c60 -6 86 -40 90 -66 c-50 -4 -86 20 -90 66z" fill="#fff" stroke="'+dk+'" stroke-width="3"/>';
    s+='<circle cx="210" cy="240" r="16" fill="'+col+'"/><circle cx="90" cy="244" r="10" fill="#fff" stroke="'+dk+'" stroke-width="3"/>';
  }else{ /* pack */
    s+='<rect x="40" y="130" width="90" height="110" rx="10" fill="#F2C14E" transform="rotate(-8 85 185)"/><rect x="110" y="120" width="90" height="110" rx="10" fill="#6FB297" transform="rotate(3 155 175)"/><rect x="160" y="136" width="90" height="110" rx="10" fill="#7FAEE0" transform="rotate(10 205 190)"/>';
  }
  return s;
}
function cover(p){
  var a=AGES[p.age]||{l:"3 à 10 ans",c:"#F2C14E",s:"#FBEBBE",d:"#1D2A4A"};
  var col=a.c,bg=a.s,dk=p.age==="all"?"#1D2A4A":a.d;
  var words=p.t.split(" "),lines=[""],i;
  words.forEach(function(w){if((lines[lines.length-1]+" "+w).trim().length>17&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=(lines[lines.length-1]+" "+w).trim()});
  lines=lines.slice(0,3);
  var ttl=lines.map(function(l,k){return '<text x="30" y="'+(88+k*28)+'" font-family="Fraunces,serif" font-weight="700" font-size="25" fill="#1D2A4A">'+esc(l)+'</text>'}).join("");
  return '<svg viewBox="0 0 300 400" role="img" aria-label="Couverture : '+esc(p.t)+'" xmlns="'+NS+'"><rect width="300" height="400" fill="'+bg+'"/><circle cx="270" cy="20" r="80" fill="'+col+'" opacity=".35"/>'+
  '<rect x="30" y="30" width="'+(a.l.length*8.4+26)+'" height="26" rx="13" fill="#1D2A4A"/><text x="43" y="48" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="12.5" fill="#fff">'+a.l+'</text>'+ttl+
  '<g transform="translate(0 26)">'+motif(p.th,col,dk,p.pages)+'</g>'+
  '<text x="30" y="378" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="10" letter-spacing="1.6" fill="'+dk+'">LES P’TITS APPRENTIS · PDF A4</text></svg>';
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
/* pages intérieures (aperçu) */
function inner(p,n){
  var a=AGES[p.age]||{c:"#F2C14E",s:"#FBEBBE",d:"#1D2A4A"},col=a.c,bg=a.s,dk=p.age==="all"?"#1D2A4A":a.d;
  var head='<rect width="210" height="297" fill="#fff"/><rect width="210" height="34" fill="'+bg+'"/><text x="14" y="22" font-family="Fraunces,serif" font-weight="700" font-size="11.5" fill="#1D2A4A">'+esc(p.t.length>27?p.t.slice(0,25)+"…":p.t)+'</text><circle cx="190" cy="17" r="8" fill="'+col+'"/>';
  var body="",k,j;
  var v=n%4;
  if(v===0){ /* consigne + exercice */
    body+='<text x="14" y="58" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="9" fill="#46526F">Atelier '+(n+1)+' · Suis le chemin avec ton crayon</text>';
    body+='<path d="M20 100 q30 -40 60 0 t60 0 t60 0" fill="none" stroke="'+dk+'" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M20 150 l25 -30 l25 30 l25 -30 l25 30 l25 -30 l25 30" fill="none" stroke="'+dk+'" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M20 210 c40 -50 70 50 110 0 s40 40 60 0" fill="none" stroke="'+dk+'" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>';
  }else if(v===1){ /* grille de jeu */
    body+='<text x="14" y="58" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="9" fill="#46526F">Colorie les cases qui répondent à la consigne</text>';
    for(k=0;k<5;k++)for(j=0;j<4;j++){body+='<rect x="'+(24+j*42)+'" y="'+(70+k*40)+'" width="36" height="36" rx="7" fill="'+((k+j)%3===0?col:"#fff")+'" stroke="'+dk+'" stroke-width="1.6"/>'}
    body+='<rect x="14" y="296" width="0" height="0"/>';
  }else if(v===2){ /* cartes à découper */
    body+='<text x="14" y="58" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="9" fill="#46526F">Découpe les cartes et associe-les</text>';
    for(k=0;k<3;k++)for(j=0;j<2;j++){body+='<rect x="'+(18+j*92)+'" y="'+(72+k*70)+'" width="84" height="60" rx="9" fill="#fff" stroke="'+dk+'" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="'+(60+j*92)+'" cy="'+(102+k*70)+'" r="'+(10+((k+j)%3)*3)+'" fill="'+col+'"/>'}
  }else{ /* consignes parents */
    body+='<text x="14" y="58" font-family="Fraunces,serif" font-weight="650" font-size="14" fill="#1D2A4A">Conseils pour l’adulte</text>';
    for(k=0;k<7;k++)body+='<rect x="14" y="'+(78+k*20)+'" width="'+(150+((k*37)%40))+'" height="6" rx="3" fill="#E6DCC7"/>';
    body+='<rect x="14" y="230" width="182" height="40" rx="10" fill="'+bg+'"/><text x="26" y="254" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="9" fill="'+dk+'">À imprimer en A4 · couleur ou noir et blanc</text>';
  }
  return '<svg viewBox="0 0 210 297" xmlns="'+NS+'" role="img" aria-label="Page '+(n+1)+' de l’aperçu">'+head+body+'<text x="105" y="288" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-size="7" font-weight="700" fill="#8D93A8">Les P’tits Apprentis · page '+(n+2)+'</text></svg>';
}
window.PA={cover:cover,inner:inner};

/* ---------- panier ---------- */
var KEY="pa_cart_v2";
function load(){try{var c=JSON.parse(sessionStorage.getItem(KEY));if(c&&c.length)return c}catch(e){}return [{id:"je-dechiffre",lic:"fam"}]}
var cart=load();
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
function unit(l){var p=byId(l.id);return l.lic==="cl"?p.cl:p.price}
function total(){return cart.reduce(function(s,l){return s+unit(l)},0)}
function lineHTML(l,idx,full){
  var p=byId(l.id),lic=l.lic==="cl"?"Licence classe":"Licence familiale";
  return '<div class="line"><a class="th" href="produit.html?id='+p.id+'" aria-hidden="true" tabindex="-1">'+cover(p)+'</a><div><h3><a href="produit.html?id='+p.id+'">'+esc(p.t)+'</a></h3><div class="sub">'+(AGES[p.age]?AGES[p.age].l:"3 à 10 ans")+' · PDF · '+p.pages+' pages</div><div class="ctrl"><div class="seg" role="group" aria-label="Licence"><button data-i="'+idx+'" data-lic="fam" aria-pressed="'+(l.lic!=="cl")+'">Familiale</button><button data-i="'+idx+'" data-lic="cl" aria-pressed="'+(l.lic==="cl")+'">Classe</button></div><button class="rm" data-rm="'+idx+'">Retirer</button></div></div><div class="lp" aria-label="'+lic+'">'+EUR(unit(l))+'</div></div>';
}
function renderCart(){
  var n=cart.length;
  $$(".badge").forEach(function(b){b.textContent=n;b.dataset.n=n});
  var drawerBody=$("#cd-body"),page=$("#cart-lines");
  var html=n?cart.map(function(l,i){return lineHTML(l,i)}).join(""):'<div class="cart-empty"><h2>Votre panier est vide</h2><p>Choisissez un âge pour trouver un premier atelier.</p><p style="margin-top:18px"><a class="btn btn-primary" href="collection.html">Voir la boutique</a></p></div>';
  if(drawerBody)drawerBody.innerHTML=html;
  if(page)page.innerHTML=html;
  $$("[data-total]").forEach(function(e){e.textContent=EUR(total())});
  $$("[data-count]").forEach(function(e){e.textContent=n+(n>1?" articles":" article")});
  var pk=$("#promo");if(pk){var has=cart.some(function(l){return l.id==="pack-decouverte"});pk.hidden=has||!n}
  var pay=$("#pay-box");if(pay)pay.hidden=!n;
}
function add(id,lic){
  var ex=cart.filter(function(l){return l.id===id})[0];
  if(ex)ex.lic=lic;else cart.push({id:id,lic:lic});
  save();renderCart();
}
document.addEventListener("click",function(e){
  var t=e.target.closest("[data-lic],[data-rm],[data-add-pack]");if(!t)return;
  if(t.dataset.lic!==undefined&&t.dataset.i!==undefined){cart[+t.dataset.i].lic=t.dataset.lic}
  else if(t.dataset.rm!==undefined){cart.splice(+t.dataset.rm,1)}
  else if(t.hasAttribute("data-add-pack")){cart.push({id:"pack-decouverte",lic:"fam"})}
  save();renderCart();
});
/* tiroir panier + menu */
var bg=$(".drawer-bg"),cd=$("#cdrawer"),mn=$(".mnav"),flt=$(".filters");
function closeAll(){[cd,mn,flt].forEach(function(x){x&&x.classList.remove("on")});bg&&bg.classList.remove("on");document.body.style.overflow=""}
function open(el){closeAll();el.classList.add("on");bg.classList.add("on");document.body.style.overflow="hidden"}
$$("[data-open-cart]").forEach(function(b){b.addEventListener("click",function(e){if(cd){e.preventDefault();open(cd)}})});
$$("[data-open-menu]").forEach(function(b){b.addEventListener("click",function(){open(mn)})});
$$("[data-open-filters]").forEach(function(b){b.addEventListener("click",function(){open(flt)})});
$$("[data-close]").forEach(function(b){b.addEventListener("click",closeAll)});
bg&&bg.addEventListener("click",closeAll);
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
var toastT;function toast(m){var t=$("#toast");if(!t)return;t.querySelector("span").textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("on")},2600)}
var hdr=$(".hdr");function sc(){hdr&&hdr.classList.toggle("scrolled",window.scrollY>8)}sc();window.addEventListener("scroll",sc,{passive:true});

/* ---------- couvertures statiques (data-cover, data-inner) ---------- */
$$("[data-cover]").forEach(function(e){var p=byId(e.dataset.cover);if(p)e.innerHTML=cover(p)});
$$("[data-inner]").forEach(function(e){var a=e.dataset.inner.split(":");var p=byId(a[0]);if(p)e.innerHTML=inner(p,+a[1])});

/* ---------- collection ---------- */
var grid=$("#grid");
if(grid){
  var st={age:[],th:[],use:[],sort:"pop"};
  var qs=new URLSearchParams(location.search);
  if(qs.get("age"))st.age=[qs.get("age")];if(qs.get("usage"))st.use=[qs.get("usage")];if(qs.get("theme"))st.th=[qs.get("theme")];
  $$(".filters input").forEach(function(i){i.checked=st[i.name]&&st[i.name].indexOf(i.value)>-1;i.addEventListener("change",function(){st[i.name]=$$('.filters input[name="'+i.name+'"]:checked').map(function(x){return x.value});draw()})});
  $("#sort").addEventListener("change",function(e){st.sort=e.target.value;draw()});
  var reset=function(){st.age=[];st.th=[];st.use=[];$$(".filters input").forEach(function(i){i.checked=false});draw()};
  $$("[data-reset]").forEach(function(b){b.addEventListener("click",reset)});
  var draw=function(){
    var L=P.filter(function(p){
      return (!st.age.length||st.age.indexOf(p.age)>-1)&&(!st.th.length||st.th.indexOf(p.th)>-1)&&(!st.use.length||st.use.some(function(u){return p.use==="both"||p.use===u}));
    });
    if(st.sort==="asc")L.sort(function(a,b){return a.price-b.price});
    if(st.sort==="desc")L.sort(function(a,b){return b.price-a.price});
    if(st.sort==="age")L.sort(function(a,b){return Object.keys(AGES).indexOf(a.age)-Object.keys(AGES).indexOf(b.age)});
    grid.innerHTML=L.length?L.map(function(p){var a=AGES[p.age];
      return '<article class="card" style="--bg:'+a.s+'"><a href="produit.html?id='+p.id+'"><div class="cv">'+cover(p)+'<span class="tag-age"><i style="background:'+a.c+'"></i>'+a.l+'</span><span class="quick">Voir l’intérieur</span></div></a><div><h3><a href="produit.html?id='+p.id+'">'+esc(p.t)+'</a></h3><div class="meta"><span>'+THEMES[p.th]+' · '+p.pages+' pages</span><span class="price">'+EUR(p.price)+'</span></div></div></article>'}).join(""):'<div class="empty"><h3>Aucun atelier pour cette combinaison</h3><p style="margin:10px 0 20px">Essayez d’élargir un filtre.</p><button class="btn btn-ghost" data-reset>Tout afficher</button></div>';
    var ch=[];st.age.forEach(function(v){ch.push(["age",v,AGES[v].l])});st.th.forEach(function(v){ch.push(["th",v,THEMES[v]])});st.use.forEach(function(v){ch.push(["use",v,v==="maison"?"À la maison":"En classe"])});
    $("#chips").innerHTML=ch.map(function(c){return '<button data-k="'+c[0]+'" data-v="'+c[1]+'" aria-label="Retirer le filtre '+c[2]+'">'+c[2]+'</button>'}).join("");
    $$("[data-count-res]").forEach(function(e){e.textContent=L.length+(L.length>1?" ateliers":" atelier")});
    $$("#chips button").forEach(function(b){b.addEventListener("click",function(){st[b.dataset.k]=st[b.dataset.k].filter(function(x){return x!==b.dataset.v});$$('.filters input[value="'+b.dataset.v+'"]').forEach(function(i){i.checked=false});draw()})});
    $$("#grid [data-reset]").forEach(function(b){b.addEventListener("click",reset)});
  };
  draw();
}

/* ---------- produit ---------- */
var pr=$("#prod");
if(pr){
  var id=new URLSearchParams(location.search).get("id")||"je-dechiffre";var p=byId(id)||byId("je-dechiffre");
  var a=AGES[p.age]||{l:"3 à 10 ans",c:"#F2C14E",s:"#FBEBBE"};
  document.title=p.t+" — Les P’tits Apprentis";
  pr.style.setProperty("--bg",a.s);
  $("#p-title").textContent=p.t;$("#p-desc").textContent=p.d;$("#p-crumb").textContent=p.t;
  $("#p-pills").innerHTML='<span class="pill"><i style="background:'+a.c+'"></i>'+a.l+'</span><span class="pill">'+(THEMES[p.th]||"Pack")+'</span><span class="pill">'+(p.use==="both"?"Maison et classe":p.use==="maison"?"Maison":"Classe")+'</span>';
  $("#sp-pages").textContent=p.pages+" pages";
  var lic="fam";
  var sync=function(){var v=lic==="cl"?p.cl:p.price;$$("[data-pprice]").forEach(function(e){e.textContent=EUR(v)});$("#o-fam").textContent=EUR(p.price);$("#o-cl").textContent=EUR(p.cl)};
  $$('input[name="lic"]').forEach(function(i){i.addEventListener("change",function(){lic=i.value;sync()})});sync();
  var N=5,cur=0,vp=$("#vpage"),thumbs=$("#thumbs"),cnt=$("#vcount");
  var pageSVG=function(n){return n===0?cover(p):inner(p,n-1)};
  thumbs.innerHTML=[0,1,2,3,4].map(function(n){return '<button aria-label="Page '+(n+1)+'" aria-current="'+(n===0)+'" data-n="'+n+'">'+pageSVG(n)+'</button>'}).join("");
  var go=function(n){cur=(n+N)%N;vp.innerHTML=pageSVG(cur);vp.classList.remove("flip");void vp.offsetWidth;vp.classList.add("flip");cnt.textContent=(cur===0?"Couverture":"Page "+cur+" sur "+(N-1));$$("#thumbs button").forEach(function(b){b.setAttribute("aria-current",+b.dataset.n===cur)})};
  go(0);vp.classList.remove("flip");
  $(".vnav.prev").addEventListener("click",function(){go(cur-1)});$(".vnav.next").addEventListener("click",function(){go(cur+1)});
  thumbs.addEventListener("click",function(e){var b=e.target.closest("button");if(b)go(+b.dataset.n)});
  var sx=0;vp.parentNode.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});vp.parentNode.addEventListener("touchend",function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)go(cur+(d<0?1:-1))});
  $$("[data-add]").forEach(function(b){b.addEventListener("click",function(){add(p.id,lic);toast("Ajouté au panier");if(b.dataset.add==="now"){location.href="panier.html"}else if(cd){open(cd)}})});
  /* suggestions */
  var sg=$("#similar");if(sg){sg.innerHTML=P.filter(function(x){return x.id!==p.id}).sort(function(x,y){return (x.age===p.age?0:1)-(y.age===p.age?0:1)}).slice(0,4).map(function(x){var ax=AGES[x.age];return '<article class="card" style="--bg:'+ax.s+'"><a href="produit.html?id='+x.id+'"><div class="cv">'+cover(x)+'<span class="tag-age"><i style="background:'+ax.c+'"></i>'+ax.l+'</span></div></a><div><h3><a href="produit.html?id='+x.id+'">'+esc(x.t)+'</a></h3><div class="meta"><span>'+x.pages+' pages</span><span class="price">'+EUR(x.price)+'</span></div></div></article>'}).join("")}
}

renderCart();

/* ---------- animations ---------- */
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var rv=$$(".rv");
if(reduce||!("IntersectionObserver" in window)){rv.forEach(function(e){e.classList.add("in")})}
else{var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}})},{threshold:.12,rootMargin:"0px 0px -40px 0px"});rv.forEach(function(e,i){io.observe(e)});window.__revealAll=function(){rv.forEach(function(e){e.classList.add("in")})}}
var stage=$(".stage");
if(stage&&!reduce&&window.matchMedia("(hover:hover)").matches){stage.addEventListener("mousemove",function(e){var r=stage.getBoundingClientRect();stage.style.setProperty("--px",((e.clientX-r.left)/r.width-.5)*26+"px");stage.style.setProperty("--py",((e.clientY-r.top)/r.height-.5)*20+"px")})}

/* ---------- v3 : ambiance par âge, parent / enseignant, démo du tatouage ---------- */
var KEYS={"34":"3-4","56":"5-6","78":"7-8","910":"9-10"};
var INFO={
"34":{n:"Pioupiou",m:"Cui-cui ! On tient le crayon et on dessine des vagues ?",t:"Tenir le crayon, trier, reconnaître les formes",p:"3-4 ans"},
"56":{n:"Gaston",m:"Coa ! Des syllabes, des nombres… on joue ?",t:"Lire ses premiers mots et compter jusqu’à 20",p:"5-6 ans"},
"78":{n:"Nino",m:"Je lis, je compte, j’explore. Tu viens ?",t:"Comprendre des textes, calculer en jeux, explorer",p:"7-8 ans"},
"910":{n:"Roxane",m:"Une énigme ? Je trouve la solution avant toi !",t:"Raisonner, résoudre des énigmes, apprivoiser les tables",p:"9-10 ans"}};
var curAge="56",aud="parent";
try{curAge=sessionStorage.getItem("pa-age")||"56";aud=sessionStorage.getItem("pa-aud")||"parent"}catch(e){}
var qs3=new URLSearchParams(location.search);
var qa=qs3.get("age");if(qa&&INFO[qa.replace("-","")])curAge=qa.replace("-","");
var qaud=qs3.get("aud");if(qaud==="ens"||qaud==="parent")aud=qaud;
function pcard(p){var a=AGES[p.age]||AGES["5-6"];var pr=aud==="ens"?p.cl:p.price;var th=THEMES[p.th]||"Pack";return '<article class="card new" style="--bg:'+a.s+'"><a href="produit.html?id='+p.id+'"><div class="cv">'+cover(p)+'<span class="quick">Voir l’intérieur</span></div></a><div><h3><a href="produit.html?id='+p.id+'">'+esc(p.t)+'</a></h3><div class="meta"><span>'+th+' · '+p.pages+' pages</span><span class="price">'+EUR(pr)+'</span></div></div></article>'}
function applyAge(k){
  curAge=k;document.body.setAttribute("data-age",k);
  try{sessionStorage.setItem("pa-age",k)}catch(e){}
  $$(".agebtn").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.age===k?"true":"false")});
  $$(".mpose").forEach(function(m){m.classList.toggle("on",m.dataset.m===k)});
  $$(".ftr .fpeek use").forEach(function(u){u.setAttribute("href","#m"+k)});
  var I_=INFO[k],r=KEYS[k];
  var bn=$("#b-name");if(bn){bn.textContent=I_.n;$("#b-msg").textContent=I_.m;var bb=$("#bubble");bb.style.animation="none";void bb.offsetWidth;bb.style.animation=""}
  var lead=$("#h-lead");
  if(lead)lead.textContent=aud==="ens"?"Des fiches à photocopier et à projeter pour vos élèves de "+I_.p+" : "+I_.t.toLowerCase()+". Licence classe incluse.":"Des ateliers courts et clairs pour les "+I_.p+" : "+I_.t.toLowerCase()+". Téléchargés, imprimés, prêts en deux minutes.";
  var cta=$("#h-cta");if(cta){cta.textContent="Voir les ateliers "+I_.p;cta.href="collection.html?age="+r+(aud==="ens"?"&usage=classe":"")}
  var cb=$(".cover-behind div");if(cb){var fp=P.filter(function(x){return x.age===r})[0];if(fp)cb.innerHTML=cover(fp)}
  var g=$("#age-grid");
  if(g){
    var list=P.filter(function(x){return x.age===r});
    g.innerHTML=list.map(pcard).join("")+pcard(PACK);
    $("#ba-eye").textContent="Pour les "+I_.p;
    $("#ba-title").textContent="Les ateliers de "+I_.n;
    $("#ba-sub").textContent=I_.t+".";
    $("#ba-all").href="collection.html?age="+r;
    $("#lic-line").textContent=aud==="ens"?"Prix affichés : licence classe (photocopies et projection pour votre classe).":"Prix affichés : licence familiale (impression à la maison pour vos enfants).";
  }
}
function applyAud(a){aud=a;try{sessionStorage.setItem("pa-aud",a)}catch(e){}$$("[data-aud]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.aud===a?"true":"false")});applyAge(curAge)}
$$(".agebtn").forEach(function(b){b.addEventListener("click",function(){applyAge(b.dataset.age)})});
$$("[data-aud]").forEach(function(b){b.addEventListener("click",function(){applyAud(b.dataset.aud)})});
if(qa||sessionStorage.getItem("pa-age")||$(".agebtn"))applyAud(aud);

/* démo du tatouage */
var td=$(".tdoc");
if(td){
  var tp=byId(qs3.get("id")||td.dataset.pid)||byId("je-dechiffre");
  $("#t-art").innerHTML=inner(tp,2);
  var nm=$("#t-name"),ml=$("#t-mail"),tt=$("#t-text"),wmk=$("#t-wm"),pf=$(".pencil-fly"),timer=null;
  var full=function(){var n=nm.value.trim()||"Prénom Nom",m=ml.value.trim()||"e-mail";return "Fichier réservé à "+n+" · "+m+" · commande n° 2026-0042"};
  var typeIt=function(){
    var txt=full();clearInterval(timer);
    if(reduce){tt.textContent=txt;wmk.classList.add("done");return}
    var i=0;wmk.classList.remove("done");pf.classList.add("on");
    timer=setInterval(function(){i++;tt.textContent=txt.slice(0,i);var w=wmk.getBoundingClientRect().width;pf.style.left=Math.min(w-30,10+i*(w-50)/txt.length)+"px";
      if(i>=txt.length){clearInterval(timer);wmk.classList.add("done");pf.classList.remove("on")}},26)};
  var live=function(){clearInterval(timer);pf.classList.remove("on");wmk.classList.add("done");tt.textContent=full()};
  nm.addEventListener("input",live);ml.addEventListener("input",live);
  $("#t-go").addEventListener("click",function(){if(!nm.value)nm.value="Camille Martin";if(!ml.value)ml.value="camille@exemple.fr";typeIt()});
  tt.textContent=full();
  var seen=false;var first=function(){if(seen)return;seen=true;nm.value="Camille Martin";ml.value="camille@exemple.fr";typeIt()};
  if("IntersectionObserver" in window){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){first();o.disconnect()}},{threshold:.5}).observe(td)}else first();
  window.__tattoo=first;
}
})();
