/* APPUI — réglages (prototype). TOUTES les valeurs sont des RECOMMANDATIONS non validées par Max
   (Cook, OFFRE-POPUP.md, 27/11 17h) → a_confirmer: true = badges « à confirmer » visibles.
   Dans Shopify, ces valeurs deviennent des settings de thème / de section. */
window.APPUI_CONFIG = {
  a_confirmer: true,
  devise: "€",
  produit: { nom: "Le Seconde-peau", prix: 35, prix_culotte: 15 },
  couleurs: [
    { id: "grege", nom: "Grège", hex: "#CFC3B4" }  /* écart color-hex.liquid vs products.js (#B9B0A6) : à confirmer (Cook) */,
    { id: "lait",  nom: "Lait",  hex: "#EFE7DC" },
    { id: "miel",  nom: "Miel",  hex: "#D9B48F" },
    { id: "encre", nom: "Encre", hex: "#1C1917" }
  ],
  /* Grille lettre → tailles FR couvertes (copie de prototype/products.js) — À CONFIRMER sur échantillon */
  tailles: {
    S: ["80A", "80B", "80C", "85A"],
    M: ["80D", "85B", "85C", "90A", "90B"],
    L: ["85D", "85E", "90C", "95A", "95B"],
    XL: ["90D", "90E", "95C", "100A", "100B"],
    XXL: ["95D", "95E", "100C", "100D", "100E", "105A", "105B", "105C", "105D"]
  },
  livraison: { seuil_offerte: 45, frais: 4.9, jours_min: 7, jours_max: 12, preparation_max: 3 },
  echange_taille_jours: 14,
  colis_discret: true,      // à confirmer par écrit fournisseur
  en_3x: false,             // masqué en V1 (aucun compte Shopify)
  popup: {
    actif: true,
    scroll_pct: 30,         // Max : 30 % (Cook proposait 50 %)
    delai_s: 90,            // Max : 1 min 30 (Cook proposait 20 s)
    min_apres_load_s: 3,
    inactivite_s: 4,        // pas pendant une interaction galerie / sélecteurs
    memoire: "session",     // "session" (Max, défaut) ou "30j" (option Cook)
    max_auto: 1,
    bloquer_trafic_paye: false, // Barney : pas d'ouverture auto si utm_medium=paid (Meta juge le pop-up post-clic « basse qualité »), désactivé par défaut
    mobile_auto_au_chargement: false,
    recompense: "−10 % sur votre première commande",
    conditions: "Code envoyé par e-mail, 1re commande, 1 utilisation par cliente, non cumulable, valable 30 jours, hors frais de livraison.",
    code_placeholder: "BIENVENUE10"   // n'existe pas : placeholder
  }
};
