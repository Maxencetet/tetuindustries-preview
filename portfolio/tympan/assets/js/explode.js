/* Tympan : vue éclatée pilotée par le scroll.
   - position: sticky (la page défile normalement, aucun scroll-jacking, aucun preventDefault) ;
   - le JS ne fait qu'écrire deux valeurs : --p (0 à 1, éclatement) et data-step (couche mise en avant) ;
   - le CSS anime transform + opacity à partir de --p ;
   - prefers-reduced-motion ou absence de JS : vue déployée statique, chapitres en liste (voir CSS). */
(function () {
  'use strict';
  var sec = document.querySelector('[data-explode]');
  if (!sec) return;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stage = sec.querySelector('.explode__stage');
  var chapters = Array.prototype.slice.call(sec.querySelectorAll('.chapter:not(.chapter--intro)'));
  var N = chapters.length;
  var INTRO = 0.28;            /* part du défilement consacrée à l'éclatement */
  var ticking = false, live = false;

  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function update() {
    ticking = false;
    var r = sec.getBoundingClientRect();
    var span = r.height - window.innerHeight;
    var t = span > 0 ? clamp(-r.top / span) : 0;
    var p = clamp(t / INTRO);
    var step = t < INTRO ? -1 : Math.min(N - 1, Math.floor((t - INTRO) / (1 - INTRO) * N));
    p = p * p * (3 - 2 * p);   /* lissage */
    stage.style.setProperty('--p', p.toFixed(3));
    if (stage.dataset.step !== String(step)) {
      stage.dataset.step = String(step);
      chapters.forEach(function (c, i) { c.classList.toggle('is-on', i === step); });
      sec.querySelector('.chapter--intro').classList.toggle('is-on', step === -1);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function start() {
    if (live) return; live = true;
    sec.classList.add('is-live');
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }
  function stop() {
    if (!live) return; live = false;
    sec.classList.remove('is-live');
    stage.style.removeProperty('--p'); delete stage.dataset.step;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  }
  function sync() { if (mq.matches) stop(); else start(); }
  sync();
  if (mq.addEventListener) mq.addEventListener('change', sync);
})();
