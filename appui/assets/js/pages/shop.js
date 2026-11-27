/* APPUI v2 — Sélecteurs partagés (accueil, fiche produit) : couleur (transition matière) et taille S–XXL */
(function () {
  var A = window.APPUI, $ = A.$, $$ = A.$$, P = A.product("seconde-peau");
  var DESC = {
    "Grège": "Le neutre qui disparaît sous les tons clairs comme sous le noir.",
    "Lait": "Un blanc cassé doux, pour les hauts clairs et les matières épaisses.",
    "Miel": "Un ton chaud, proche de nombreuses carnations : le plus invisible sous le blanc.",
    "Encre": "Un noir profond, pour le noir et les couleurs sombres."
  };
  /* Teintes de l'illustration vectorielle (vue éclatée) */
  var TONES = {
    "Grège": ["#D6CCC0", "#B4A99C", "#857A6E"], "Lait": ["#FFFAF2", "#EDE3D5", "#C4B6A4"],
    "Miel": ["#EBC497", "#CF9F6E", "#9A6B42"], "Encre": ["#5A504B", "#342D2A", "#1A1514"]
  };
  function setTone(c) {
    var t = TONES[c] || TONES["Grège"], s = document.documentElement.style;
    s.setProperty("--tone-hi", t[0]); s.setProperty("--tone", t[1]); s.setProperty("--tone-lo", t[2]);
  }
  var saved = A.store.get("appui_v2_couleur", null);
  A.couleurCourante = (saved && P.couleurs.some(function (c) { return c.nom === saved; })) ? saved : P.couleurs[0].nom;
  setTone(A.couleurCourante);

  A.colorPicker = function (o) {
    if (!o.sw) return;
    o.sw.innerHTML = P.couleurs.map(function (c) {
      return '<button type="button" class="sw" role="radio" aria-checked="false" data-c="' + c.nom + '" style="--c:' + c.hex + '" aria-label="' + c.nom + '"><i></i><span>' + c.nom + "</span></button>";
    }).join("");
    var knit = o.stage && $(".col-knit", o.stage);
    function set(c, anim) {
      A.couleurCourante = c; A.store.set("appui_v2_couleur", c); setTone(c);
      $$(".sw", o.sw).forEach(function (b) { var on = b.getAttribute("data-c") === c; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
      if (o.stage) $$(".col-img", o.stage).forEach(function (im) { im.classList.toggle("is-on", im.getAttribute("data-c") === c); });
      if (o.stage) o.stage.style.setProperty("--halo", (P.couleurs.filter(function (x) { return x.nom === c; })[0] || {}).hex);
      if (knit && anim && !A.reduced) { knit.classList.remove("go"); void knit.offsetWidth; knit.classList.add("go"); }
      if (o.name) o.name.textContent = c;
      if (o.desc) o.desc.textContent = DESC[c] || "";
      if (o.onChange) o.onChange(c);
    }
    o.sw.addEventListener("click", function (e) { var b = e.target.closest(".sw"); if (b) set(b.getAttribute("data-c"), true); });
    o.sw.addEventListener("keydown", function (e) {
      if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return; e.preventDefault();
      var bs = $$(".sw", o.sw), i = bs.indexOf(document.activeElement), n = (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length;
      bs[n].focus(); set(bs[n].getAttribute("data-c"), true);
    });
    set(A.couleurCourante, false);
    return { set: set };
  };

  A.sizePicker = function (box, hint) {
    var cur = null, me = A.maTaille();
    box.innerHTML = P.tailles_lettres.map(function (l) { return '<button type="button" class="sz" role="radio" aria-checked="false" data-l="' + l + '">' + l + (me && me.lettre === l ? '<small>la vôtre</small>' : "") + "</button>"; }).join("");
    function set(l) {
      cur = l; box.classList.remove("is-err");
      $$(".sz", box).forEach(function (b) { var on = b.getAttribute("data-l") === l; b.setAttribute("aria-checked", on); });
      if (hint) {
        var i = window.APPUI_SIZING.lettreInfo(l), mine = A.maTaille();
        hint.innerHTML = i ? "Taille " + l + " · sous-poitrine " + i.sous + " cm · poitrine " + i.poitrine + " cm" + (mine && mine.lettre === l ? " · <b>votre taille</b>" : "") + ' — <a href="guide-des-tailles.html">guide</a>' : "";
      }
    }
    box.addEventListener("click", function (e) { var b = e.target.closest(".sz"); if (b) set(b.getAttribute("data-l")); });
    if (me && me.lettre && P.tailles_lettres.indexOf(me.lettre) > -1) set(me.lettre);
    return {
      get: function () { return cur; }, set: set,
      flag: function () { box.classList.remove("is-err"); void box.offsetWidth; box.classList.add("is-err"); if (hint) hint.innerHTML = 'Choisissez une taille — ou <a href="trouver-ma-taille.html">trouvez-la en 2 minutes</a>.'; }
    };
  };
})();
