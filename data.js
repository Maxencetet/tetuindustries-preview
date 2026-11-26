/* Données fictives du prototype. Objet global TI_DATA lu par app.js.
   Exemple — données fictives : aucune de ces boutiques n'existe.
   Pour modifier un contenu des espaces privés, changez-le ici. */
window.TI_DATA = {
  today: "2026-11-25",

  /* Boutique affichée dans « Ma boutique » (le client de démonstration) */
  clientShopId: "tilleul",

  /* Vocabulaire des statuts de demande.
     internes (Studio) : Reçue → Chez Eiffel → À valider par Max → Livrée
     client (Ma boutique) : Reçue → En cours → En relecture → Livrée */
  requestStatuses: ["Reçue", "Chez Eiffel", "À valider par Max", "Livrée"],
  clientStatusLabel: { "Reçue": "Reçue", "Chez Eiffel": "En cours", "À valider par Max": "En relecture", "Livrée": "Livrée" },

  /* Les 6 étapes de la méthode, avec le livrable de chacune */
  stepsModel: [
    { n: "01", title: "Cadrage", deliv: "Compte-rendu écrit de l'atelier et cahier des charges" },
    { n: "02", title: "Maquette", deliv: "Maquette de l'accueil et d'une fiche produit, à valider par vous" },
    { n: "03", title: "Développement", deliv: "Lien de prévisualisation de la boutique" },
    { n: "04", title: "Recette", deliv: "Liste de contrôle, corrections tracées" },
    { n: "05", title: "Mise en ligne", deliv: "Boutique publiée, formation enregistrée d'une heure" },
    { n: "06", title: "Remise et suivi", deliv: "Comptes à votre nom, période de support" }
  ],

  /* Boutiques fictives (Studio). step = index de l'étape en cours (0 à 5), 6 = terminé.
     payments : montants HT en euros. state : "doing" | "wait" | "valid" | "done" */
  shops: [
    { id: "tilleul", name: "Atelier Tilleul", sector: "Céramique d'atelier", offer: "Signature", price: 2900,
      step: 2, state: "doing", stateLabel: "En cours",
      next: "Relire le gabarit fiche produit", nextWho: "Max", due: "2026-12-11",
      payments: [ { label: "Acompte 40 %", amount: 1160, status: "Payé" }, { label: "Solde 60 %", amount: 1740, status: "À la mise en ligne" } ],
      contact: "Contact fictif — Atelier Tilleul", started: "2026-11-09", notes: "Boutique neuve : transfert de propriété prévu à la remise. Photos fournies par le client." },
    { id: "sarrasin", name: "Maison Sarrasin", sector: "Épicerie fine", offer: "Signature+", price: 3500,
      step: 1, state: "wait", stateLabel: "En attente client",
      next: "Retour du client sur la maquette d'accueil", nextWho: "Client", due: "2026-12-18",
      payments: [ { label: "Acompte 40 %", amount: 1400, status: "Payé" }, { label: "Solde 60 %", amount: 2100, status: "À la mise en ligne" } ],
      contact: "Contact fictif — Maison Sarrasin", started: "2026-11-16", notes: "Migration depuis une ancienne boutique : périmètre à écrire au devis (produits uniquement)." },
    { id: "lupin", name: "Papeterie Lupin", sector: "Papeterie", offer: "Signature", price: 2900,
      step: 3, state: "valid", stateLabel: "À valider",
      next: "Valider la liste de recette", nextWho: "Max", due: "2026-12-04",
      payments: [ { label: "Acompte 40 %", amount: 1160, status: "Payé" }, { label: "Solde 60 %", amount: 1740, status: "Facture prête" } ],
      contact: "Contact fictif — Papeterie Lupin", started: "2026-10-26", notes: "Mise en ligne visée le 8 décembre. Formation à planifier." },
    { id: "bivouac", name: "Bivouac Nord", sector: "Équipement outdoor", offer: "Forfait évolution", price: 190,
      step: 6, state: "doing", stateLabel: "En suivi (mois 2 sur 3)",
      next: "Compte-rendu des heures de novembre", nextWho: "Max", due: "2026-12-01",
      payments: [ { label: "Forfait novembre", amount: 190, status: "Payé" }, { label: "Forfait décembre", amount: 190, status: "À facturer" } ],
      contact: "Contact fictif — Bivouac Nord", started: "2026-10-01", notes: "Heures utilisées en novembre : [à renseigner]. Engagement jusqu'au 31 décembre." },
    { id: "quai", name: "Fleurs de Quai", sector: "Fleuriste", offer: "Audit", price: 390,
      step: 4, state: "doing", stateLabel: "Restitution à préparer",
      next: "Rédiger le rapport d'audit", nextWho: "Louis", due: "2026-11-28",
      payments: [ { label: "Audit 390 €", amount: 390, status: "À facturer" } ],
      contact: "Contact fictif — Fleurs de Quai", started: "2026-11-20", notes: "Boutique existante. Restitution en visio de 30 minutes." }
  ],

  /* File des demandes clients. prio fixée par Louis : haute | normale | basse.
     status : voir requestStatuses. bot : libellé simple. */
  requests: [
    { id: "D-041", shop: "tilleul", object: "Ajouter un bandeau d'annonce pour les fêtes", prio: "normale", status: "Chez Eiffel", bot: "Eiffel", received: "2026-11-24", due: "2026-11-28" },
    { id: "D-040", shop: "tilleul", object: "Corriger le texte de la page Livraison", prio: "basse", status: "À valider par Max", bot: "Louis", received: "2026-11-20", due: "2026-11-27" },
    { id: "D-036", shop: "tilleul", object: "Ordre des collections sur l'accueil", prio: "basse", status: "Livrée", bot: "Eiffel", received: "2026-11-14", due: "2026-11-19" },
    { id: "D-039", shop: "sarrasin", object: "Remplacer la photo de bannière de l'accueil", prio: "normale", status: "Reçue", bot: "Louis", received: "2026-11-25", due: "2026-12-02" },
    { id: "D-038", shop: "sarrasin", object: "Liste des produits à migrer : ajouter les confitures", prio: "haute", status: "Chez Eiffel", bot: "Eiffel", received: "2026-11-23", due: "2026-11-27" },
    { id: "D-037", shop: "lupin", object: "Modifier le prix de 12 cahiers en lot", prio: "haute", status: "À valider par Max", bot: "Louis", received: "2026-11-22", due: "2026-11-26" },
    { id: "D-035", shop: "lupin", object: "Ajouter un lien Instagram dans le pied de page", prio: "basse", status: "Livrée", bot: "Eiffel", received: "2026-11-12", due: "2026-11-18" },
    { id: "D-034", shop: "bivouac", object: "Nouvelle collection « Hiver » à publier", prio: "haute", status: "Chez Eiffel", bot: "Eiffel", received: "2026-11-21", due: "2026-11-26" },
    { id: "D-033", shop: "bivouac", object: "Mettre à jour les délais de livraison", prio: "normale", status: "À valider par Max", bot: "Louis", received: "2026-11-19", due: "2026-11-26" },
    { id: "D-032", shop: "bivouac", object: "Corriger la taille d'un produit (guide des tailles)", prio: "normale", status: "Livrée", bot: "Eiffel", received: "2026-11-10", due: "2026-11-14" },
    { id: "D-031", shop: "bivouac", object: "Ajouter un code promotion pour le week-end", prio: "basse", status: "Livrée", bot: "Louis", received: "2026-11-05", due: "2026-11-08" },
    { id: "D-030", shop: "quai", object: "Question sur la fiche produit « Bouquet de saison »", prio: "normale", status: "Reçue", bot: "Louis", received: "2026-11-25", due: "2026-11-30" }
  ],

  /* Ce que Louis a préparé et que Max relit avant publication (Studio > À valider) */
  toValidate: [
    { id: "V-12", shop: "lupin", kind: "Mise à jour", title: "Prix de 12 cahiers (demande D-037)", prepared: "2026-11-25",
      before: "Cahier A5 ligné : 6,90 €", after: "Cahier A5 ligné : 7,40 € (12 références concernées)" },
    { id: "V-11", shop: "bivouac", kind: "Contenu", title: "Délais de livraison (demande D-033)", prepared: "2026-11-25",
      before: "Livraison en 2 à 3 jours ouvrés.", after: "Livraison en 3 à 5 jours ouvrés jusqu'au 3 janvier." },
    { id: "V-10", shop: "tilleul", kind: "Texte", title: "Page Livraison (demande D-040)", prepared: "2026-11-24",
      before: "Colis expédiés sous 48 h.", after: "Les pièces sont emballées à la main : expédition sous 3 jours ouvrés." },
    { id: "V-09", shop: "bivouac", kind: "Contenu", title: "Fiches produits de la collection Hiver (brouillon)", prepared: "2026-11-24",
      before: "Collection non publiée.", after: "8 fiches rédigées à partir des informations du client. À relire avant publication." },
    { id: "V-08", shop: "sarrasin", kind: "Mise à jour", title: "Mise à jour du thème : correctif d'affichage mobile", prepared: "2026-11-23",
      before: "Version du thème : 1.4.1", after: "Version du thème : 1.4.2, testée sur le site de prévisualisation." },
    { id: "V-07", shop: "lupin", kind: "Texte", title: "Texte de la page À propos", prepared: "2026-11-21",
      before: "Texte provisoire.", after: "Texte final rédigé d'après le questionnaire du client." }
  ],

  /* Validations demandées au client de démonstration (Ma boutique) */
  clientValidations: [
    { id: "C-1", title: "Maquette de la fiche produit", detail: "Gabarit de la fiche produit : photos, description, bouton d'achat et section « Prendre soin de la pièce ». Document joint : Maquette fiche produit (PDF).", asked: "2026-11-24" },
    { id: "C-2", title: "Texte de la page Livraison", detail: "« Les pièces sont emballées à la main : expédition sous 3 jours ouvrés. »", asked: "2026-11-24" }
  ],

  /* Documents. kind : Devis | Cahier des charges | Compte-rendu | Facture | Planning | Maquette */
  docs: [
    { shop: "tilleul", kind: "Devis", name: "Devis n° 2026-014, offre Signature", date: "2026-11-05", size: "92 Ko", status: "Signé" },
    { shop: "tilleul", kind: "Cahier des charges", name: "Cahier des charges de la boutique", date: "2026-11-12", size: "210 Ko", status: "Validé" },
    { shop: "tilleul", kind: "Compte-rendu", name: "Compte-rendu de l'atelier de cadrage", date: "2026-11-10", size: "64 Ko", status: "Envoyé" },
    { shop: "tilleul", kind: "Planning", name: "Planning sur 3 semaines", date: "2026-11-10", size: "48 Ko", status: "À jour" },
    { shop: "tilleul", kind: "Maquette", name: "Maquette fiche produit", date: "2026-11-24", size: "1,4 Mo", status: "À valider par vous" },
    { shop: "tilleul", kind: "Facture", name: "Facture F-2026-021, acompte 40 %", date: "2026-11-06", size: "58 Ko", status: "Payée" },
    { shop: "tilleul", kind: "Facture", name: "Facture du solde 60 %", date: "", size: "", status: "Émise à la mise en ligne" },
    { shop: "sarrasin", kind: "Devis", name: "Devis n° 2026-015, offre Signature+", date: "2026-11-12", size: "96 Ko", status: "Signé" },
    { shop: "sarrasin", kind: "Facture", name: "Facture F-2026-022, acompte 40 %", date: "2026-11-13", size: "58 Ko", status: "Payée" },
    { shop: "lupin", kind: "Devis", name: "Devis n° 2026-011, offre Signature", date: "2026-10-20", size: "90 Ko", status: "Signé" },
    { shop: "lupin", kind: "Facture", name: "Facture F-2026-018, acompte 40 %", date: "2026-10-21", size: "58 Ko", status: "Payée" },
    { shop: "lupin", kind: "Compte-rendu", name: "Liste de recette", date: "2026-11-24", size: "40 Ko", status: "À valider" },
    { shop: "bivouac", kind: "Devis", name: "Devis n° 2026-009, forfait évolution (3 mois)", date: "2026-09-26", size: "70 Ko", status: "Signé" },
    { shop: "bivouac", kind: "Facture", name: "Facture F-2026-020, forfait novembre", date: "2026-11-01", size: "52 Ko", status: "Payée" },
    { shop: "quai", kind: "Devis", name: "Devis n° 2026-016, audit de boutique", date: "2026-11-19", size: "60 Ko", status: "Signé" }
  ],

  /* Messages de « Ma boutique » (client de démonstration). from : "max" | "vous" */
  messages: [
    { from: "max", date: "2026-11-24 10:12", text: "Bonjour, la maquette de la fiche produit est prête. Vous la trouverez dans Documents et dans « À valider par vous ». Dites-moi si l'ordre des blocs vous convient." },
    { from: "vous", date: "2026-11-24 17:40", text: "Merci, je regarde ça demain. Peut-on ajouter une ligne sur le temps de séchage des pièces ?" },
    { from: "max", date: "2026-11-25 09:05", text: "Oui, c'est ajouté dans la section « Prendre soin de la pièce ». Je mets la version à jour dans Documents ce matin." }
  ],

  /* Accès à fournir (Ma boutique). status : "fourni" | "a-fournir". Jamais de mot de passe par message. */
  access: [
    { label: "Accès collaborateur à votre boutique Shopify", status: "fourni", hint: "Reçu le 10 novembre." },
    { label: "Logo et charte graphique", status: "fourni", hint: "Reçus le 10 novembre." },
    { label: "Nom de domaine : accès chez votre registrar", status: "a-fournir", hint: "Invitation par e-mail, sans mot de passe à m'envoyer." },
    { label: "Compte de paiement à votre nom", status: "a-fournir", hint: "Je vous guide pas à pas lors de l'appel prévu." }
  ]
};
