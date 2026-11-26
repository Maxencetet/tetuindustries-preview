/* Menu mobile des pages publiques (seul script de la vitrine). Les espaces de démonstration utilisent app.js. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var pr = document.querySelector("[data-print]");   // bouton « Imprimer » de checklist.html
  if (pr) pr.addEventListener("click", function () { window.print(); });
  var btn = document.querySelector(".menu-toggle"), nav = document.getElementById("nav");
  if (!btn || !nav) return;
  function close() { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { close(); btn.focus(); } });
})();
