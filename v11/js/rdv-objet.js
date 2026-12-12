/* Rendez-vous (v11, 12/12) : l'objet choisi est ajouté à l'objet de l'e-mail de demande de créneau.
   En attendant l'URL de réservation définitive, le lien est un mailto (attribut data-cal-placeholder). */
(function () {
  var d = document, link = d.getElementById('cal-link');
  if (!link) return;
  var base = 'mailto:contact@tetuindustries.com?subject=';
  var subject = 'Rendez-vous 30 minutes';
  var status = d.getElementById('cal-status');
  var radios = d.querySelectorAll('input[name="objet"]');
  function upd(r) {
    if (!r || !r.checked) return;
    link.setAttribute('href', base + encodeURIComponent(subject + ' : ' + r.value));
    if (status) status.textContent = 'Objet choisi : ' + r.value + '. Il est ajouté à l’objet de l’e-mail.';
  }
  Array.prototype.forEach.call(radios, function (r) {
    r.addEventListener('change', function () { upd(r); });
    upd(r); /* bouton Retour du navigateur : choix déjà coché */
  });
})();
