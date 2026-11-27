/* APPUI — commande-demo : récapitulatif du panier (lecture seule, aucun paiement, aucun envoi). */
(function () {
  "use strict";
  var A = window.APPUI, el = document.querySelector("[data-recap]"); if (!A || !el) return;
  function draw() {
    var C = A.cfg, it = window.APPUI_CART.items(); if (!it.length) { el.innerHTML = '<p class="vide">Votre panier est vide.</p>'; return; }
    var st = 0;
    var rows = it.map(function (x) { var pu = x.type === "culotte" ? C.produit.prix_culotte : C.produit.prix; st += pu * x.qty;
      return "<tr><td>" + (x.type === "culotte" ? "Culotte assortie" : C.produit.nom) + "<br><span class=\"fine\">" + A.couleur(x.couleur).nom + (x.taille ? " · " + x.taille : "") + "</span></td><td>× " + x.qty + "</td><td>" + A.eur(pu * x.qty) + "</td></tr>"; }).join("");
    var port = st >= C.livraison.seuil_offerte ? 0 : C.livraison.frais;
    el.innerHTML = '<table class="tbl"><tbody>' + rows + '<tr><td>Livraison</td><td></td><td>' + (port ? A.eur(port) : "Offerte") + '</td></tr><tr><td><b>Total TTC</b></td><td></td><td><b>' + A.eur(st + port) + '</b></td></tr></tbody></table><p class="demo-note">Prix et frais à confirmer.</p>';
  }
  draw(); window.addEventListener("storage", draw);
  var d = document.getElementById("panier"); if (d) d.addEventListener("close", draw);
})();
