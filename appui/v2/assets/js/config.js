/* ==========================================================================
   APPUI — Réglages boutique (prototype)

   ⚠ TOUTES LES VALEURS CI-DESSOUS SONT DES VALEURS PAR DÉFAUT, À CONFIRMER PAR MAX
     (fournisseur, commande test, Shopify Payments, comptable). Liste : ../../../A-COMPLETER.md (copie v2 du config.js du prototype v1)

   Ce fichier est la SEULE source des engagements commerciaux affichés sur le site :
   bandeau d'annonce, panier, fiches, réassurance, accueil, FAQ, livraison & retours,
   CGV (montants), checkout de démo.
   - Dans le HTML : <span data-cfg="seuil">60 €</span> → la valeur est réécrite au
     chargement (le texte par défaut sert seulement sans JavaScript).
     Clés disponibles : voir APPUI.cfgText() dans app.js.
   - Blocs conditionnels : data-if="colis_discret" / "en_3x" / "echange_taille" /
     "bienvenue" / "ensemble" → masqués si la valeur est fausse ou à 0.
   Ne PAS toucher aux délais LÉGAUX (rétractation 14 jours, remboursement 14 jours) :
   ils sont fixés par la loi et écrits en dur dans les pages juridiques.
   ========================================================================== */
window.APPUI_CONFIG = {
  devise: "€",

  /* Produit héros (PIVOT-PRODUIT.md) — TOUT EST À CONFIRMER avec le fournisseur.
     Référence marché observée : ~35 € TTC. Le badge « à confirmer » reste affiché
     tant que a_confirmer vaut true. */
  produit: {
    prix: 35,                   // € TTC (à confirmer)
    prix_culotte: 15,           // € TTC (option, à confirmer)
    a_confirmer: true           // true = badges « à confirmer » visibles (prix, tailles, couleurs, composition, délais)
  },

  /* Tailles : "lettres" (S–XXL, avec équivalence tour de dos × bonnet) ou "dos_bonnet" (80A…).
     La correspondance lettre → tailles FR est dans products.js (APPUI_LETTRES) : à confirmer. */
  tailles: { mode: "lettres" },

  /* Livraison — À CONFIRMER après commande test chez le fournisseur.
     Règle : on affiche le PIRE CAS RÉALISTE (recherche.md §3.4). */
  livraison: {
    seuil_offerte: 60,          // € TTC — « Livraison offerte dès 60 € » (défaut à confirmer)
    frais: 4.9,                 // € TTC sous le seuil (défaut à confirmer)
    preparation_jours_max: 3,   // jours ouvrés avant expédition (défaut à confirmer)
    livraison_jours_min: 7,     // « Livré en 7 à 12 jours ouvrés », préparation incluse (défaut à confirmer)
    livraison_jours_max: 12,
    pays: "France métropolitaine",
    transporteur: null          // null = non affiché. Ex. "Colissimo"
  },

  /* Échange / retour COMMERCIAL (≠ rétractation légale de 14 jours, qui reste fixe).
     On peut l'allonger (ex. 30), jamais le descendre sous 14. */
  retours: {
    delai_jours: 14,            // « Échange sous 14 jours » (défaut à confirmer)
    echange_taille: true,       // échange de taille proposé — faisabilité fournisseur à confirmer
    retour_offert: false        // false = frais de retour à la charge de la cliente
  },

  /* Emballage neutre — À CONFIRMER AVEC LE FOURNISSEUR.
     En dropshipping, rien ne garantit un carton sans marque ni mention « lingerie » tant que
     le fournisseur ne l'a pas confirmé PAR ÉCRIT (et vérifié sur une commande test).
     true par défaut pour le prototype ; si false, toute mention « Colis discret » disparaît
     du site (blocs data-if="colis_discret" + réassurance + FAQ). */
  colis_discret: true,

  paiement: {
    en_3x: true,                // « Paiement en 3× » — éligibilité Klarna / Alma / Shopify à confirmer
    en_3x_seuil: 50,            // € — montant minimum (défaut à confirmer)
    moyens: ["Visa", "Mastercard", "CB", "Apple Pay", "Google Pay", "PayPal"]
  },

  remises: {
    bienvenue_pct: 10,          // « −10 % bienvenue » : code par e-mail après inscription (jamais en prix barré). 0 = pas d'offre, pop-up désactivée
    ensemble_pct: 10            // « −10 % ensemble » sur la culotte achetée avec son soutien-gorge. 0 = pas d'avantage
  },

  /* Bandeau d'annonce : une phrase à la fois, formulations factuelles.
     Chaque message a une version longue (desktop) et une courte (mobile : 1 ligne à 390 px, ≤ 30 signes). */
  annonces: function (c) {
    var a = [{ long: "Livraison offerte dès " + c.livraison.seuil_offerte + " € · livrée en " + c.livraison.livraison_jours_min + " à " + c.livraison.livraison_jours_max + " jours ouvrés", court: "Livraison offerte dès " + c.livraison.seuil_offerte + " €" }];
    if (c.retours.echange_taille) a.push({ long: "Échange de taille sous " + c.retours.delai_jours + " jours · soutien-gorge non porté, avec étiquettes", court: "Échange de taille sous " + c.retours.delai_jours + " j" });
    if (c.paiement.en_3x) a.push({ long: "Paiement en 3× dès " + c.paiement.en_3x_seuil + " € (sous réserve d'acceptation)", court: "Paiement en 3× dès " + c.paiement.en_3x_seuil + " €" });
    return a;
  },

  contact: {
    email: null,                // null = non affiché. Ex. "bonjour@appui.fr"
    delai_reponse: "sous 48 h ouvrées"
  }
};
