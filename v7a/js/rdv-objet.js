/* Rendez-vous : l'objet choisi préremplit la 1re question Calendly (?a1=). 0712 */
(function () {
  var d = document, cal = d.getElementById('cal-link');
  if (!cal) return;
  var base = cal.getAttribute('data-cal') || cal.getAttribute('href').split('?')[0];
  var status = d.getElementById('cal-status');
  var radios = d.querySelectorAll('input[name="objet"]');
  function upd(r) {
    if (!r || !r.checked) return;
    cal.setAttribute('href', base + '?a1=' + encodeURIComponent(r.value));
    if (status) status.textContent = 'Objet choisi : ' + r.value + '. Il sera repris sur Calendly.';
  }
  Array.prototype.forEach.call(radios, function (r) {
    r.addEventListener('change', function () { upd(r); });
    upd(r); /* bouton Retour du navigateur : choix déjà coché */
  });
})();
