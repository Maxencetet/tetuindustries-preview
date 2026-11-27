/* ==========================================================================
   APPUI — Logique de taille (da.md §7 et §8)
   Paramètres à recaler sur la grille du fournisseur après mesure des échantillons.
   ========================================================================== */
(function () {
  var PAS_BONNET = 3.0;    // 3 cm (grille Chantelle) ; 2.0 si grille « calculateur »
  var CENTRE_A = 12.0;     // différence poitrine − tour de dos EU au centre du bonnet A
  var BONNETS = ["A", "B", "C", "D", "E", "F"];
  var DOS_DISPO = [80, 85, 90, 95, 100, 105];
  var SEUIL_LIMITE = 1.0;  // cm

  // Tableau principal (tour de poitrine, cm) — da.md §7.2
  var TABLE = {
    80: { sous: "63–67", A: "76–78", B: "79–81", C: "82–84", D: "85–87", E: "88–90", F: "91–93" },
    85: { sous: "68–72", A: "81–83", B: "84–86", C: "87–89", D: "90–92", E: "93–95", F: "96–98" },
    90: { sous: "73–77", A: "86–88", B: "89–91", C: "92–94", D: "95–97", E: "98–100", F: "101–103" },
    95: { sous: "78–82", A: "91–93", B: "94–96", C: "97–99", D: "100–102", E: "103–105", F: "106–108" },
    100: { sous: "83–87", A: "96–98", B: "99–101", C: "102–104", D: "105–107", E: "108–110", F: "111–113" },
    105: { sous: "88–92", A: "101–103", B: "104–106", C: "107–109", D: "110–112", E: "113–115", F: "116–118" }
  };
  var INTL = { 80: ["65", "30"], 85: ["70", "32"], 90: ["75", "34"], 95: ["80", "36"], 100: ["85", "38"], 105: ["90", "40"] };

  function arrondi5(x) { return 5 * Math.floor((x + 2.5) / 5); }
  function bonnetLettre(i) { return i < 0 ? (i === -1 ? "AA" : "<AA") : (i < BONNETS.length ? BONNETS[i] : (i === 6 ? "G" : ">G")); }
  function parse(t) { var m = /^(\d{2,3})([A-G]{1,2})$/.exec(t || ""); return m ? { dos: +m[1], i: m[2] === "AA" ? -1 : "ABCDEFG".indexOf(m[2]) } : null; }
  function volume(dos, i) { return dos / 5 + i; }

  function depuisMesures(sp, p) {
    var dosEu = arrondi5(sp);
    var diff = p - dosEu;
    var i = Math.floor((diff - (CENTRE_A - PAS_BONNET / 2)) / PAS_BONNET);
    var limite = Math.abs(((sp + 2.5) % 5) - 2.5) >= 2.5 - SEUIL_LIMITE;
    return { dos: dosEu + 15, i: i, limite: limite };
  }

  /* Calculateur simple (2 champs) */
  function calculer(sp, p) {
    sp = parseFloat(String(sp).replace(",", ".")); p = parseFloat(String(p).replace(",", "."));
    if (!(sp > 50 && sp < 130) || !(p > 60 && p < 160)) return { erreur: "Indiquez deux mesures en centimètres (sous-poitrine entre 50 et 130, poitrine entre 60 et 160)." };
    if (p <= sp) return { erreur: "Le tour de poitrine doit être plus grand que le tour sous-poitrine. Vérifiez l'ordre des deux mesures." };
    var r = depuisMesures(sp, p);
    var horsGamme = r.i < 0 || r.i > 5 || DOS_DISPO.indexOf(r.dos) === -1;
    var taille = r.dos + bonnetLettre(r.i);
    return {
      taille: taille,
      hors_gamme: horsGamme,
      soeur_large: (r.i > 0 && DOS_DISPO.indexOf(r.dos + 5) > -1) ? (r.dos + 5) + bonnetLettre(r.i - 1) : null,
      soeur_serree: (r.i < 5 && DOS_DISPO.indexOf(r.dos - 5) > -1) ? (r.dos - 5) + bonnetLettre(r.i + 1) : null,
      limite: r.limite
    };
  }

  function soeurs(taille) {
    var t = parse(taille); if (!t) return [];
    var out = [];
    if (t.i > 0 && DOS_DISPO.indexOf(t.dos + 5) > -1) out.push({ taille: (t.dos + 5) + bonnetLettre(t.i - 1), sens: "bande plus large" });
    if (t.i < 5 && DOS_DISPO.indexOf(t.dos - 5) > -1) out.push({ taille: (t.dos - 5) + bonnetLettre(t.i + 1), sens: "bande plus serrée" });
    return out;
  }

  /* ---------- Disponibilité d'une taille dans un produit ---------- */
  function estIndispo(p, taille, couleur) {
    return p.indisponibles.indexOf(taille) > -1 || (couleur && p.indisponibles.indexOf(couleur + ":" + taille) > -1);
  }
  function dispoDans(p, taille, couleur) {
    if (p.type !== "soutien-gorge") return false;
    if (p.correspondance) {
      for (var k in p.correspondance) {
        if (p.correspondance[k].indexOf(taille) > -1 && !estIndispo(p, k, couleur)) return k;
      }
      return false;
    }
    var t = parse(taille); if (!t) return false;
    var ok = p.tours_dos.indexOf(t.dos) > -1 && p.bonnets.indexOf(bonnetLettre(t.i)) > -1;
    if (!ok) return false;
    if (couleur) return !estIndispo(p, taille, couleur) ? taille : false;
    // au moins une couleur dispo
    for (var c = 0; c < p.couleurs.length; c++) if (!estIndispo(p, taille, p.couleurs[c].nom)) return taille;
    return false;
  }

  /* ---------- Quiz : recommandation (da.md §8.2) ---------- */
  var RAISONS = {
    glissent: "vos bretelles glissent : ses bretelles sont rapprochées ou en dos nageur",
    baille: "vos bonnets baillent en haut : il est coupé plus bas",
    deborde: "votre bonnet déborde : il emboîte tout le sein",
    armature_sur_sein: "l'armature vous appuie sur le sein : celui-ci tient sans armature, ou avec un bonnet plus profond",
    pont_decolle: "votre pont central décolle : son pont est bas et étroit",
    creusent: "vos bretelles creusent : la bande porte davantage, les bretelles sont plus larges"
  };
  var FORMES = {
    pleine: "pleine en haut et en bas", plus_pleine_bas: "plus pleine en bas", ecartee: "écartée",
    rapprochee: "rapprochée", asymetrique: "avec deux seins de volume différent"
  };

  function recommander(r, catalogue) {
    var dos, i, limite, mesures = !!(r.sous_poitrine && r.poitrine);
    if (mesures) {
      var m = depuisMesures(+r.sous_poitrine, +r.poitrine); dos = m.dos; i = m.i; limite = m.limite;
    } else if (r.actuelle_dos && r.actuelle_bonnet) {
      dos = +r.actuelle_dos; i = r.actuelle_bonnet === "AA" ? -1 : "ABCDEFG".indexOf(r.actuelle_bonnet); limite = true;
    } else {
      return { statut: "mesure_requise" };
    }
    var base = { dos: dos, i: i };

    if (limite || !mesures) {
      if (r.bande === "remonte" || r.bande === "agrafe_serree") { dos -= 5; i += 1; }
      else if (r.bande === "serre") { dos += 5; i -= 1; }
    }
    var bonnets = r.bonnets || [];
    if (!mesures) {
      if (bonnets.indexOf("baille") > -1) i -= 1;
      if (bonnets.indexOf("deborde") > -1 || bonnets.indexOf("armature_sur_sein") > -1) i += 1;
    }

    var alerte = null;
    if (mesures && r.actuelle_dos && r.actuelle_bonnet) {
      var ia = r.actuelle_bonnet === "AA" ? -1 : "ABCDEFG".indexOf(r.actuelle_bonnet);
      if (Math.abs(volume(dos, i) - volume(+r.actuelle_dos, ia)) >= 2 || Math.abs(dos - r.actuelle_dos) >= 10) {
        alerte = { mesure: dos + bonnetLettre(i), portee: r.actuelle_dos + r.actuelle_bonnet };
      }
    }

    if (i < 0 || i > 5 || DOS_DISPO.indexOf(dos) === -1) {
      return { statut: "hors_gamme", taille: dos + bonnetLettre(i) };
    }
    var taille = dos + BONNETS[i];
    var soeur;
    if (r.bande === "serre" || r.bande === "juste") soeur = (i > 0 && dos < 105) ? { taille: (dos + 5) + BONNETS[i - 1], sens: "si la bande vous serre" } : null;
    else soeur = (i < 5 && dos > 80) ? { taille: (dos - 5) + BONNETS[i + 1], sens: "si la bande vous semble lâche" } : null;
    if (!soeur) soeur = soeurs(taille)[0] ? { taille: soeurs(taille)[0].taille, sens: soeurs(taille)[0].sens } : null;

    var problemes = bonnets.filter(function (b) { return b !== "ok"; });
    if (r.bretelles && r.bretelles !== "ok") problemes.push(r.bretelles);
    var maintien = +r.maintien || 2;

    var candidats = catalogue.filter(function (p) { return p.type === "soutien-gorge" && dispoDans(p, taille); });
    function score(p) {
      var s = 0;
      s += p.maintien === maintien ? 3 : (Math.abs(p.maintien - maintien) === 1 ? 1 : -5);
      if (r.armatures === "non" && p.armatures) s -= 10;
      if (r.armatures === "oui" && !p.armatures) s -= 2;
      var mf = p.metafields;
      if (r.forme && mf.formes_conseillees && mf.formes_conseillees.indexOf(r.forme) > -1) s += 2;
      problemes.forEach(function (pb) { if (mf.problemes_resolus && mf.problemes_resolus.indexOf(pb) > -1) s += 2; });
      if (i >= 3 && p.maintien === 1) s -= 3;
      return s;
    }
    var classes = candidats.map(function (p) { return { p: p, s: score(p) }; }).sort(function (a, b) { return b.s - a.s; });
    var modele = classes[0] ? classes[0].p : null;

    var pourquoi = [];
    if (modele) {
      problemes.forEach(function (pb) {
        if (modele.metafields.problemes_resolus.indexOf(pb) > -1 && RAISONS[pb]) pourquoi.push(RAISONS[pb]);
      });
      if (r.forme && modele.metafields.formes_conseillees.indexOf(r.forme) > -1) pourquoi.push("il convient à une poitrine " + FORMES[r.forme]);
      if (modele.maintien === maintien) pourquoi.push("il a le maintien que vous cherchez (" + maintien + "/3)");
      if (r.armatures === "non" && !modele.armatures) pourquoi.push("il n'a pas d'armature");
    }

    return {
      statut: "ok",
      taille: taille,
      soeur: soeur,
      modele: modele,
      alternative: classes[1] ? classes[1].p : null,
      nb_modeles: candidats.length,
      pourquoi: pourquoi,
      alerte: alerte,
      confiance: mesures && !limite ? "haute" : "moyenne",
      ajuste: (base.dos !== dos || base.i !== i)
    };
  }

  /* ---------- Taille lettre S–XXL (mode par défaut, PIVOT) ----------
     Correspondance À CONFIRMER : products.js → APPUI_LETTRES. Les plages en cm sont
     DÉDUITES de la grille de référence ci-dessus (TABLE), pas mesurées sur le produit. */
  function LET() { return window.APPUI_LETTRES || {}; }
  function lettreDe(taille) {
    var L = LET(), k; for (k in L) if (L[k].indexOf(taille) > -1) return k;
    var t = parse(taille); if (!t) return null;
    /* hors grille : lettre dont le volume moyen est le plus proche */
    var best = null, d = 1e9, v = volume(t.dos, t.i);
    for (k in L) L[k].forEach(function (x) { var q = parse(x), e = Math.abs(volume(q.dos, q.i) - v) + Math.abs(q.dos - t.dos) / 50; if (e < d) { d = e; best = k; } });
    return best;
  }
  function lettreInfo(l) {
    var tl = LET()[l]; if (!tl) return null;
    var smin = 1e9, smax = 0, pmin = 1e9, pmax = 0;
    tl.forEach(function (x) {
      var q = parse(x), row = TABLE[q.dos]; if (!row) return;
      var a = row.sous.split("–"), b = (row[bonnetLettre(q.i)] || "").split("–");
      smin = Math.min(smin, +a[0]); smax = Math.max(smax, +a[1]);
      if (b.length === 2) { pmin = Math.min(pmin, +b[0]); pmax = Math.max(pmax, +b[1]); }
    });
    return { lettre: l, tailles: tl, sous: smin + "–" + smax, poitrine: pmin + "–" + pmax };
  }

  /* ---------- Taille mémorisée (localStorage ; cookie/metafield en production) ---------- */
  var KEY = "appui_taille";
  function lireTaille() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function sauverTaille(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function effacerTaille() { try { localStorage.removeItem(KEY); } catch (e) {} }

  window.APPUI_SIZING = {
    PAS_BONNET: PAS_BONNET, BONNETS: BONNETS, DOS_DISPO: DOS_DISPO, TABLE: TABLE, INTL: INTL,
    calculer: calculer, soeurs: soeurs, recommander: recommander, parse: parse, bonnetLettre: bonnetLettre,
    dispoDans: dispoDans, estIndispo: estIndispo, lettreDe: lettreDe, lettreInfo: lettreInfo, lireTaille: lireTaille, sauverTaille: sauverTaille, effacerTaille: effacerTaille
  };
})();
