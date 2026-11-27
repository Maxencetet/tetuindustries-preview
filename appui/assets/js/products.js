/* ==========================================================================
   PRODUITS D'EXEMPLE — à remplacer par les vrais produits sourcés.
   Prix = prix de vente indicatifs marché, pas des prix fournisseur.
   (Source : da.md §11. Les visuels sont des images d'ambiance générées :
    ils ne représentent PAS le produit réel. Badge « Visuel d'exemple » affiché.)

   Structure d'un produit :
   {
     id, handle, nom, type ("soutien-gorge" | "culotte"), forme,
     maintien (1–3 | null), armatures (true | false | null),
     couleurs: [{ nom, hex, image }]   // image = nom de fichier dans assets/img (sans extension), ou null
     tours_dos: [80, 85, …],  bonnets: ["A", …]   // tailles soutien-gorge
     tailles_lettres: ["S", …]                     // brassière & culottes
     correspondance: { S: ["80A", …] }             // brassière : lettre → tailles bonnets couvertes
     indisponibles: ["85F", "Encre:80A"]          // "taille" (toutes couleurs) ou "Couleur:taille"
     prix, culotte_assortie (id | null), soutien_assorti (id | null),
     metafields: { matiere, fermeture, bretelles, taille_mannequin (null tant que pas de shooting), conseil_taille (null tant que pas d'essayage), … },
     exemple: true
   }
   ========================================================================== */
window.APPUI_PRODUCTS = [
  {
    id: "triangle-01",
    handle: "le-triangle-01",
    nom: "Le Triangle 01",
    type: "soutien-gorge",
    forme: "Triangle",
    sous_titre: "Triangle en tulle double, sans rembourrage",
    maintien: 1,
    armatures: false,
    couleurs: [
      { nom: "Grège", hex: "#CFC3B4", image: "still-trois-formes" },
      { nom: "Lait", hex: "#EFE7DC", image: null },
      { nom: "Encre", hex: "#1C1917", image: null }
    ],
    galerie: ["still-trois-formes", "detail-tulle-miel"],
    tours_dos: [80, 85, 90, 95],
    bonnets: ["A", "B", "C"],
    indisponibles: ["95C", "Encre:80A"],
    prix: 39,
    culotte_assortie: null,
    best_seller: 3,
    metafields: {
      maintien_explication: "Bande souple de 2 cm, pas d'armature : il accompagne, il ne porte pas.",
      matiere: "Bonnets : tulle double 80 % polyamide, 20 % élasthanne · Bande : 78 % polyamide, 22 % élasthanne",
      fermeture: "Dos, 2 agrafes × 3 rangs",
      bretelles: "Réglables, fines (1 cm)",
      rembourrage: "Aucun",
      largeur_bande_cm: 2,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["plus_pleine_bas", "rapprochee"],
      problemes_resolus: ["baille", "pont_decolle"],
      pour_vous_si: ["Vous portez du A au C et cherchez la légèreté", "Vos bonnets actuels baillent en haut"],
      moins_pour_vous_si: ["Vous cherchez un maintien ferme pour la journée", "Vous voulez un effet push-up"],
      entretien: "Lavage à la main ou 30 °C en filet. Pas de sèche-linge. Séchage à plat.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Le soutien-gorge des jours calmes. Deux épaisseurs de tulle, aucune armature, une bande souple : il suit la forme sans la modeler."
    },
    exemple: true
  },
  {
    id: "plongeant-02",
    handle: "le-plongeant-02",
    nom: "Le Plongeant 02",
    type: "soutien-gorge",
    forme: "Plongeant",
    sous_titre: "Plongeant à armatures, coques souples amovibles",
    maintien: 2,
    armatures: true,
    couleurs: [
      { nom: "Encre", hex: "#1C1917", image: "packshot-encre" },
      { nom: "Miel", hex: "#D9B48F", image: "packshot-miel" },
      { nom: "Cacao", hex: "#5B4033", image: "construction-cacao" }
    ],
    galerie: ["packshot-encre", "construction-cacao", "detail-tulle-miel"],
    tours_dos: [80, 85, 90, 95, 100],
    bonnets: ["A", "B", "C", "D", "E"],
    indisponibles: ["100A", "80E", "Miel:95E", "Cacao:100E"],
    prix: 49,
    culotte_assortie: null,
    best_seller: 1,
    metafields: {
      maintien_explication: "Armatures souples et pont bas : il ramène vers le centre sans comprimer.",
      matiere: "Coques : mousse polyester · Extérieur : 72 % polyamide, 28 % élasthanne",
      fermeture: "Dos, 2 agrafes × 3 rangs",
      bretelles: "Réglables, rapprochées dans le dos (1,5 cm vers le centre)",
      rembourrage: "Coques souples amovibles",
      largeur_bande_cm: 2.5,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["ecartee", "rapprochee", "asymetrique"],
      problemes_resolus: ["glissent", "pont_decolle"],
      pour_vous_si: ["Votre poitrine est écartée", "Vos bretelles glissent", "Vos deux seins n'ont pas le même volume (coques amovibles)"],
      moins_pour_vous_si: ["Vous voulez un bonnet très couvrant"],
      entretien: "Lavage 30 °C en filet, coques retirées. Pas de sèche-linge.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Un décolleté en V, un pont bas, des bretelles rapprochées. Les coques se retirent : utile si un sein est plus fort que l'autre."
    },
    exemple: true
  },
  {
    id: "balconnet-03",
    handle: "le-balconnet-03",
    nom: "Le Balconnet 03",
    type: "soutien-gorge",
    forme: "Balconnet",
    sous_titre: "Balconnet à armatures, tulle brodé non rembourré",
    maintien: 2,
    armatures: true,
    couleurs: [
      { nom: "Garance", hex: "#8A3324", image: "ensemble-garance" },
      { nom: "Grège", hex: "#CFC3B4", image: "still-trois-formes" },
      { nom: "Argile", hex: "#A26B57", image: null }
    ],
    galerie: ["ensemble-garance", "detail-tulle-miel", "still-trois-formes"],
    tours_dos: [80, 85, 90, 95, 100, 105],
    bonnets: ["B", "C", "D", "E", "F"],
    indisponibles: ["105B", "80F", "Garance:105F", "Argile:100F"],
    prix: 52,
    culotte_assortie: "culotte-03",
    best_seller: 2,
    saison: true,
    metafields: {
      maintien_explication: "Armatures + tulle double non extensible au bas du bonnet : il porte par en dessous.",
      matiere: "Bonnets : tulle brodé 85 % polyamide, 15 % élasthanne · Doublure : 100 % coton",
      fermeture: "Dos, 3 agrafes × 3 rangs",
      bretelles: "Réglables, 1,5 cm",
      rembourrage: "Aucun",
      largeur_bande_cm: 3,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["plus_pleine_bas"],
      problemes_resolus: ["baille", "creusent"],
      pour_vous_si: ["Votre poitrine est plus pleine en bas", "Vos bonnets baillent en haut", "Vous portez du B au F"],
      moins_pour_vous_si: ["Votre poitrine est pleine en haut : préférez un emboîtant"],
      entretien: "Lavage à la main ou 30 °C en filet. Pas de sèche-linge. Ne pas repasser la broderie.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Coupé plus bas en haut du bonnet, il ne baille pas. Le tulle brodé n'est pas rembourré : la tenue vient de la coupe, pas de la mousse."
    },
    exemple: true
  },
  {
    id: "seconde-peau-04",
    handle: "le-seconde-peau-04",
    nom: "Le Seconde-peau 04",
    type: "soutien-gorge",
    forme: "Seconde-peau",
    sous_titre: "Emboîtant, coque moulée sans couture",
    maintien: 2,
    armatures: true,
    couleurs: [
      { nom: "Miel", hex: "#D9B48F", image: "packshot-miel" },
      { nom: "Encre", hex: "#1C1917", image: "packshot-encre" },
      { nom: "Cacao", hex: "#5B4033", image: "construction-cacao" },
      { nom: "Argile", hex: "#A26B57", image: null },
      { nom: "Lait", hex: "#EFE7DC", image: null }
    ],
    galerie: ["packshot-miel", "packshot-encre", "detail-tulle-miel"],
    tours_dos: [80, 85, 90, 95, 100, 105],
    bonnets: ["A", "B", "C", "D", "E"],
    indisponibles: ["105A", "Lait:100E", "Argile:80A"],
    prix: 45,
    culotte_assortie: "shorty-04",
    best_seller: 4,
    metafields: {
      maintien_explication: "Coque moulée et armatures fines : invisible sous un t-shirt, stable toute la journée.",
      matiere: "Coque : mousse polyuréthane · Extérieur : microfibre 80 % polyamide, 20 % élasthanne",
      fermeture: "Dos, 2 agrafes × 3 rangs (3 agrafes à partir du 95)",
      bretelles: "Réglables, convertibles en dos nageur",
      rembourrage: "Coque moulée",
      largeur_bande_cm: 2.5,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["pleine", "asymetrique"],
      problemes_resolus: ["deborde", "glissent"],
      pour_vous_si: ["Votre poitrine est pleine en haut et en bas", "Votre bonnet déborde", "Vous voulez un modèle invisible sous les hauts fins"],
      moins_pour_vous_si: ["Vous n'aimez pas les coques"],
      entretien: "Lavage 30 °C en filet. Ne pas plier la coque. Pas de sèche-linge.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Le soutien-gorge qu'on oublie. Une coque sans couture qui emboîte tout le sein : rien ne déborde, rien ne se voit."
    },
    exemple: true
  },
  {
    id: "sans-armatures-05",
    handle: "le-sans-armatures-05",
    nom: "Le Sans-armatures 05",
    type: "soutien-gorge",
    forme: "Emboîtant",
    sous_titre: "Emboîtant sans armatures, pièces de côté doublées",
    maintien: 3,
    armatures: false,
    couleurs: [
      { nom: "Cacao", hex: "#5B4033", image: "construction-cacao" },
      { nom: "Encre", hex: "#1C1917", image: "packshot-encre" },
      { nom: "Grège", hex: "#CFC3B4", image: null }
    ],
    galerie: ["construction-cacao", "packshot-encre", "detail-tulle-miel"],
    tours_dos: [85, 90, 95, 100, 105],
    bonnets: ["C", "D", "E", "F"],
    indisponibles: ["85F", "Grège:105C"],
    prix: 55,
    culotte_assortie: null,
    best_seller: 5,
    metafields: {
      maintien_explication: "Pas d'armature, mais une pièce de côté doublée qui ramène et tient. Bande de 3,5 cm. Pensé du C au F.",
      matiere: "Extérieur : 75 % polyamide, 25 % élasthanne · Pièces de côté : double épaisseur · Doublure bonnets : coton",
      fermeture: "Dos, 3 agrafes × 3 rangs",
      bretelles: "Larges (2 cm), réglables, rembourrées à l'épaule",
      rembourrage: "Aucun (bonnet doublé)",
      largeur_bande_cm: 3.5,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["pleine", "ecartee"],
      problemes_resolus: ["armature_sur_sein", "creusent", "deborde"],
      pour_vous_si: ["Les armatures vous piquent mais les bralettes ne vous tiennent pas", "Vous portez du C au F", "Vos bretelles creusent les épaules"],
      moins_pour_vous_si: ["Vous cherchez un décolleté plongeant"],
      entretien: "Lavage 30 °C en filet. Pas de sèche-linge. Séchage à plat.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "La réponse à « sans armature, ça ne tient pas au-delà du C ». La tenue vient de la bande large et des côtés doublés, pas d'un fil de métal."
    },
    exemple: true
  },
  {
    id: "brassiere-06",
    handle: "la-brassiere-06",
    nom: "La Brassière 06",
    type: "soutien-gorge",
    forme: "Brassière",
    sous_titre: "Brassière souple, dos nageur, à enfiler",
    maintien: 1,
    armatures: false,
    couleurs: [
      { nom: "Argile", hex: "#A26B57", image: "packshot-argile" },
      { nom: "Lait", hex: "#EFE7DC", image: null },
      { nom: "Encre", hex: "#1C1917", image: null }
    ],
    galerie: ["packshot-argile", "detail-tulle-miel"],
    tours_dos: [],
    bonnets: [],
    tailles_lettres: ["S", "M", "L", "XL"],
    correspondance: {
      S: ["80A", "80B", "85A"],
      M: ["80C", "85B", "85C", "90A", "90B"],
      L: ["85D", "90C", "90D", "95A", "95B", "95C"],
      XL: ["95D", "100A", "100B", "100C", "105A", "105B"]
    },
    indisponibles: ["Encre:XL"],
    prix: 35,
    culotte_assortie: null,
    best_seller: 6,
    metafields: {
      maintien_explication: "Maille côtelée double et bande large : pour la maison, le week-end, le yoga doux.",
      matiere: "92 % coton, 8 % élasthanne",
      fermeture: "À enfiler",
      bretelles: "Dos nageur, non réglables",
      rembourrage: "Aucun",
      largeur_bande_cm: 4,
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      formes_conseillees: ["plus_pleine_bas", "rapprochee"],
      problemes_resolus: ["glissent"],
      pour_vous_si: ["Vos bretelles glissent (dos nageur)", "Vous portez du A au C"],
      moins_pour_vous_si: ["Vous portez un D ou plus et cherchez de la tenue"],
      entretien: "Lavage 30 °C. Pas de sèche-linge.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Rien à régler, rien qui glisse. Une maille côtelée, un dos nageur, et on n'y pense plus."
    },
    exemple: true
  },
  {
    id: "culotte-03",
    handle: "la-culotte-03",
    nom: "La Culotte 03",
    type: "culotte",
    forme: "Culotte",
    sous_titre: "Culotte en tulle brodé, assortie au Balconnet 03",
    maintien: null,
    armatures: null,
    couleurs: [
      { nom: "Garance", hex: "#8A3324", image: "ensemble-garance" },
      { nom: "Grège", hex: "#CFC3B4", image: null },
      { nom: "Argile", hex: "#A26B57", image: null }
    ],
    galerie: ["ensemble-garance", "detail-tulle-miel"],
    tours_dos: [],
    bonnets: [],
    tailles_lettres: ["S", "M", "L", "XL"],
    indisponibles: [],
    prix: 18,
    soutien_assorti: "balconnet-03",
    culotte_assortie: null,
    metafields: {
      matiere: "Tulle brodé 85 % polyamide, 15 % élasthanne · Fond : 100 % coton",
      fermeture: "—",
      bretelles: "—",
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      entretien: "Lavage à la main ou 30 °C en filet.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "La culotte du Balconnet 03, même tulle, même broderie. Livrée sous protection d'hygiène scellée."
    },
    exemple: true
  },
  {
    id: "shorty-04",
    handle: "le-shorty-04",
    nom: "Le Shorty 04",
    type: "culotte",
    forme: "Shorty",
    sous_titre: "Shorty sans couture, assorti au Seconde-peau 04",
    maintien: null,
    armatures: null,
    couleurs: [
      { nom: "Miel", hex: "#D9B48F", image: null },
      { nom: "Encre", hex: "#1C1917", image: null },
      { nom: "Cacao", hex: "#5B4033", image: null },
      { nom: "Argile", hex: "#A26B57", image: null },
      { nom: "Lait", hex: "#EFE7DC", image: null }
    ],
    galerie: [],
    tours_dos: [],
    bonnets: [],
    tailles_lettres: ["S", "M", "L", "XL"],
    indisponibles: ["Lait:XL"],
    prix: 19,
    soutien_assorti: "seconde-peau-04",
    culotte_assortie: null,
    metafields: {
      matiere: "Microfibre 80 % polyamide, 20 % élasthanne · Fond : coton",
      fermeture: "—",
      bretelles: "—",
      taille_mannequin: null,            // à remplir au shooting : { taille, sous_poitrine, poitrine, hauteur } — bloc « Portée par » masqué tant que null
      entretien: "Lavage 30 °C en filet.",
      fabrication: null,                // pays de fabrication réel : null = ligne masquée
      description: "Sans couture, sans marque sous les vêtements. Livré sous protection d'hygiène scellée."
    },
    exemple: true
  }
];

/* Tableau culottes (tour de hanches, cm) — exemple, à mesurer sur échantillon */
window.APPUI_CULOTTE_TAILLES = { S: "88–94", M: "95–101", L: "102–108", XL: "109–115" };
