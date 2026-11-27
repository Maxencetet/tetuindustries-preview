/* v7b — scènes pilotées par le scroll, sans pin : sections hautes + position:sticky.
   Rail de projection (translateX), plaques qui pivotent, cartes de méthode qui s'empilent.
   Uniquement transform / opacity. Rien ne tourne si prefers-reduced-motion. */
(function () {
  var d = document, html = d.documentElement;
  if (!html.classList.contains('has-motion')) return;
  var W = 0, H = 0, wide = false;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* --- rail --- */
  var rail = d.querySelector('.rail'), track = rail && rail.querySelector('.rail-track');
  var docks = rail ? [].slice.call(rail.querySelectorAll('[data-dock]')) : [];
  var now = rail && rail.querySelector('[data-rail-now]'), hud = rail && rail.querySelector('.rail-hud');
  var dist = 0, centers = [], lastNow = -1;
  function measureRail() {
    if (!rail) return;
    if (!wide) { rail.style.removeProperty('--rail-h'); track.style.transform = ''; docks.forEach(function (k) { k.style.removeProperty('--d'); k.style.removeProperty('--a'); }); return; }
    track.style.transform = 'none';
    dist = Math.max(0, track.scrollWidth - W);
    rail.style.setProperty('--rail-h', (dist + H) + 'px');
    centers = docks.map(function (k) { return k.offsetLeft + k.offsetWidth / 2; });
  }
  function drawRail() {
    if (!rail || !wide) return;
    var r = rail.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    var p = clamp(-r.top / Math.max(1, rail.offsetHeight - H), 0, 1), x = -p * dist;
    track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    var best = 0, bd = 1e9;
    docks.forEach(function (k, i) {
      var c = centers[i] + x - W * .46, n = clamp(c / (W * .7), -1, 1);
      k.style.setProperty('--d', n.toFixed(3)); k.style.setProperty('--a', Math.abs(n).toFixed(3));
      if (Math.abs(c) < bd) { bd = Math.abs(c); best = i; }
    });
    if (now && best !== lastNow) { now.textContent = '0' + (best + 1); lastNow = best; }
    if (hud) hud.style.setProperty('--rp', p.toFixed(3));
  }
  // clavier : un lien focalisé dans le rail ramène le scroll à son projet
  if (rail) rail.addEventListener('focusin', function (e) {
    if (!wide) return;
    var k = e.target.closest('[data-dock], .rail-outro, .rail-intro'); if (!k) return;
    var c = k.offsetLeft + k.offsetWidth / 2 - W / 2, p = clamp(c / Math.max(1, dist), 0, 1);
    var top = rail.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + p * (rail.offsetHeight - H));
  });

  /* --- plaques --- */
  var plates = d.querySelector('.plates');
  var pl = plates ? [].slice.call(plates.querySelectorAll('[data-plate]')) : [];
  var caps = plates ? [].slice.call(plates.querySelectorAll('.cap')) : [];
  var lastCap = 0;
  pl.forEach(function (p, i) { p.style.zIndex = String(10 - i); });
  function drawPlates() {
    if (!plates) return;
    var r = plates.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    var t = clamp(-r.top / Math.max(1, plates.offsetHeight - H), 0, 1);
    var act = t * (pl.length - .6);
    pl.forEach(function (p, i) {
      var dd = i - act, tf, op = 1, rk = 0;
      if (dd >= 0) {
        var k = Math.min(dd, 3);
        tf = 'translate3d(' + (k * 4.5) + '%,' + (-k * 6) + '%,' + (-k * 70) + 'px) rotateY(' + (-k * 4) + 'deg) rotateZ(' + (k * 1.2) + 'deg)';
      } else {
        var u = Math.min(-dd, 1.2);
        tf = 'translate3d(' + (u * 14) + '%,' + (u * 62) + '%,' + (u * 40) + 'px) rotateZ(' + (u * 9) + 'deg) rotateX(' + (-u * 38) + 'deg)';
        op = clamp(1 - u * 2.2, 0, 1); rk = u;
      }
      p.style.transform = tf; p.style.opacity = op.toFixed(3); p.style.setProperty('--r', rk.toFixed(3));
    });
    var c = clamp(Math.round(act), 0, caps.length - 1);
    if (c !== lastCap) { caps[lastCap].classList.remove('is-on'); caps[c].classList.add('is-on'); lastCap = c; }
  }

  /* --- méthode : la carte recouverte recule --- */
  var steps = [].slice.call(d.querySelectorAll('.step'));
  function drawSteps() {
    if (!steps.length) return;
    var tops = steps.map(function (s) { return s.getBoundingClientRect().top; });
    steps.forEach(function (s, i) {
      var nx = tops[i + 1], sc = 1;
      if (nx !== undefined) { var cover = clamp((tops[i] + s.offsetHeight - nx) / s.offsetHeight, 0, 1); sc = 1 - cover * .06; }
      s.style.setProperty('--sc', sc.toFixed(4));
    });
  }

  /* --- guillemet de l'avis : parallaxe légère --- */
  var q = d.querySelector('.review-q');
  function drawQ() { if (!q) return; var r = q.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; q.style.transform = 'translate3d(0,' + ((r.top - H / 2) * -.12).toFixed(1) + 'px,0)'; }

  var ticking = false;
  function frame() { ticking = false; drawRail(); drawPlates(); drawSteps(); drawQ(); }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function resize() { W = window.innerWidth; H = window.innerHeight; wide = window.matchMedia('(min-width:900px)').matches; measureRail(); frame(); }
  resize();
  window.addEventListener('scroll', req, {passive: true});
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
  window.addEventListener('load', resize);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(resize);
})();
