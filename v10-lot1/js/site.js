/* Tetu Industries v10 — téléphone-démo + apparition des sections. Sans librairie. */
(function () {
  'use strict';
  var doc = document;
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var aIO = 'IntersectionObserver' in window;

  /* 1. Apparition des sections hors premier écran (jamais le hero) */
  if (aIO && !reduit) {
    var rvs = doc.querySelectorAll('.rv');
    var hEcran = window.innerHeight;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    doc.documentElement.classList.add('js');
    rvs.forEach(function (el) {
      if (el.getBoundingClientRect().top < hEcran) el.classList.add('vu');
      else io.observe(el);
    });
  }

  /* 2. Démos : swipe natif (scroll-snap), numéros, légende.
     Deux blocs [data-demo] : téléphone (≥ 900 px) et cartes (< 900 px). */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-demo]'), initDemo);

  function initDemo(bloc) {
  var piste = bloc.querySelector('[data-piste]');
  if (!piste) return;
  var vues = Array.prototype.slice.call(piste.children);
  var nums = Array.prototype.slice.call(bloc.querySelectorAll('.nums button'));
  var nom = bloc.querySelector('.legende [data-nom]');
  var meca = bloc.querySelector('.legende [data-meca]');
  var ouvrir = bloc.querySelector('[data-ouvrir]');
  var web = bloc.querySelector('[data-web]');
  var actif = 0;

  function activer(i) {
    if (i === actif || i < 0 || i >= vues.length) return;
    actif = i;
    var v = vues[i];
    nums.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    var slug = v.getAttribute('data-slug');
    if (!slug) return;
    if (nom) nom.textContent = v.getAttribute('data-nom');
    if (meca) meca.textContent = v.getAttribute('data-meca');
    if (ouvrir) ouvrir.href = './demos/' + slug + '/index.html';
    if (web && web.offsetParent !== null) web.src = 'assets/demos/' + slug + '-desktop-720.webp';
  }

  function aller(i) {
    i = (i + vues.length) % vues.length;
    piste.scrollTo({ left: vues[i].offsetLeft - vues[0].offsetLeft, behavior: reduit ? 'auto' : 'smooth' });
    activer(i);
  }

  if (aIO) {
    var ioV = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.6) activer(vues.indexOf(e.target));
      });
    }, { root: piste, threshold: [0.6] });
    vues.forEach(function (v) { ioV.observe(v); });
  }

  nums.forEach(function (b, i) { b.addEventListener('click', function () { aller(i); }); });
  var prec = bloc.querySelector('[data-prec]');
  var suiv = bloc.querySelector('[data-suiv]');
  if (prec) prec.addEventListener('click', function () { aller(actif - 1); });
  if (suiv) suiv.addEventListener('click', function () { aller(actif + 1); });
  piste.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); aller(actif + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); aller(actif - 1); }
  });
  }
})();
