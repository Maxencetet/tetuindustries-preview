/* APPUI · « Trouvez votre taille », quiz magazine + déclencheurs (config.popup). Aucun envoi réseau. */
(function () {
  var U = window.APPUI_UI, C = APPUI.config, P = APPUI.produit, d = document, R = U.root, esc = U.esc;
  var st = {}, L = null, box = null, inner = null;
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var NB = ' ';
  function fr(t) { var x = P.tailles.filter(function (s) { return s.tour === t; })[0]; return x ? 'FR ' + x.fr.replace(/[A-Z]+$/, '') : ''; }
  var tours = []; P.tailles.forEach(function (s) { if (tours.indexOf(s.tour) < 0) tours.push(s.tour); });
  var MIN = tours[0], MAX = tours[tours.length - 1];
  var Q = [null,
    { lab: 'Le tour de dos', q: 'Quel est votre <em>tour de dos</em>' + NB + '?', sub: 'Celui indiqué sur votre soutien-gorge habituel.', a: tours.map(function (t) { return [t, t, fr(t)]; }).concat([['autre', 'Autre tour de dos', '', 1]]) },
    { lab: 'Le bonnet', q: 'Votre <em>bonnet</em>' + NB + '?', sub: 'Celui indiqué sur votre soutien-gorge habituel.', a: [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D ou plus', '', 1]] },
    { lab: 'Entre deux tailles', q: 'Vous hésitez souvent entre <em>deux tailles</em>' + NB + '?', sub: 'Selon les marques, par exemple.', a: [['oui', 'Oui', '', 1], ['non', 'Non', '', 1]] }];
  var RULER = '<svg class="ruler" aria-hidden="true" focusable="false"><defs><pattern id="rq1" width="6" height="9" patternUnits="userSpaceOnUse"><rect width="1" height="4" fill="currentColor"/></pattern><pattern id="rq2" width="30" height="9" patternUnits="userSpaceOnUse"><rect width="1" height="8" fill="currentColor"/></pattern></defs><rect width="100%" height="1" fill="currentColor"/><rect width="100%" height="9" fill="url(#rq1)"/><rect width="100%" height="9" fill="url(#rq2)"/></svg>';
  function top(r) { return '<div class="qz-top"><span class="ey">Appui · Votre taille</span><span class="ey mute">' + r + '</span><button type="button" class="x" data-x aria-label="Fermer le quiz"></button></div>' + RULER; }
  function foot(l, r) { return '<div class="qz-f"><span class="ey">' + l + '</span>' + r + '</div>'; }

  function cover() {
    var off = C.recompense ? 'À la fin, ' + C.recompense + '.' : C.recompense_neutre;
    return top('Le guide') + '<div class="qz-b"><h2 class="qz-cov" id="qz-t">Trouvez<br><em>votre taille</em></h2><p>Trois questions sur votre soutien-gorge habituel.</p><p class="small mute" style="margin-top:6px">' + esc(off) + '</p>' +
      '<div class="qz-row"><span class="ey">3 questions</span><button type="button" class="btn btn-buy" data-go="1">Commencer</button></div></div>' + foot('Seconde peau', '<span class="ey">Tenir sans serrer</span>');
  }
  function question(n) {
    var q = Q[n], L8 = 'ABCDE';
    return top('Question ' + n + ' sur 3') + '<div class="qz-b"><div class="qz-n"><span class="big" aria-hidden="true">0' + n + '</span><span class="ey">' + q.lab + '</span></div>' +
      '<h2 class="qz-q" id="qz-t"><span class="sr">Question ' + n + ' sur 3. </span>' + q.q + '</h2><p class="mute">' + q.sub + '</p><ul class="ans">' +
      q.a.map(function (a, i) { return '<li><button type="button" data-a="' + a[0] + '"><span class="k" aria-hidden="true">' + L8[i] + '</span><span class="v' + (a[3] ? ' s' : '') + '">' + a[1] + '</span><span class="fr">' + (a[2] || '') + '</span></button></li>'; }).join('') +
      '</ul></div>' + foot('<button type="button" class="ey" data-back>Retour</button>', '<span class="ey">' + (n === 1 ? 'Équivalence FR indicative' : 'Seconde peau') + '</span>');
  }
  function compute() {
    var t = st.t, b = st.b;
    if (t === 'autre' || b === 'D') return null;
    if (b === 'C') { if (t === MAX) return null; var s = (+t + 2) + 'B'; return U.taille(s) ? { s: s, adv: 'Pour un bonnet C, nous vous conseillons la taille sœur' + NB + ': ' + s + '.' } : null; }
    var z = t + b, adv = '';
    if (st.h === 'oui') {
      if (t === MAX) adv = MAX + ' est le plus grand tour proposé. Nous vous conseillons le ' + z + '.';
      else { z = (+t + 2) + b; adv = 'Entre deux tailles, nous vous conseillons le tour au-dessus' + NB + ': ' + z + '.'; }
    }
    return U.taille(z) ? { s: z, adv: adv } : null;
  }
  function result(r) {
    var ta = U.taille(r.s), off = C.recompense || C.recompense_neutre;
    st.s = r.s;
    return top('Votre résultat') + '<div class="qz-b"><p class="ey">Votre taille</p><div class="tag"><div class="tag-h"><span class="ey">Appui</span><span class="ey mute">' + esc(P.nom) + '</span></div>' +
      '<p class="tag-s" id="qz-t" tabindex="-1"><span class="sr">Votre taille : </span>' + r.s + '</p><div class="tag-f"><span>équivalent FR ' + ta.fr + '</span><span>Tour ' + ta.tour + ' · Bonnet ' + ta.bonnet + '</span></div></div>' +
      (r.adv ? '<p class="adv">' + r.adv + '</p>' : '') +
      '<div class="offer"><p class="h3">' + esc(off) + '</p><label class="sr" for="qz-m">Votre e-mail (facultatif)</label><input class="field" id="qz-m" type="email" autocomplete="email" inputmode="email" placeholder="Votre e-mail (facultatif)">' +
      '<label class="chk"><input type="checkbox" id="qz-c"><span>J\'accepte de recevoir mon code et les e-mails d\'Appui. Désinscription en un clic.</span></label><a class="ul on small" href="' + U.r('legal/confidentialite.html') + '">Confidentialité</a>' +
      '<a class="btn btn-buy btn-full" data-see href="' + U.r('produit.html') + '?taille=' + r.s + '">Voir le modèle en ' + r.s + '</a><p class="ok" role="status" data-ok></p></div></div>' +
      foot('Selon vos réponses', '<button type="button" class="ey ul on" data-restart>Refaire</button>');
  }
  function nofit() {
    return top('Votre résultat') + '<div class="qz-b"><p class="ey mute">Bonnets A et B</p><h2 class="qz-q" id="qz-t">Ce modèle n\'est pas <em>adapté</em> à votre taille.</h2>' +
      '<p>Ce modèle est conçu pour les bonnets A et B, du tour ' + MIN + ' au ' + MAX + '. Nous préférons vous le dire plutôt que de vous proposer une taille qui ne vous irait pas.</p>' +
      '<div class="qz-row" style="margin-top:32px;justify-content:flex-start;flex-wrap:wrap"><button type="button" class="btn btn-ink" data-restart>Refaire le quiz</button><a class="ul on small tl" href="' + U.r('guide-des-tailles.html') + '" data-guide-open>Voir le guide des tailles</a></div></div>' +
      foot('Selon vos réponses', '<span class="ey">Tenir sans serrer</span>');
  }
  function show(h, step) {
    st.step = step; inner.innerHTML = h; inner.scrollTop = 0;
    var t = d.getElementById('qz-t'); if (t) { t.setAttribute('tabindex', '-1'); setTimeout(function () { t.focus({ preventScroll: true }); }, 40); }
  }
  function go(n) {
    if (n === 0) show(cover(), 0);
    else if (n <= 3) show(question(n), n);
    else { var r = compute(); show(r ? result(r) : nofit(), 4); }
  }
  function onClick(e) {
    var t = e.target.closest('button,a'); if (!t || !box.contains(t)) return;
    if (t.hasAttribute('data-x')) return L.close();
    if (t.hasAttribute('data-go')) return go(+t.getAttribute('data-go'));
    if (t.hasAttribute('data-back')) return go(st.step === 3 && st.b === 'C' ? 2 : st.step - 1);
    if (t.hasAttribute('data-restart')) { st = {}; return go(1); }
    if (t.hasAttribute('data-a')) {
      var v = t.getAttribute('data-a');
      if (st.step === 1) { st.t = v; return v === 'autre' ? go(4) : go(2); }
      if (st.step === 2) { st.b = v; return (v === 'C' || v === 'D') ? go(4) : go(3); }
      if (st.step === 3) { st.h = v; return go(4); }
    }
    if (t.hasAttribute('data-see')) {
      e.preventDefault();
      var m = d.getElementById('qz-m').value.trim(), ok = d.getElementById('qz-c').checked, href = t.href;
      if (ok && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) {
        try { localStorage.setItem('appui_optin', JSON.stringify({ email: m, taille: st.s, date: new Date().toISOString(), consentement: true })); } catch (x) {}
        console.info('[APPUI preview] opt-in enregistré localement, aucun envoi :', m, st.s);
        box.querySelector('[data-ok]').textContent = 'Code envoyé à votre adresse';
        setTimeout(function () { location.href = href; }, 1400);
      } else location.href = href;
    }
  }
  U.openQuiz = function (opener, size) {
    ss('appui_quiz', '1');
    box = U.mk('<div class="grip" aria-hidden="true"></div><div class="qz-in"></div>', 'qz', 'qz-t');
    inner = box.lastChild; st = {};
    box.addEventListener('click', onClick);
    L = U.layer(box, { opener: opener });
    if (size && U.taille(size)) show(result({ s: size, adv: '' }), 4); else go(0);
  };

  /* Déclencheurs : 30 % de scroll OU 90 s, le premier ; jamais au chargement ni au clic ; pas avant load + 2 s */
  var q = new URLSearchParams(location.search), cfg = C.popup || {}, last = 0, armed = false, done = false;
  if (q.get('utm_medium')) ss('appui_utm', q.get('utm_medium'));
  function inZone(el) { return el && el.closest && el.closest('.gallery,.buy'); }
  d.addEventListener('pointerdown', function (e) { if (inZone(e.target)) last = Date.now(); }, true);
  d.addEventListener('focusin', function (e) { if (inZone(e.target)) last = Date.now(); }, true);
  function busy() { return U.current() || inZone(d.activeElement) || Date.now() - last < 8000; }
  function fire() {
    if (done) return;
    if (cfg.une_fois_par_session !== false && ss('appui_quiz')) { done = true; return; }
    if (busy()) { setTimeout(fire, 8000); return; }
    done = true; removeEventListener('scroll', onScroll); U.openQuiz(null);
  }
  function onScroll() {
    if (!armed || done) return;
    var h = d.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h >= (cfg.scroll_pct || 30) / 100) fire();
  }
  function auto() {
    if (cfg.desactiver_trafic_payant && (q.get('utm_medium') || ss('appui_utm')) === 'paid') return;
    if (cfg.une_fois_par_session !== false && ss('appui_quiz')) return;
    armed = true; addEventListener('scroll', onScroll, { passive: true }); onScroll();
    setTimeout(fire, Math.max(0, (cfg.delai_s || 90) * 1000 - performance.now()));
  }
  addEventListener('load', function () {
    var p = q.get('popup');
    if (p === 'open') return U.openQuiz(null);
    if (p === 'result') return U.openQuiz(null, q.get('taille') || '34B');
    if (p === 'nofit') { U.openQuiz(null); st = { t: 'autre' }; return go(4); }
    setTimeout(auto, 2000);
  });
})();
