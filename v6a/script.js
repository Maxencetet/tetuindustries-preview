(function () {
  var NB = ' ';
  // Menu mobile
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

  // FAQ : une seule réponse ouverte à la fois
  var faq = document.querySelectorAll('.faq details');
  faq.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  // Simulateur de devis : uniquement les prix d'entrée déjà publics
  var form = document.getElementById('sim');
  var out = document.getElementById('sim-out');
  if (form && out) {
    var PRICE = { sig: 2900, plus: 3500 };
    var fmt = function (n) { return n.toLocaleString('fr-FR').replace(/[  ]/g, NB) + NB + '€ HT'; };
    var val = function (n) { return form.querySelector('input[name="' + n + '"]:checked').value; };
    var render = function () {
      var projet = val('projet'), pack = val('pack'), audit = val('audit');
      var plus = pack === 'plus';
      var h = '<p class="sim-k">Votre projet</p>';
      h += '<p class="sim-price">Dès ' + fmt(PRICE[pack]) + '</p>';
      h += '<ul>';
      h += '<li><b>Formule ' + (plus ? 'Signature+' : 'Signature') + '.</b> ' + (plus ? 'Tout Signature, sections sur mesure listées au devis, migration des produits et des clients, suivi Meta et GA4.' : 'Jusqu’à 8 gabarits de page, thème sur mesure, formation d’1' + NB + 'h.') + '</li>';
      h += '<li><b>Délai.</b> ' + (plus ? '4' : '3') + ' semaines à partir du devis signé et des contenus reçus.</li>';
      h += '<li><b>Haut de fourchette.</b> <span class="slot">[à confirmer au devis]</span> : il dépend du périmètre (sections sur mesure, volume de migration).</li>';
      if (projet === 'neuve') {
        h += '<li><b>Nouvelle boutique.</b> Je la crée puis je la transfère à votre nom.</li>';
      } else {
        h += '<li><b>Refonte.</b> Votre boutique actuelle reste en ligne pendant la construction. ' + (plus ? 'La migration des produits et des clients est écrite au devis.' : 'Migration des produits et des clients : Signature+ la couvre ; en Signature, <span class="slot">[à confirmer à l’appel]</span>.') + '</li>';
      }
      if (audit === 'oui') {
        h += '<li><b>Audit : ' + fmt(390) + '.</b> Rapport et restitution de 30' + NB + 'min. Déduit du devis si vous signez ensuite <span class="slot">[délai à confirmer]</span>. Je n’additionne donc pas les deux.</li>';
      }
      h += '</ul>';
      h += '<p class="sim-fine">Ce n’est pas un devis : le prix fixe est annoncé après l’appel. Non inclus : abonnement Shopify, thème et applications payantes, photos et rédaction (sur devis). TVA non applicable, art. L. 223 et s. du CIBS. Paiement en deux fois, 40' + NB + '% / 60' + NB + '% <span class="slot">[à confirmer]</span>.</p>';
      out.innerHTML = h;
    };
    form.addEventListener('change', render);
    render();
  }
})();
