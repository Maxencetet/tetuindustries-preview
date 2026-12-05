/* Tetu Industries — Épure : socle commun (menu, en-tête, apparitions). Aucun framework. */
(function (w, d) {
  'use strict';
  var h = d.documentElement;
  h.classList.add('js');
  /* Le boot inline de l'accueil pose .js-anim + un délai de secours : on le libère, rien ne dépend de cette classe. */
  if (w.__tiFallback) clearTimeout(w.__tiFallback);
  h.classList.remove('js-anim');

  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- En-tête : filet quand on a défilé ---- */
  var hd = d.querySelector('[data-hd]');
  if (hd) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return; ticking = true;
      w.requestAnimationFrame(function () { hd.classList.toggle('is-compact', w.scrollY > 8); ticking = false; });
    };
    w.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Menu mobile ---- */
  var burger = d.querySelector('.burger');
  var nav = d.getElementById('nav');
  if (burger && nav) {
    var label = burger.querySelector('[data-burger-label]');
    var setMenu = function (open, returnFocus) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Fermer' : 'Menu';
      nav.classList.toggle('is-open', open);
      h.classList.toggle('menu-open', open);
      if (open) { var a = nav.querySelector('a'); if (a) a.focus(); }
      else if (returnFocus) burger.focus();
    };
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (burger.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key === 'Tab') {
        var items = [burger].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var mq = w.matchMedia('(min-width: 1360px)');
    var onMq = function () { if (mq.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---- Apparitions : seuls les blocs SOUS la ligne de flottaison sont masqués, jamais le h1 ---- */
  if (!reduce && 'IntersectionObserver' in w) {
    var els = Array.prototype.slice.call(d.querySelectorAll('[data-reveal]'));
    var vh = w.innerHeight || 800;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('rv-in');
        el.classList.remove('rv-wait');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    els.forEach(function (el) {
      if (el.closest('h1') || el.matches('h1')) return;
      if (el.getBoundingClientRect().top > vh) { el.classList.add('rv-wait'); io.observe(el); }
    });
  }
})(window, document);
