/* Données de démonstration Tympan. Prix et règles : démonstration, marque fictive. */
(function (root) {
  var TBC = 'à confirmer';
  var D = {
    shipping: { threshold: 100, fee: 4.9 },
    cats: [
      { id: 'casque', label: 'Casque' },
      { id: 'accessoires', label: 'Accessoires' },
      { id: 'pieces', label: 'Pièces détachées' }
    ],
    products: [
      {
        id: 't1', cat: 'casque', name: 'Tympan Un', kind: 'Casque fermé, circum-auriculaire', price: 349,
        tags: 'casque audio fermé sans fil filaire',
        blurb: 'Le casque qui montre ses pièces : capot, carte, moteur, membrane, grille, coussinet.',
        variantLabel: 'Coloris',
        variants: [
          { id: 'alu', label: 'Aluminium', hex: '#C9CCD1' },
          { id: 'graphite', label: 'Graphite', hex: '#2A2D33' },
          { id: 'cobalt', label: 'Cobalt', hex: '#2F5BFF' }
        ],
        views: [
          ['face', 'Casque Tympan Un vu de face (placeholder)'],
          ['profil', 'Casque Tympan Un vu de profil (placeholder)'],
          ['detail', 'Détail de la grille acoustique (placeholder)'],
          ['boite', 'Casque dans son étui (placeholder)']
        ],
        desc: 'Tympan Un est un casque fermé conçu autour d’une idée : chaque couche doit pouvoir être nommée, et les pièces d’usure remplacées. Cette fiche est une maquette : les valeurs chiffrées sont à confirmer.',
        specs: [
          ['Type', 'Fermé, circum-auriculaire'],
          ['Transducteur', 'Dynamique'],
          ['Liaison', 'Sans fil et filaire (jack 3,5 mm)'],
          ['Recharge', 'USB-C'],
          ['Coussinets', 'Remplaçables, vendus séparément'],
          ['Autonomie', TBC],
          ['Poids', TBC],
          ['Taille du transducteur', TBC]
        ],
        box: ['Casque Tympan Un', 'Étui souple', 'Câble USB-C de recharge', 'Câble jack 3,5 mm', 'Notice']
      },
      {
        id: 'etui', cat: 'accessoires', name: 'Étui rigide', kind: 'Accessoire', price: 39,
        tags: 'étui rangement transport',
        blurb: 'Une coque rigide pour ranger et transporter Tympan Un.',
        variants: [], views: [['1', 'Étui rigide (placeholder)']],
        desc: 'Un étui rigide pour Tympan Un. Dimensions et matière : à confirmer.',
        specs: [['Compatible', 'Tympan Un'], ['Dimensions', TBC], ['Matière', TBC]], box: null
      },
      {
        id: 'coussinets', cat: 'pieces', name: 'Coussinets de rechange', kind: 'Pièce détachée, la paire', price: 29,
        tags: 'coussinets mousse oreilles pièce rechange',
        blurb: 'La paire de coussinets, à remplacer quand ils s’usent.',
        variantLabel: 'Coloris',
        variants: [
          { id: 'alu', label: 'Aluminium', hex: '#C9CCD1' },
          { id: 'graphite', label: 'Graphite', hex: '#2A2D33' }
        ],
        views: [['1', 'Paire de coussinets (placeholder)']],
        desc: 'Les coussinets sont la seule pièce en contact avec l’oreille, donc la première à s’user. Vendus par paire. Matière : à confirmer.',
        specs: [['Compatible', 'Tympan Un'], ['Contenu', 'Une paire (gauche et droite)'], ['Matière', TBC]], box: null
      },
      {
        id: 'arceau', cat: 'pieces', name: 'Arceau de rechange', kind: 'Pièce détachée', price: 35,
        tags: 'arceau serre-tête pièce rechange',
        blurb: 'L’arceau complet, pour remplacer sans changer de casque.',
        variantLabel: 'Coloris',
        variants: [
          { id: 'alu', label: 'Aluminium', hex: '#C9CCD1' },
          { id: 'graphite', label: 'Graphite', hex: '#2A2D33' }
        ],
        views: [['1', 'Arceau (placeholder)']],
        desc: 'L’arceau de Tympan Un, vendu seul. Matière et masse : à confirmer.',
        specs: [['Compatible', 'Tympan Un'], ['Matière', TBC]], box: null
      },
      {
        id: 'cable', cat: 'accessoires', name: 'Câble jack 3,5 mm', kind: 'Accessoire', price: 19,
        tags: 'câble jack filaire',
        blurb: 'Pour écouter en filaire, sans batterie.',
        variantLabel: 'Longueur',
        variants: [
          { id: 'court', label: 'Court', hex: null },
          { id: 'long', label: 'Long', hex: null }
        ],
        views: [['1', 'Câble jack (placeholder)']],
        desc: 'Un câble filaire pour Tympan Un. Longueurs exactes : à confirmer.',
        specs: [['Connecteurs', 'Jack 3,5 mm'], ['Longueur court', TBC], ['Longueur long', TBC]], box: null
      },
      {
        id: 'support', cat: 'accessoires', name: 'Support de bureau', kind: 'Accessoire', price: 45,
        tags: 'support bureau rangement',
        blurb: 'Un socle pour poser le casque sans le plier.',
        variants: [], views: [['1', 'Support de bureau (placeholder)']],
        desc: 'Un socle de bureau pour Tympan Un. Dimensions et matière : à confirmer.',
        specs: [['Compatible', 'Tympan Un'], ['Dimensions', TBC], ['Matière', TBC]], box: null
      }
    ]
  };

  D.get = function (id) {
    for (var i = 0; i < D.products.length; i++) if (D.products[i].id === id) return D.products[i];
    return null;
  };
  D.variant = function (p, vid) {
    if (!p.variants.length) return null;
    for (var i = 0; i < p.variants.length; i++) if (p.variants[i].id === vid) return p.variants[i];
    return p.variants[0];
  };
  /* Images : t1-<coloris>-<vue>.svg pour le casque, <id>-<n>[-<coloris>].svg sinon. */
  D.images = function (p, vid) {
    var v = D.variant(p, vid), out = [];
    p.views.forEach(function (w) {
      var f;
      if (p.id === 't1') f = 't1-' + (w[0] === 'boite' ? 'boite' : v.id + '-' + w[0]);
      else f = p.id + '-' + w[0] + (v && v.hex ? '-' + v.id : '');
      out.push({ src: 'assets/img/' + f + '.svg', alt: w[1], w: 800, h: 1000 });
    });
    return out;
  };
  D.price = function (n) {
    return n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/ /g, ' ') + ' €';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.TYMPAN = D;
})(typeof window !== 'undefined' ? window : this);
