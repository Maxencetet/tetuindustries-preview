/* Tetu Industries — Direction B « Journal » — moteur de mouvement léger.
   IntersectionObserver + classes CSS ; transform / opacity / clip-path seulement.
   Sans JS ou avec prefers-reduced-motion : tout est visible, rien ne bouge. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduit = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduit || !('IntersectionObserver' in w)) return;

  /* 1. Entrées : seuls les éléments hors écran au chargement passent en attente. */
  var cibles = d.querySelectorAll('[data-r], .masque');
  var h = w.innerHeight || d.documentElement.clientHeight;
  var io = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.remove('est-attente');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

  Array.prototype.forEach.call(cibles, function (el) {
    if (el.closest('h1') || el.matches('h1')) return; /* le h1 n'est jamais masqué */
    var r = el.getBoundingClientRect();
    if (r.top > h * 0.92) {
      el.classList.add('est-attente');
      io.observe(el);
    }
  });

  /* 2. Filet de lecture (barre de 3 px en haut), rAF, transform seulement. */
  var barre = d.querySelector('.lecture');
  if (barre) {
    var prevu = false;
    var maj = function () {
      prevu = false;
      var max = d.documentElement.scrollHeight - w.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, w.scrollY / max)) : 0;
      barre.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    w.addEventListener('scroll', function () {
      if (!prevu) { prevu = true; w.requestAnimationFrame(maj); }
    }, { passive: true });
    maj();
  }
})();

/* Menu mobile (details/summary natif) : se ferme après un clic sur un lien
   ou sur Échap. Fonctionne aussi sans ce script. */
(function () {
  'use strict';
  var menu = document.querySelector('details.menu');
  if (!menu) return;
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) menu.removeAttribute('open');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.hasAttribute('open')) {
      menu.removeAttribute('open');
      menu.querySelector('summary').focus();
    }
  });
})();
