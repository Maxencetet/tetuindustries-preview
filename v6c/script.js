(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
    });
  }
  var faq = document.querySelectorAll('.faq details');
  faq.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  // Calculateur de délai : Signature 3 semaines, Signature+ 4 semaines,
  // à partir du devis signé et des contenus reçus.
  var form = document.getElementById('delai');
  var out = document.getElementById('delai-out');
  if (form && out) {
    var fmt = function (d) {
      return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };
    var render = function () {
      var v = form.elements.recu.value;
      var w = form.elements.pack.value === 'plus' ? 4 : 3;
      var name = w === 4 ? 'Signature+' : 'Signature';
      if (!v) {
        out.innerHTML = '<p class="big">' + w + ' semaines</p><p>Indiquez la date à laquelle le devis est signé et vos contenus reçus : je calcule la mise en ligne visée.</p>';
        return;
      }
      var p = v.split('-');
      var start = new Date(+p[0], +p[1] - 1, +p[2]);
      var end = new Date(start.getTime());
      end.setDate(end.getDate() + w * 7);
      var shifted = false;
      var day = end.getDay();
      if (day === 6) { end.setDate(end.getDate() + 2); shifted = true; }
      if (day === 0) { end.setDate(end.getDate() + 1); shifted = true; }
      out.innerHTML = '<p class="f">' + name + ', ' + w + ' semaines à partir du ' + fmt(start) + '</p>' +
        '<p class="big">Mise en ligne visée : ' + fmt(end) + '</p>' +
        (shifted ? '<p>La date tombait un week-end : je prends le lundi suivant.</p>' : '') +
        '<p class="f">Estimation. Elle suppose que vos retours arrivent dans les délais convenus ; les jours fériés ne sont pas déduits. Le planning écrit figure dans votre espace Ma boutique.</p>';
    };
    form.addEventListener('input', render);
    form.addEventListener('change', render);
    render();
  }
})();
