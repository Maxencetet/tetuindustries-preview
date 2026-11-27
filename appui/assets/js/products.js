/* ==========================================================================
   CATALOGUE — mono-produit (PIVOT-PRODUIT.md, 27/11).
   Le vrai produit : UN soutien-gorge « seconde peau » SANS ARMATURE.
   ⚠ PRODUIT D'EXEMPLE : prix, couleurs, tailles, composition, fermeture, coques,
     coutures = À CONFIRMER avec le fournisseur (échantillon en main).
     Les champs listés dans `a_confirmer` affichent un badge discret « à confirmer ».
     Ne JAMAIS remplacer un « à confirmer » par un chiffre non vérifié.
   Visuels : images d'ambiance générées, PAS le produit réel (badge « Visuel d'exemple »).
   construction-cacao.webp n'est plus utilisé (il montre une armature).

   Structure : { id, handle, nom, type, forme, sous_titre, maintien, armatures:false,
     couleurs:[{nom,hex,image}], galerie:[], tailles_lettres, correspondance (lettre → tailles FR),
     tours_dos/bonnets (mode « tour de dos × bonnet », voir APPUI_CONFIG.tailles.mode),
     indisponibles, prix, culotte_assortie, metafields, a_confirmer, exemple }
   ========================================================================== */
(function () {
  var C = window.APPUI_CONFIG || {}, T = C.tailles || {};
  var LET = {   /* lettre → tailles FR couvertes. À CONFIRMER sur la grille du fournisseur */
    S: ["80A", "80B", "80C", "85A"],
    M: ["80D", "85B", "85C", "90A", "90B"],
    L: ["85D", "85E", "90C", "95A", "95B"],
    XL: ["90D", "90E", "95C", "100A", "100B"],
    XXL: ["95D", "95E", "100C", "100D", "100E", "105A", "105B", "105C", "105D"]
  };
  window.APPUI_LETTRES = LET;
  var parLettre = T.mode !== "dos_bonnet";

  window.APPUI_PRODUCTS = [
    {
      id: "seconde-peau",
      handle: "le-seconde-peau",
      nom: "Le Seconde-peau",
      type: "soutien-gorge",
      forme: "Seconde-peau",
      sous_titre: "Sans armature, bonnets moulés, maille extensible",
      maintien: 2,
      armatures: false,
      couleurs: [   /* coloris à confirmer avec le fournisseur */
        { nom: "Grège", hex: "#BCB2A6", image: "sp-grege" },
        { nom: "Lait", hex: "#F0E8DC", image: "sp-lait" },
        { nom: "Miel", hex: "#D4A676", image: "sp-miel" },
        { nom: "Encre", hex: "#2E2826", image: "sp-encre" }
      ],
      /* visuels d'exemple générés (pas le produit réel). Écartés : construction-cacao et packshot-encre
         (armature/baleine apparente), packshot-argile (autre modèle, dos nageur). */
      galerie: ["seconde-peau-grege", "matiere-stretch", "seconde-peau-gamme", "coffret"]   /* v2 : sp-<couleur>.webp = détourage teinté du packshot grège (visuel d'exemple) */,
      tailles_lettres: parLettre ? ["S", "M", "L", "XL", "XXL"] : [],
      correspondance: parLettre ? LET : null,
      tours_dos: parLettre ? [] : [80, 85, 90, 95, 100, 105],
      bonnets: parLettre ? [] : ["A", "B", "C", "D", "E"],
      indisponibles: [],
      prix: (C.produit && C.produit.prix) || 35,
      culotte_assortie: "culotte-seconde-peau",
      best_seller: 1,
      metafields: {
        maintien_explication: "Pas d'armature : la tenue vient de la bande souple et des bonnets moulés. Niveau de maintien à confirmer à l'essai des échantillons.",
        matiere: "Maille extensible polyamide et élasthanne (pourcentages à confirmer) · Doublure douce côté peau (composition à confirmer)",
        fermeture: "Agrafes dans le dos ou à enfiler : à confirmer",
        bretelles: "Réglables (largeur à confirmer)",
        rembourrage: "Bonnets moulés — coques amovibles ou non : à confirmer",
        coutures: "Plates ou thermocollées : à confirmer",
        largeur_bande_cm: null,
        taille_mannequin: null,
        formes_conseillees: [],
        problemes_resolus: ["armature_sur_sein", "invisible", "glissent"],
        pour_vous_si: ["Les armatures vous gênent ou vous piquent", "Vous voulez un soutien-gorge qui ne se voit pas sous un haut fin", "Vous cherchez du confort pour la journée"],
        moins_pour_vous_si: ["Vous cherchez un effet push-up", "Vous voulez un maintien de sport"],
        entretien: "Lavage 30 °C en filet, bonnets fermés. Pas de sèche-linge. Séchage à plat. (Consignes définitives : étiquette du fournisseur, à confirmer.)",
        fabrication: null,
        description: "Pas d'armature, pas de couture qui marque : une maille qui épouse, des bonnets moulés qui gardent leur forme, une bande souple qui tient sans serrer."
      },
      a_confirmer: { prix: true, couleurs: true, tailles: true, matiere: true, fermeture: true, rembourrage: true, coutures: true, maintien: true },
      exemple: true
    },
    {
      id: "culotte-seconde-peau",
      handle: "la-culotte-seconde-peau",
      nom: "La Culotte seconde-peau",
      type: "culotte",
      forme: "Culotte",
      sous_titre: "Culotte assortie, même maille sans couture apparente (option)",
      maintien: null,
      armatures: null,
      couleurs: [
        { nom: "Grège", hex: "#B9B0A6", image: null },
        { nom: "Lait", hex: "#EFE7DC", image: null },
        { nom: "Miel", hex: "#D9B48F", image: null },
        { nom: "Encre", hex: "#1C1917", image: null }
      ],
      galerie: [],
      tours_dos: [],
      bonnets: [],
      tailles_lettres: ["S", "M", "L", "XL", "XXL"],
      indisponibles: [],
      prix: (C.produit && C.produit.prix_culotte) || 15,
      soutien_assorti: "seconde-peau",
      culotte_assortie: null,
      metafields: {
        matiere: "Même maille que le soutien-gorge (composition à confirmer) · Fond coton (à confirmer)",
        fermeture: "—",
        bretelles: "—",
        taille_mannequin: null,
        entretien: "Lavage 30 °C en filet.",
        fabrication: null,
        description: "La culotte du Seconde-peau, même maille. Livrée sous protection d'hygiène scellée. Option : à confirmer avec le fournisseur."
      },
      a_confirmer: { prix: true, couleurs: true, tailles: true, matiere: true },
      exemple: true
    }
  ];
})();

/* Tableau culottes (tour de hanches, cm) — exemple, à mesurer sur échantillon */
window.APPUI_CULOTTE_TAILLES = { S: "88–94", M: "95–101", L: "102–108", XL: "109–115", XXL: "116–122" };
