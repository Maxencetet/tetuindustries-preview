/* Tetu Industries — Épure : scènes de l'accueil (GSAP + ScrollTrigger, transforms/opacity uniquement).
   Sans GSAP ou en mouvement réduit : tout reste visible, le portfolio défile nativement. */
(function (w, d) {
  'use strict';
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  var hasG = !!(w.gsap && w.ScrollTrigger);
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HD = 72;

  /* ================= Portfolio : boutons + compteur (mode natif par défaut) ================= */
  var work = $('[data-work]');
  var workGo = null;
  if (work) {
    var vp = $('[data-work-vp]', work), track = $('[data-work-track]', work);
    var cases = $$('.case', work), n = cases.length;
    var prev = $('[data-work-prev]', work), next = $('[data-work-next]', work), cnt = $('[data-work-n]', work);
    var active = 0;
    var setActive = function (i) {
      active = Math.max(0, Math.min(n - 1, i));
      if (cnt) cnt.textContent = (active + 1 < 10 ? '0' : '') + (active + 1);
      if (prev) prev.disabled = active === 0;
      if (next) next.disabled = active === n - 1;
    };
    var goNative = function (i) {
      var c = cases[i]; if (!c) return;
      vp.scrollTo({ left: c.offsetLeft - (vp.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    var go = function (i) { i = Math.max(0, Math.min(n - 1, i)); if (workGo) workGo(i); else goNative(i); };
    if (prev) prev.addEventListener('click', function () { go(active - 1); });
    if (next) next.addEventListener('click', function () { go(active + 1); });
    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    });
    var t = null;
    vp.addEventListener('scroll', function () {
      if (workGo) return;
      clearTimeout(t);
      t = setTimeout(function () {
        var mid = vp.scrollLeft + vp.clientWidth / 2, best = 0, bd = Infinity;
        cases.forEach(function (c, k) { var dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < bd) { bd = dd; best = k; } });
        setActive(best);
      }, 60);
    }, { passive: true });
    setActive(0);
  }

  if (!hasG || reduce) return;
  var gsap = w.gsap, ST = w.ScrollTrigger;
  gsap.registerPlugin(ST);
  d.documentElement.classList.add('js-motion');

  var mm = gsap.matchMedia();

  /* Hero : plus de zoom au défilement (corrections 20h22). Avec le trio d'Eiffel, l'image agrandie
     (scale 1.08) débordait de ~4 % sur la légende « CRAN/ » placée dessous. Le hero reste immobile. */

  /* ================= Construction : la boutique se monte pièce par pièce =================
     Règle (corrections 20h22) : seul le visuel est animé. Les étapes et la ligne « n sur 6 » restent
     toujours lisibles ; on n'épingle que si le bloc épinglé tient entièrement entre l'en-tête et le bas
     de l'écran, sinon la scène reste statique (boutique complète visible, rien de masqué ni rogné). */
  var build = $('[data-build]');
  if (build) {
    mm.add({ desk: '(min-width: 1200px)', mob: '(max-width: 1199px)' }, function (ctx) {
      var desk = ctx.conditions.desk;
      var pinEl = desk ? $('.build-pin', build) : $('.build-stage', build);
      if (!pinEl || pinEl.offsetHeight > w.innerHeight - HD - 24) return;
      var L = function (k) { return $('[data-l="' + k + '"]', build); };
      var steps = $$('[data-step]', build);
      var now = $('[data-build-now]', build);
      var bar = $('[data-build-bar]', build);
      var page = $('[data-page]', build), cart = $('[data-cart]', build), url = $('[data-url]', build);
      var wfs = $$('.wf', build);
      var names = steps.map(function (s) { return s.getAttribute('data-name'); });
      build.classList.add('is-live');

      var cur = -1;
      var setStep = function (i) {
        if (i === cur) return; cur = i;
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-cur', k === i); });
        if (now) now.textContent = (i + 1) + ' sur 6 : ' + names[i];
      };

      gsap.set($$('.lyr', build), { autoAlpha: 0, y: 18 });
      gsap.set([L('photo1'), L('photo2')], { y: 0, scale: .94 });
      gsap.set(url, { autoAlpha: .25 });
      gsap.set(cart, { xPercent: 105 });
      gsap.set(page, { yPercent: 0 });
      gsap.set(bar, { scaleX: 0 });

      var tl = gsap.timeline({
        defaults: { ease: 'power2.out', duration: .8 },
        scrollTrigger: {
          trigger: pinEl,
          start: desk ? 'top top+=' + (HD + 24) : 'center center+=' + (HD / 2),
          end: desk ? '+=220%' : '+=160%',
          pin: true,
          scrub: .6,
          anticipatePin: 1,
          onUpdate: function (self) { setStep(Math.min(5, Math.floor(self.progress * 6))); }
        }
      });
      tl.to(bar, { scaleX: 1, ease: 'none', duration: 6 }, 0)
        .to(url, { autoAlpha: 1, duration: .4 }, 0)
        .to(L('top'), { autoAlpha: 1, y: 0 }, .3)
        .to(L('head'), { autoAlpha: 1, y: 0 }, 1)
        .to([L('tag'), L('title1'), L('title2')], { autoAlpha: 1, y: 0, stagger: .2 }, 2)
        .to(wfs, { autoAlpha: 0, duration: .5 }, 3)
        .to([L('photo1'), L('photo2')], { autoAlpha: 1, scale: 1, stagger: .2 }, 3)
        .to(page, { yPercent: -50, ease: 'power2.inOut', duration: 1 }, 4)
        .to(L('ctop'), { autoAlpha: 1, y: 0 }, 4.2)
        .to([L('card1'), L('card2'), L('card3')], { autoAlpha: 1, y: 0, stagger: .15 }, 4.4)
        .to(cart, { xPercent: 0, ease: 'power3.out', duration: .9 }, 5);
      setStep(0);

      return function () {
        build.classList.remove('is-live');
        steps.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
        if (now) now.textContent = '';
      };
    });
  }

  /* ================= Méthode : le fil se remplit, les étapes s'allument ================= */
  var stepsWrap = $('[data-steps]');
  if (stepsWrap) {
    mm.add('(min-width: 0px)', function () {
      var fill = $('.steps-fill', stepsWrap);
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: stepsWrap, start: 'top 65%', end: 'bottom 65%', scrub: true } });
      $$('.step', stepsWrap).forEach(function (s) {
        ST.create({ trigger: s, start: 'top 65%', end: 'max', onToggle: function (self) { s.classList.toggle('is-on', self.isActive); } });
      });
    });
  }

  /* ================= Portfolio : défilement horizontal piloté par le défilement vertical (≥ 1200 px) ================= */
  if (work) {
    mm.add('(min-width: 1200px)', function () {
      var vp = $('[data-work-vp]', work), track = $('[data-work-track]', work), pin = $('.work-pin', work);
      var cases = $$('.case', work), n = cases.length;
      var cnt = $('[data-work-n]', work), prev = $('[data-work-prev]', work), next = $('[data-work-next]', work);
      work.classList.add('is-pinned');
      vp.scrollLeft = 0;
      var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth); };
      var setA = function (i) { if (i !== active) setActive(i); };
      var tw = gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top+=' + HD, end: function () { return '+=' + dist(); },
          pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { setA(Math.round(self.progress * (n - 1))); }
        }
      });
      $$('.case-desk img', work).forEach(function (img) {
        gsap.fromTo(img, { scale: 1.06 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top+=' + HD, end: function () { return '+=' + dist(); }, scrub: true } });
      });
      workGo = function (i) {
        var st = tw.scrollTrigger;
        w.scrollTo({ top: st.start + (st.end - st.start) * (i / (n - 1)) + 1, behavior: 'smooth' });
      };
      return function () { work.classList.remove('is-pinned'); workGo = null; };
    });
  }

  /* Les polices et images peuvent changer les hauteurs : recalcul une fois la page chargée. */
  w.addEventListener('load', function () { ST.refresh(); });
})(window, document);
