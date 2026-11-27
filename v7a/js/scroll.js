/* =========================================================
   Tetu Industries v7a — scroll.js : scènes par page
   Chaque scène est enregistrée dans TI.scenes et reçoit gsap.matchMedia().
   Conditions : desk = ≥900px sans reduced-motion, mob = <900px sans reduced-motion.
   En reduced-motion, aucune scène n'est créée : le HTML/CSS est déjà l'état final.
   ========================================================= */
(function () {
  'use strict';
  var d = document;
  var w = window;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];

  var MQ = {
    desk: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    mob: '(max-width: 899px) and (prefers-reduced-motion: no-preference)'
  };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $(sel, root) { return (root || d).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }

  /* Passe 2 (27/11) : pins en position:sticky au lieu de pin:true (supprime le CLS des pin-spacers).
     La section parente reçoit la hauteur viewport + distance de scrub ; l'enfant colle en haut. */
  TI.stick = function (el, dist) {
    var sec = el.parentElement;
    sec.style.height = 'calc(100vh + ' + Math.round(dist * 100) + 'vh)';
    sec.style.height = 'calc(100svh + ' + Math.round(dist * 100) + 'vh)';
    el.style.position = 'sticky'; el.style.top = '0px';
    return el;
  };
  TI.unstick = function (el) { el.parentElement.style.height = ''; el.style.position = ''; el.style.top = ''; };

  /* ---------------------------------------------------------
     ACCUEIL — Hero : parallaxe + bascule du navigateur
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var hero = $('[data-hero]');
    var build = $('[data-build]');
    if (!hero || !build) return;
    var browser = $('[data-browser]', build);
    var grid = $('.hero-grid', hero);

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      gsap.to(grid, {
        yPercent: desk ? -14 : -6, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.fromTo(browser,
        { rotationX: desk ? 28 : 12, y: desk ? 70 : 24, scale: desk ? 0.86 : 0.95 },
        { rotationX: 0, y: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: build, start: 'top bottom', end: 'top top', scrub: true } });
      var hb = $('[data-hero-browser]', hero);
      if (hb) gsap.fromTo(hb, { rotationY: desk ? -14 : 0, rotationX: desk ? 6 : 8 }, { rotationY: 0, rotationX: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      var hint = $('.hero-scroll', hero);
      if (hint) gsap.fromTo(hint, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '15% top', scrub: true } });
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 1 : la boutique s'assemble (pin ~280vh)
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var build = $('[data-build]');
    if (!build) return;
    var pinEl = $('.build-pin', build);
    var view = $('.br-view', build);
    var page = $('[data-page]', build);
    var cart = $('[data-cart]', build);
    var pointer = $('[data-pointer]', build);
    var tag = $('[data-tag]', build);
    var urlTxt = $('.br-url-txt', build);
    var blue = $('.br-blue', build);
    var bar = $('[data-build-bar]', build);
    var steps = $$('[data-step]', build);
    var L = function (n) { return $('[data-l="' + n + '"]', build); };
    var full = urlTxt.getAttribute('data-url') || urlTxt.textContent;
    var cotes = $$('[data-cote]', build);
    var labels = ['Barre d’adresse', 'En-tête', 'Titres', 'Photos', 'Grille de produits', 'Panier : prête à vendre'];
    var marks = [0, 0, 0.08, 0.22, 0.48, 0.68];

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      build.classList.add('is-scrubbed');
      var current = -1;

      function setStep(i) {
        if (i === current) return;
        current = i;
        steps.forEach(function (s, k) {
          s.classList.toggle('is-on', k <= i);
          s.classList.toggle('is-cur', k === i);
        });
        if (tag && labels[i]) tag.textContent = labels[i];
        cotes.forEach(function (c) { c.classList.toggle('is-on', +c.getAttribute('data-cote') === i - 1 || (i === 1 && c.getAttribute('data-cote') === '0')); });
      }

      var tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: TI.stick(pinEl, desk ? 2.8 : 1.9), pin: false, start: 'top top', end: desk ? '+=280%' : '+=190%',
          scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) {
            var p = self.progress, i = 0;
            for (var k = 0; k < marks.length; k++) if (p >= marks[k]) i = k;
            setStep(i);
            if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
          }
        }
      });

      // 0 — plan + barre d'adresse tapée
      var typing = { n: 0 };
      urlTxt.textContent = '';
      tl.fromTo(blue, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0);
      tl.fromTo(tag, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);

      // 1 — en-tête : joué à l'approche de la scène (le cadre n'est jamais vide quand il colle)
      var pre = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: build, start: 'top 85%', end: 'top 5%', scrub: 1 } });
      pre.fromTo(L('top'), { yPercent: -8, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7 }, 0.2);
      pre.fromTo(L('head'), { yPercent: -14, opacity: 0, scale: 1.04 }, { yPercent: 0, opacity: 1, scale: 1, duration: 0.8 }, 0.4);
      pre.fromTo(L('tag'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.7);

      pre.fromTo(typing, { n: 0 }, {
        n: full.length, duration: 0.6, ease: 'none',
        onUpdate: function () { urlTxt.textContent = full.slice(0, Math.round(typing.n)); }
      }, 0);

      // 2 — titres
      tl.fromTo(L('title1'), { yPercent: 14, opacity: 0, rotation: -2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 0.8);
      tl.fromTo(L('title2'), { yPercent: 16, opacity: 0, rotation: 2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 1.05);

      // 3 — photos qui poussent derrière les titres
      tl.fromTo(L('photo1'), { scale: 0.55, opacity: 0, rotation: -3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.2);
      tl.fromTo(L('photo2'), { scale: 0.55, opacity: 0, rotation: 3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.45);
      tl.to(blue, { opacity: 0, duration: 0.6, ease: 'none' }, 3.1);

      // 4 — la page défile, la grille arrive
      tl.fromTo(page, { yPercent: 0 }, { yPercent: -50, duration: 1.6, ease: 'power2.inOut' }, 4.9);
      tl.fromTo(L('ctop'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 }, 5.6);
      ['card1', 'card2', 'card3'].forEach(function (n, i) {
        tl.fromTo(L(n), { yPercent: 18, opacity: 0, rotation: i === 1 ? 0 : (i ? 3 : -3) }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.4)' }, 6 + i * 0.18);
      });

      // 5 — pointeur, clic, panier
      tl.fromTo(pointer,
        { opacity: 0, x: function () { return view.clientWidth * 0.72; }, y: function () { return view.clientHeight * 0.96; } },
        { opacity: 1, duration: 0.3, ease: 'none' }, 6.9);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.2; }, y: function () { return view.clientHeight * 0.72; }, duration: 0.8, ease: 'power2.inOut' }, 7);
      tl.to(pointer, { scale: 0.78, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 7.85);
      tl.fromTo(cart, { xPercent: 105 }, { xPercent: 0, duration: 0.9, ease: 'expo.out' }, 8.05);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.8; }, y: function () { return view.clientHeight * 0.66; }, duration: 0.8, ease: 'power2.inOut' }, 8.4);
      tl.to(pointer, { opacity: 0, duration: 0.3 }, 9.3);
      tl.to({}, { duration: 0.5 }, 9.6);

      return function () {
        build.classList.remove('is-scrubbed');
        urlTxt.textContent = full;
        steps.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
        cotes.forEach(function (c) { c.classList.remove('is-on'); });
        if (bar) bar.style.transform = '';
        if (tag) tag.textContent = full;
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 2 : vue éclatée en 4 couches (pin ~260vh)
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-layers]');
    if (!sec) return;
    var pinEl = $('.layers-pin', sec);
    var stack = $('[data-stack]', sec);
    var planes = $$('[data-plane]', sec);
    var items = $$('[data-layer]', sec);

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      var gap = desk ? 125 : 64;
      sec.classList.add('is-scrubbed');
      var cur = -2;
      function setActive(i) {
        if (i === cur) return;
        cur = i;
        items.forEach(function (it, k) { it.classList.toggle('is-on', i === k || i === 4); });
        planes.forEach(function (p, k) { p.classList.toggle('is-on', i === k); });
        stack.classList.toggle('has-on', i >= 0 && i <= 3);
      }

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: TI.stick(pinEl, desk ? 2.6 : 1.9), pin: false, start: 'top top', end: desk ? '+=260%' : '+=190%',
          scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) {
            var p = self.progress;
            if (p < 0.3) setActive(-1);
            else if (p > 0.76) setActive(4);
            else setActive(clamp(Math.floor((p - 0.3) / 0.115), 0, 3));
          }
        }
      });

      tl.fromTo(stack, { '--rx': '0deg', '--rz': '0deg', '--s': 0.86 }, { '--rx': '54deg', '--rz': '-38deg', '--s': 1, duration: 2, ease: 'power2.inOut' }, 0);
      planes.forEach(function (p, i) {
        tl.fromTo(p, { z: i * 2 }, { z: (i - 1.5) * gap, duration: 2.2, ease: 'power3.out' }, 1.3 + i * 0.12);
      });
      tl.to(stack, { '--rz': '-30deg', duration: 3.6, ease: 'none' }, 3.6);
      planes.forEach(function (p, i) {
        tl.to(p, { z: i * 2, duration: 1.8, ease: 'power3.inOut' }, 7.3 + (3 - i) * 0.08);
      });
      tl.to(stack, { '--rx': '16deg', '--rz': '-6deg', '--s': 0.96, duration: 1.9, ease: 'power2.inOut' }, 7.4);
      tl.to({}, { duration: 0.4 }, 9.3);

      return function () {
        sec.classList.remove('is-scrubbed');
        items.forEach(function (it) { it.classList.remove('is-on'); });
        planes.forEach(function (p) { p.classList.remove('is-on'); });
        stack.classList.remove('has-on');
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 3 : méthode en rail horizontal (pin ~220vh)
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-method]');
    if (!sec) return;
    var pinEl = $('.method-pin', sec);
    var vp = $('[data-method-vp]', sec);
    var track = $('[data-method-track]', sec);
    var rail = $('[data-method-rail]', sec);
    var dot = $('[data-method-dot]', sec);
    var stepEls = $$('.step', track);

    /* Navigation clavier / boutons (27/11 18h30) : marche en mode scrubbé (desktop) et natif (mobile, snap) */
    var go = null;
    function setActive(best) {
      if (counter) counter.textContent = (best < 9 ? '0' : '') + (best + 1);
      glows.forEach(function (g, k) { g.classList.toggle('is-on', k === best); });
      sec.setAttribute('data-active', best);
      var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
      if (pv) pv.disabled = best <= 0;
      if (nx) nx.disabled = best >= docks.length - 1;
    }
    function current() { return +(sec.getAttribute('data-active') || 0); }
    function goNative(i, smooth) {
      var dk = docks[i]; if (!dk) return;
      vp.scrollTo({ left: dk.offsetLeft - (vp.clientWidth - dk.offsetWidth) / 2, behavior: smooth && !TI.reduce ? 'smooth' : 'auto' });
    }
    function goTo(i) { i = clamp(i, 0, docks.length - 1); if (go) go(i); else goNative(i, true); }
    var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
    pv && pv.addEventListener('click', function () { goTo(current() - 1); });
    nx && nx.addEventListener('click', function () { goTo(current() + 1); });
    sec.addEventListener('keydown', function (e) {
      if (e.target !== vp && !e.target.closest('.work-nav')) return;
      var k = e.key, i = current();
      if (k === 'ArrowRight') { e.preventDefault(); goTo(i + 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); goTo(i - 1); }
      else if (k === 'Home') { e.preventDefault(); goTo(0); }
      else if (k === 'End') { e.preventDefault(); goTo(docks.length - 1); }
    });
    docks.forEach(function (dk, i) {
      dk.addEventListener('focusin', function () { if (i !== current()) { if (go) go(i, true); else goNative(i, false); } });
    });
    // mode natif : compteur au défilement
    var tk = 0;
    vp.addEventListener('scroll', function () {
      if (sec.classList.contains('is-scrubbed') || tk) return;
      tk = requestAnimationFrame(function () {
        tk = 0; var c = vp.scrollLeft + vp.clientWidth / 2, best = 0, bd = 1e9;
        docks.forEach(function (dk, i) { var dd = Math.abs(dk.offsetLeft + dk.offsetWidth / 2 - c); if (dd < bd) { bd = dd; best = i; } });
        if (best !== current()) setActive(best);
      });
    }, { passive: true });
    setActive(0);

    // Scrub horizontal : desktop seulement. Mobile : défilement natif avec scroll-snap.
    mm.add({ desk: MQ.desk }, function (ctx) {
      var desk = true;
      sec.classList.add('is-scrubbed');
      vp.scrollLeft = 0;
      var lefts = [];
      function cache() { lefts = stepEls.map(function (s) { return s.offsetLeft; }); }
      function dist() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
      cache();

      var tween = gsap.fromTo(track, { x: 0 }, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: TI.stick(pinEl, desk ? 2.2 : 2.0), pin: false, start: 'top top', end: desk ? '+=220%' : '+=200%',
          scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: cache,
          onUpdate: function (self) {
            if (rail) rail.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')';
          }
        },
        onUpdate: function () {
          var x = gsap.getProperty(track, 'x');
          var vw = vp.clientWidth;
          var p = dist() ? -x / dist() : 0;
          if (dot) { dot.style.opacity = 1; dot.style.left = (p * 100).toFixed(2) + '%'; }
          stepEls.forEach(function (s, i) { s.classList.toggle('is-on', lefts[i] + x < vw * 0.62); });
        }
      });

      return function () {
        sec.classList.remove('is-scrubbed');
        stepEls.forEach(function (s) { s.classList.remove('is-on'); });
        if (rail) rail.style.transform = '';
        if (dot) { dot.style.opacity = ''; dot.style.left = ''; }
        tween = null;
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 4 : rail de devices 3D (pin ~300vh)
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-work]');
    if (!sec) return;
    var pinEl = $('.work-pin', sec);
    var vp = $('[data-work-vp]', sec);
    var track = $('[data-work-track]', sec);
    var docks = $$('.dock', track);
    var counter = $('[data-work-n]', sec);

    // halos de couleur par projet (décor)
    var glow = d.createElement('div');
    glow.className = 'work-glow';
    glow.setAttribute('aria-hidden', 'true');
    docks.forEach(function (dk) {
      var i = d.createElement('i');
      i.style.setProperty('--c', getComputedStyle(dk).getPropertyValue('--accent').trim() || '#FFCE2E');
      glow.appendChild(i);
    });
    sec.insertBefore(glow, sec.firstChild);
    var glows = $$('i', glow);
    glows[0] && glows[0].classList.add('is-on');

    /* Navigation clavier / boutons (27/11 18h30) : marche en mode scrubbé (desktop) et natif (mobile, snap) */
    var go = null;
    function setActive(best) {
      if (counter) counter.textContent = (best < 9 ? '0' : '') + (best + 1);
      glows.forEach(function (g, k) { g.classList.toggle('is-on', k === best); });
      sec.setAttribute('data-active', best);
      var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
      if (pv) pv.disabled = best <= 0;
      if (nx) nx.disabled = best >= docks.length - 1;
    }
    function current() { return +(sec.getAttribute('data-active') || 0); }
    function goNative(i, smooth) {
      var dk = docks[i]; if (!dk) return;
      vp.scrollTo({ left: dk.offsetLeft - (vp.clientWidth - dk.offsetWidth) / 2, behavior: smooth && !TI.reduce ? 'smooth' : 'auto' });
    }
    function goTo(i) { i = clamp(i, 0, docks.length - 1); if (go) go(i); else goNative(i, true); }
    var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
    pv && pv.addEventListener('click', function () { goTo(current() - 1); });
    nx && nx.addEventListener('click', function () { goTo(current() + 1); });
    sec.addEventListener('keydown', function (e) {
      if (e.target !== vp && !e.target.closest('.work-nav')) return;
      var k = e.key, i = current();
      if (k === 'ArrowRight') { e.preventDefault(); goTo(i + 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); goTo(i - 1); }
      else if (k === 'Home') { e.preventDefault(); goTo(0); }
      else if (k === 'End') { e.preventDefault(); goTo(docks.length - 1); }
    });
    docks.forEach(function (dk, i) {
      dk.addEventListener('focusin', function () { if (i !== current()) { if (go) go(i, true); else goNative(i, false); } });
    });
    // mode natif : compteur au défilement
    var tk = 0;
    vp.addEventListener('scroll', function () {
      if (sec.classList.contains('is-scrubbed') || tk) return;
      tk = requestAnimationFrame(function () {
        tk = 0; var c = vp.scrollLeft + vp.clientWidth / 2, best = 0, bd = 1e9;
        docks.forEach(function (dk, i) { var dd = Math.abs(dk.offsetLeft + dk.offsetWidth / 2 - c); if (dd < bd) { bd = dd; best = i; } });
        if (best !== current()) setActive(best);
      });
    }, { passive: true });
    setActive(0);

    // Scrub horizontal : desktop seulement. Mobile : défilement natif avec scroll-snap.
    mm.add({ desk: MQ.desk }, function (ctx) {
      var desk = true;
      sec.classList.add('is-scrubbed');
      vp.scrollLeft = 0;
      var offs = [], wds = [];
      var setters = docks.map(function (dk) {
        var st = $('.dock-stage', dk), ph = $('.dev-phone', dk), meta = $('.dock-meta', dk);
        return {
          ry: gsap.quickSetter(st, 'rotationY', 'deg'),
          sc: gsap.quickSetter(st, 'scale'),
          pz: gsap.quickSetter(ph, 'z', 'px'),
          px: gsap.quickSetter(ph, 'x', 'px'),
          mo: gsap.quickSetter(meta, 'opacity'),
          my: gsap.quickSetter(meta, 'y', 'px')
        };
      });
      function cache() {
        offs = docks.map(function (dk) { return dk.offsetLeft; });
        wds = docks.map(function (dk) { return dk.offsetWidth; });
      }
      function dist() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
      cache();
      var active = -1;

      function fx() {
        var x = gsap.getProperty(track, 'x');
        var vw = vp.clientWidth;
        var best = 0, bestD = 9;
        docks.forEach(function (dk, i) {
          var c = offs[i] + wds[i] * 0.42 + x;
          var dd = (c - vw / 2) / vw;
          var a = Math.min(Math.abs(dd), 1);
          var s = setters[i];
          s.ry(clamp(-dd * (desk ? 48 : 30), -34, 34));
          s.sc(1 - a * 0.1);
          s.pz(desk ? 50 + (1 - a) * 70 : 30);
          s.px(dd * (desk ? -60 : -20));
          s.mo(clamp(1.25 - a * 1.6, 0.45, 1));
          s.my(a * 24);
          if (Math.abs(dd) < bestD) { bestD = Math.abs(dd); best = i; }
        });
        if (best !== active) { active = best; setActive(best); }
      }

      var tw = gsap.fromTo(track, { x: 0 }, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: TI.stick(pinEl, desk ? 3.0 : 2.1), pin: false, start: 'top top', end: desk ? '+=300%' : '+=210%',
          scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onRefresh: function () { cache(); fx(); }
        },
        onUpdate: fx
      });
      fx();
      go = function (i, instant) {
        var st = tw.scrollTrigger; if (!st) return;
        var p = clamp((offs[i] + wds[i] * 0.42 - vp.clientWidth / 2) / (dist() || 1), 0, 1);
        var y = st.start + p * (st.end - st.start);
        if (TI.lenis && !instant) TI.lenis.scrollTo(y, { duration: 0.9 });
        else if (TI.lenis) TI.lenis.scrollTo(y, { immediate: true });
        else w.scrollTo({ top: y, behavior: instant ? 'auto' : 'smooth' });
      };

      return function () {
        go = null;
        sec.classList.remove('is-scrubbed');
        TI.unstick(pinEl);
        gsap.set(track, { clearProps: 'transform' });
        setActive(0);
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — petits scrubs : bande de faits, carte Ma boutique
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var facts = $('.facts-grid');
    var mbBar = $('[data-mb-bar]');
    var band = $('.final-band');
    if (!facts && !mbBar && !band) return;
    mm.add(MQ, function () {
      if (facts) {
        gsap.fromTo($$('.fact', facts), { y: 50, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: facts, start: 'top 85%', once: true }
        });
      }
      if (mbBar) {
        gsap.fromTo(mbBar, { width: '0%' }, { width: '42%', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: mbBar, start: 'top 85%', once: true } });
      }
      if (band) {
        gsap.fromTo(band, { rotation: -5, xPercent: 4 }, { rotation: 1, xPercent: -4, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    });
  });

  /* ---------------------------------------------------------
     PORTFOLIO — cas Perché : notes ↔ repères, devices au scroll
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var pins = $$('.annot-pin');
    pins.forEach(function (pin) {
      var id = (pin.getAttribute('href') || '').replace('#', '');
      var note = id && d.getElementById(id);
      if (!note) return;
      function on() { pin.classList.add('is-on'); note.classList.add('is-on'); }
      function off() { pin.classList.remove('is-on'); note.classList.remove('is-on'); }
      pin.addEventListener('pointerenter', on); pin.addEventListener('pointerleave', off);
      pin.addEventListener('focus', on); pin.addEventListener('blur', off);
      note.addEventListener('pointerenter', on); note.addEventListener('pointerleave', off);
    });

    var stage = $('[data-case-stage]');
    var demos = $$('[data-demo]');
    var shots = $$('[data-shot]');
    var planches = $$('[data-planche]');
    if (!stage && !demos.length) return;

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      if (stage) {
        var desk3d = $('.dev-desk', stage), phone = $('.dev-phone', stage);
        gsap.fromTo(desk3d, { rotationY: desk ? 16 : 6, rotationX: desk ? 8 : 3, transformPerspective: 1600 }, {
          rotationY: desk ? -6 : -2, rotationX: 0, transformPerspective: 1600, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top 85%', end: 'bottom 20%', scrub: true }
        });
        gsap.fromTo(phone, { y: desk ? 80 : 30 }, { y: desk ? -40 : -10, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
      shots.forEach(function (s, i) {
        gsap.fromTo(s, { rotationX: 14, y: 60, opacity: 0, transformPerspective: 1200 }, {
          rotationX: 0, y: 0, opacity: 1, transformPerspective: 1200, duration: 1.1, ease: 'expo.out', delay: i * 0.06,
          scrollTrigger: { trigger: s, start: 'top 90%', once: true }
        });
      });
      demos.forEach(function (dm) {
        var dsk = $('.ds-desk', dm), prd = $('.ds-prod', dm), mob = $('.ds-mob', dm), band = $('.demo-band', dm);
        var tl = gsap.timeline({ scrollTrigger: { trigger: dm, start: 'top bottom', end: 'bottom top', scrub: true } });
        if (dsk) tl.fromTo(dsk, { y: desk ? 60 : 20, rotationY: desk ? 10 : 0 }, { y: desk ? -30 : -10, rotationY: desk ? -4 : 0, ease: 'none' }, 0);
        if (prd) tl.fromTo(prd, { y: desk ? 140 : 40 }, { y: desk ? -60 : -15, ease: 'none' }, 0);
        if (mob) tl.fromTo(mob, { y: desk ? 200 : 60, rotation: desk ? 6 : 2 }, { y: desk ? -110 : -30, rotation: -2, ease: 'none' }, 0);
        if (band) tl.fromTo(band, { xPercent: -6 }, { xPercent: 6, ease: 'none' }, 0);
      });
      planches.forEach(function (p) {
        var img = $('img', p);
        gsap.fromTo(img, { scale: 1.12, xPercent: 3 }, { scale: 1.02, xPercent: -3, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
  });

  /* ---------------------------------------------------------
     MA BOUTIQUE — onglets, validation démo, scène pinnée
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var app = $('[data-mbp]');
    if (!app) return;
    var tabs = $$('[role="tab"]', app);
    var panels = $$('[role="tabpanel"]', app);
    var callouts = $$('[data-callout]');

    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].hidden = !on;
      });
      callouts.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      if (focus && tabs[i]) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, j = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j > -1) { e.preventDefault(); select(j, true); }
      });
    });

    var vbtn = $('[data-validate]', app);
    var status = $('[data-validate-status]', app);
    if (vbtn && status) {
      vbtn.addEventListener('click', function () {
        var done = vbtn.getAttribute('aria-pressed') === 'true';
        vbtn.setAttribute('aria-pressed', done ? 'false' : 'true');
        status.textContent = done ? 'En attente de votre validation.' : 'Validée. Un e-mail de confirmation part vers vous et vers moi (démo).';
        status.classList.toggle('ok', !done);
        if (TI.hasGsap && !TI.reduce) gsap.fromTo(status, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
      });
    }

    var sceneEl = $('[data-mbp-scene]');
    if (!sceneEl) return;
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      var stage = $('.mbp-stage', sceneEl);
      var last = -1;
      gsap.fromTo(stage, { rotationX: 10, scale: 0.94, transformPerspective: 1800 }, {
        rotationX: 0, scale: 1, transformPerspective: 1800, ease: 'none',
        scrollTrigger: { trigger: sceneEl, start: 'top bottom', end: 'top top', scrub: true }
      });
      ScrollTrigger.create({
        trigger: TI.stick(sceneEl, 2.2), pin: false, start: 'top top', end: '+=220%', scrub: true, anticipatePin: 1,
        onUpdate: function (self) {
          // ne jamais masquer un panneau qui contient le focus clavier
          if (app.contains(d.activeElement)) return;
          var i = clamp(Math.floor(self.progress * tabs.length), 0, tabs.length - 1);
          if (i !== last) { last = i; select(i); }
        }
      });
      return function () { select(0); };
    });
  });

  /* ---------------------------------------------------------
     RENDEZ-VOUS — grille de la semaine
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var week = $('[data-week]');
    if (!week) return;
    mm.add(MQ, function () {
      gsap.fromTo($$('.week-d', week), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.5 });
      gsap.fromTo($$('.rdv-item'), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.4 });
    });
  });

  /* ---------------------------------------------------------
     PAGES LÉGALES — sommaire actif
     --------------------------------------------------------- */
  TI.scenes.push(function () {
    var toc = $('[data-toc]');
    if (!toc) return;
    var links = $$('a', toc);
    links.forEach(function (a) {
      var id = (a.getAttribute('href') || '').replace('#', '');
      var sec = id && d.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 45%', end: 'bottom 45%',
        onToggle: function (self) { if (self.isActive) { links.forEach(function (l) { l.classList.remove('is-on'); }); a.classList.add('is-on'); } }
      });
    });
  });

  /* ---------------------------------------------------------
     404 — navigateur qui flotte
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var b = $('[data-float]');
    if (!b) return;
    mm.add(MQ, function () {
      gsap.to(b, { y: -14, rotation: -1.5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  });
})();
