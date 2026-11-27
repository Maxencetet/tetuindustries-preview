/* APPUI — Home */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS;
  var bras = P.filter(function (p) { return p.type === "soutien-gorge"; });

  var M = [
    { n: 1, t: "Léger", d: "Pour la maison, le week-end. Souvent sans armature, du A au C." },
    { n: 2, t: "Modéré", d: "Pour la journée. Il porte par en dessous, sans comprimer." },
    { n: 3, t: "Ferme", d: "Toute la journée, bonnets D et plus. Bande large, côtés doublés." }
  ];
  document.getElementById("maintien-grid").innerHTML = M.map(function (m) {
    var nb = bras.filter(function (p) { return p.maintien === m.n; }).length;
    return '<a class="maintien-card" href="collection.html?maintien=' + m.n + '">' +
      '<div class="top"><span class="num">' + m.n + '<span class="sr-only"> sur 3</span></span>' + A.maintienHTML(m.n, { size: "lg", court: true }) + "</div>" +
      "<h3>Maintien " + m.n + " — " + m.t + "</h3><p>" + m.d + '</p><span class="link--mono">' + nb + " modèle" + (nb > 1 ? "s" : "") + " →</span></a>";
  }).join("");

  var best = bras.filter(function (p) { return p.best_seller; }).sort(function (a, b) { return a.best_seller - b.best_seller; }).slice(0, 4);
  document.getElementById("best-sellers").innerHTML = best.map(function (p) { return A.card(p); }).join("");

  var f = document.getElementById("nl-form");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = document.getElementById("nl-mail"), msg = document.getElementById("nl-msg");
    if (!/^\S+@\S+\.\S+$/.test(m.value)) { m.setAttribute("aria-invalid", "true"); msg.textContent = "Vérifiez votre adresse e-mail."; m.focus(); return; }
    m.removeAttribute("aria-invalid");
    msg.textContent = "Merci. Prototype : aucun e-mail n'est envoyé. En production, votre code arrive dans quelques minutes.";
    m.value = "";
  });
})();
