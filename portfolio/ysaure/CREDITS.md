# Ysaure — crédits

Boutique de démonstration réalisée par **Tetu Industries** (https://tetuindustries.com).
Ysaure est une marque fictive : aucune commande, aucun paiement, aucun envoi de données.
Les avis affichés sont des **exemples fictifs** rédigés pour la démonstration.

## Images

Toutes les images ont été **générées par IA pour Tetu Industries**, pour ce projet. Elles sont libres d’usage dans le cadre du portfolio. Aucune photo tierce, aucune personne réelle identifiable.

| Fichier source (`_images/ysaure/`) | Usage | Fichiers optimisés (`assets/img/`, WebP q≈80) |
|---|---|---|
| `hero.jpg` | Hero de l’accueil, vues « portées » (créoles, collier) | `hero-800.webp`, `hero-1280.webp`, `hero-1920.webp` (agrandi + accentuation légère) |
| `flatlay.jpg` | Shop the look, méga-menu, galeries « composition » | `flatlay-800.webp`, `flatlay-1024.webp` |
| `atelier.jpg` | Section atelier, carte éditoriale de la collection | `atelier-800.webp`, `atelier-1152.webp`, `atelier-crop-800.webp`, `atelier-crop-1152.webp` |
| `p-sillon.jpg` | Jonc Sillon | `p-sillon-800.webp`, `p-sillon-864.webp` |
| `p-creoles.jpg` | Créoles Lune | `p-creoles-800.webp`, `p-creoles-864.webp` |
| `p-collier.jpg` | Collier Fil d’or | `p-collier-800.webp`, `p-collier-864.webp` |
| `p-ecume.jpg` | Bague Écume, pop-up newsletter | `p-ecume-800.webp`, `p-ecume-864.webp` |
| `atelier.jpg` (recadrage) | Chevalière Héritage, vue à l’établi | `p-chevaliere-504.webp` |
| `flatlay.jpg` (recadrage) | Chevalière Héritage, packshot | `p-chevaliere-flat-270.webp` |
| `flatlay.jpg` (recadrage) | Bracelet Maille fine | `p-bracelet-360.webp` |

Les originaux ne sont pas modifiés. Les sources font au plus 1 280 px de large : les tailles 1 600 px demandées n’existent donc pas, la plus grande taille réelle est servie (`srcset` + `width`/`height` sur chaque image).
L’**Écrin voyage** n’a pas de photo : son visuel est entièrement en CSS (grain du cuir en dégradés, couture en pointillés).

## Polices

Auto-hébergées en woff2 (sous-ensemble latin), téléchargées depuis Google Fonts.

- **Bodoni Moda** (variable : `opsz`, `wght` 400–600, romain + italique) — Owen Earl (indestructible type*). Licence **SIL Open Font License 1.1**.
- **Hanken Grotesk** (variable : `wght` 400–500) — Alfredo Marco Pradil (Hanken Design Co.). Licence **SIL Open Font License 1.1**.

Texte de la licence : https://openfontlicense.org

## Icônes et graphismes

Tous les pictogrammes (flèches, engagements, livraison, panier vide, règle graduée, aperçu de gravure, favicon) sont des **SVG maison** dessinés pour ce projet, au trait de 1 px. Aucune bibliothèque d’icônes tierce.

## Code

HTML, CSS et JavaScript vanilla, sans framework ni CDN. Les données produits sont dans `assets/js/products.js` (copie en `products.json`), rendues côté client par un gabarit unique, à la manière d’un template Liquid.
