/* =========================================================
   Tetu Industries v9 — hero.js (defer, sans librairie)
   - Hero : rotation des démos (fondu croisé + défilement vertical),
     horloge = animation CSS de la barre de l'onglet actif,
     pause au survol, au focus et onglet caché.
   - Images secondaires chargées/décodées après "load".
   - Petits gestes : bouton magnétique, parallaxe du visuel,
     curseur « Voir la démo » sur les cartes, apparition des cartes.
   Le HTML/CSS seul donne un état final lisible.
   ========================================================= */
(function () {
  'use strict';

  var d = document;
  var w = window;
  var root = d.documentElement;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Header : filet au défilement ---------- */
  var header = d.querySelector('.site-header');
  if (header) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      w.requestAnimationFrame(function () {
        header.classList.toggle('is-scrolled', w.scrollY > 8);
        ticking = false;
      });
    };
    w.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Hero ---------- */
  var hero = d.querySelector('[data-hero]');
  if (hero) initHero(hero);

  function waitImg(img) {
    return new Promise(function (res) {
      if (img.classList.contains('is-deferred')) img.classList.remove('is-deferred');
      if (img.complete && img.naturalWidth) return res();
      var done = function () { res(); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      setTimeout(done, 2500);
    }).then(function () {
      return img.decode ? img.decode().catch(function () {}) : null;
    });
  }

  function initHero(hero) {
    var tabs = Array.prototype.slice.call(hero.querySelectorAll('[data-tab]'));
    var desk = Array.prototype.slice.call(hero.querySelectorAll('.browser .shot'));
    var mob = Array.prototype.slice.call(hero.querySelectorAll('.phone .shot'));
    var capName = hero.querySelector('[data-cap-name]');
    var capNiche = hero.querySelector('[data-cap-niche]');
    var capLink = hero.querySelector('[data-cap-link]');
    var capLinkName = hero.querySelector('[data-cap-link-name]');
    var url = hero.querySelector('[data-url]');
    var tabsBox = hero.querySelector('.hero-tabs');
    var visual = hero.querySelector('.hero-visual');
    var cur = 0;
    var busy = false;
    var pauses = {};

    if (!tabs.length || tabs.length !== desk.length) return;

    var auto = !reduce;
    if (auto) root.classList.add('js-auto');

    function setPause(key, on) {
      if (on) pauses[key] = true; else delete pauses[key];
      hero.classList.toggle('is-paused', Object.keys(pauses).length > 0);
    }

    function freeze(img) {
      // garde la position atteinte pendant le fondu sortant
      var t = w.getComputedStyle(img).transform;
      img.style.transform = t && t !== 'none' ? t : '';
    }

    function show(i) {
      var prev = cur;
      cur = i;
      [desk, mob].forEach(function (list) {
        var out = list[prev];
        var inn = list[i];
        if (!out || !inn) return;
        if (out !== inn) {
          freeze(out);
          out.classList.remove('is-active');
        }
        inn.style.transform = '';
        inn.classList.add('is-active');
      });
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
      var t = tabs[i];
      if (capName) capName.textContent = t.getAttribute('data-name');
      if (capNiche) capNiche.textContent = t.getAttribute('data-niche');
      if (capLink) capLink.setAttribute('href', t.getAttribute('data-href'));
      if (capLinkName) capLinkName.textContent = t.getAttribute('data-name');
      if (url) url.textContent = t.getAttribute('data-url');
    }

    function go(i) {
      if (i === cur || busy) return;
      busy = true;
      var waits = [waitImg(desk[i])];
      if (mob[i]) waits.push(waitImg(mob[i]));
      Promise.all(waits).then(function () {
        busy = false;
        show(i);
      });
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { go(i); });
    });

    // Flèches gauche/droite dans le groupe d'onglets
    tabsBox.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var idx = tabs.indexOf(d.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      var n = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus();
    });

    if (auto) {
      // L'horloge : fin de l'animation "prog" de la barre de l'onglet actif
      tabsBox.addEventListener('animationend', function (e) {
        if (e.animationName !== 'prog') return;
        go((cur + 1) % tabs.length);
      });
      [visual, tabsBox].forEach(function (el) {
        el.addEventListener('pointerenter', function (e) {
          if (e.pointerType === 'mouse') setPause('hover', true);
        });
        el.addEventListener('pointerleave', function () { setPause('hover', false); });
      });
      hero.addEventListener('focusin', function (e) {
        if (visual.contains(e.target) || tabsBox.contains(e.target)) setPause('focus', true);
      });
      hero.addEventListener('focusout', function (e) {
        var to = e.relatedTarget;
        if (!to || !(visual.contains(to) || tabsBox.contains(to))) setPause('focus', false);
      });
      d.addEventListener('visibilitychange', function () {
        setPause('hidden', d.hidden);
      });
      if (d.hidden) setPause('hidden', true);
    }

    // Images secondaires : après le chargement, au repos du navigateur
    function warm() {
      var idle = w.requestIdleCallback || function (fn) { return setTimeout(fn, 300); };
      idle(function () {
        desk.concat(mob).forEach(function (img) {
          if (img.classList.contains('is-deferred')) {
            img.classList.remove('is-deferred');
            img.addEventListener('load', function () {
              if (img.decode) img.decode().catch(function () {});
            }, { once: true });
          }
        });
      });
    }
    if (d.readyState === 'complete') warm();
    else w.addEventListener('load', warm, { once: true });

    // Parallaxe légère du visuel (souris uniquement)
    if (fine && !reduce) {
      var browser = visual.querySelector('.browser');
      var phone = visual.querySelector('.phone');
      var raf = 0;
      visual.addEventListener('pointermove', function (e) {
        var r = visual.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        if (raf) w.cancelAnimationFrame(raf);
        raf = w.requestAnimationFrame(function () {
          browser.style.transform = 'translate3d(' + (x * -8).toFixed(2) + 'px,' + (y * -6).toFixed(2) + 'px,0)';
          phone.style.transform = 'translate3d(' + (x * 14).toFixed(2) + 'px,' + (y * 10).toFixed(2) + 'px,0)';
        });
      });
      visual.addEventListener('pointerleave', function () {
        browser.style.transform = '';
        phone.style.transform = '';
      });
    }
  }

  if (reduce) return;

  /* ---------- Bouton magnétique ---------- */
  if (fine) {
    Array.prototype.forEach.call(d.querySelectorAll('[data-magnetic]'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate3d(' + (x * 0.22).toFixed(2) + 'px,' + (y * 0.3).toFixed(2) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Curseur « Voir la démo » sur les cartes ---------- */
  var cards = d.querySelectorAll('.card');
  if (fine && cards.length) {
    var cur = d.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    var inner = d.createElement('div');
    inner.className = 'cursor-in';
    inner.textContent = 'Voir la démo';
    cur.appendChild(inner);
    d.body.appendChild(cur);
    root.classList.add('has-cursor');

    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    var loop = function () {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) w.requestAnimationFrame(loop);
      else running = false;
    };
    var kick = function () { if (!running) { running = true; w.requestAnimationFrame(loop); } };

    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener('pointerenter', function (e) {
        tx = cx = e.clientX; ty = cy = e.clientY;
        cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
        cur.classList.add('is-on');
      });
      card.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; kick(); });
      card.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
    });
  }

  /* ---------- Apparition des cartes (hors hero) ---------- */
  var items = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in w && items.length) {
    root.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el, i) {
      el.style.transitionDelay = ((i % 3) * 80) + 'ms';
      io.observe(el);
    });
  }
})();
