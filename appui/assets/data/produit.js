/* APPUI · données produit et config — SOURCE UNIQUE côté site.
   Pour changer de fournisseur (ex. Huiland), on remplace ce fichier ; les pages ne bougent pas.
   Source interne : AliExpress 1005008729815756 (XIZOU NO.7), relevé du 27/11/2026 (dossier interne, non publié). */
window.APPUI = {
  config: {
    // Prix de vente TTC (€). null = « Prix à confirmer » affiché. Reco Cook 35 € NON validée par Max.
    prix: null,
    devise: "€",
    // Seuil de livraison offerte (€). null = ligne masquée partout (bandeau, panier, FAQ, fiche).
    seuil_livraison_offerte: 45,     // validé par Max 17h48
    // Récompense du jeu. null = formulation neutre ci-dessous.
    recompense: "−10 % sur votre première commande",   // validé par Max 17h48, contre l'e-mail
    recompense_neutre: "Recevez votre offre de bienvenue par e-mail.",
    delai_livraison: null,           // null = « Délais communiqués avant paiement » (à confirmer, jamais plus court que le fournisseur)
    retours_jours: 14,               // droit légal de rétractation (art. L221-18 C. conso)
    popup: { scroll_pct: 30, delai_s: 90, une_fois_par_session: true, desactiver_trafic_payant: false },
    pixel_meta: { actif: false }      // emplacement seulement, consentement d'abord, aucun envoi
  },
  produit: {
    handle: "le-seconde-peau",
    nom: "Le Seconde-peau",
    accroche: "Sans armature, sans couture visible. Des bonnets moulés, une bande douce, et rien qui marque sous un t-shirt.",
    composition: "Polyester et acrylique, détail à confirmer",
    construction: ["Sans armature", "Bonnets moulés 3/4", "Coussinets amovibles", "Fermeture dos à agrafes, avec rallonge", "Bretelles réglables"],
    entretien: null /* à confirmer : non indiqué sur la fiche fabricant */,
    bonnets_note: "Ce modèle est conçu pour les bonnets A et B.",
    // Coloris vendus : Beige nude (libellé provisoire, Max ; XIZOU K01-Beige, nude pêche ; hex échantillonné sur lot2, à confirmer) et Noir (K01-black). Aucun autre.
    coloris: [
      { id: "beige",  nom: "Beige nude", hex: "#DAC8B1", principal: true, actif: true, image: "coloris-beige-4x5", vignette: "coloris-beige-1x1" },
      { id: "noir",   nom: "Noir",  hex: "#18191D", actif: true, image: "coloris-noir-4x5", vignette: "coloris-noir-1x1" }
    ],
    // Étiquettes XIZOU (tour 32–38 × bonnet A/B). Équivalence FR du tour : indicative (Cook), à confirmer sur échantillon.
    tailles: [
      { id: "32A", tour: "32", bonnet: "A", fr: "85A", cm_poitrine: "71–75", cm_sous_poitrine: "64–68" },
      { id: "32B", tour: "32", bonnet: "B", fr: "85B", cm_poitrine: "72–77", cm_sous_poitrine: "66–70" },
      { id: "34A", tour: "34", bonnet: "A", fr: "90A", cm_poitrine: "75–79", cm_sous_poitrine: "68–72" },
      { id: "34B", tour: "34", bonnet: "B", fr: "90B", cm_poitrine: "76–81", cm_sous_poitrine: "71–75" },
      { id: "36A", tour: "36", bonnet: "A", fr: "95A", cm_poitrine: "79–83", cm_sous_poitrine: "72–76" },
      { id: "36B", tour: "36", bonnet: "B", fr: "95B", cm_poitrine: "80–85", cm_sous_poitrine: "75–80" },
      { id: "38A", tour: "38", bonnet: "A", fr: "100A", cm_poitrine: "84–88", cm_sous_poitrine: "76–82" },
      { id: "38B", tour: "38", bonnet: "B", fr: "100B", cm_poitrine: "86–90", cm_sous_poitrine: "79–85" }
    ],
    tableau_cm_source: "Tableau publié par le fabricant sur sa fiche (mesures en cm, cités tels quels).",
    // Galerie (Milo 17h46/17h49) : face, dos/agrafes, bretelle, coussinet (montre l'intérieur) ; coloris 4x5 en tête selon le choix, 1x1 en vignettes/swatches. Images 800 px : jamais étirées.
    // Retirés par Milo 17h49 : interieur-bonnet, flanc-matiere. Les -lanczos sont interdits (agrandis).
    // Galerie (Cook 18h08) : 4 images, pack fiche validé. Pas de profil, pas de dos complet. Zoom désactivé (sources 800 px agrandies).
    galerie: [
      { vue: "Face", image: "fiche-01-face", alt: "Le Seconde-peau beige nude, vue de face" },
      { vue: "Dos et agrafes", image: "fiche-02-dos", alt: "Le dos : bande souple et fermeture à agrafes" },
      { vue: "Matière", image: "fiche-03-detail-matiere", alt: "Détail de la maille lisse et du bonnet moulé" },
      { vue: "Noir", image: "fiche-coloris-noir", alt: "Le Seconde-peau en noir, vue de face" }
    ],
    // Vues éditoriales plus bas sur la page (hors galerie) : lot 1
    editorial: ["bretelle", "coussinet-bonnet", "dos-agrafes-1x1"],
    zoom: false,
    // Image de tête par coloris (remplace la 1re vue quand on change de coloris). Zoom : uniquement les fiche-* en 1600 px.
    tete_par_coloris: { beige: "fiche-01-face", noir: "fiche-coloris-noir" },
    // Hero (validé Milo 17h49) : UN SEUL endroit à changer. Fond de l'image = Lait #F4EFE8, la section doit avoir exactement ce fond.
    hero: { desktop: "hero-face-16x9", mobile: "hero-face-4x5", alt: "Le Seconde-peau beige, vue de face, sur fond lait", fond: "#F4EFE8" },
    // Visuel secondaire plus bas (macro du flanc, 800 px natifs, en colonne, jamais plein écran)
    macro: { desktop: "hero-flanc-16x9", mobile: "hero-flanc-4x5", alt: "Flanc d'un seul tenant, maille lisse, en lumière latérale" }
  }
};
