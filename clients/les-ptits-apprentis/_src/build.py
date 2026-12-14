#!/usr/bin/env python3
# Génère les 5 pages HTML (chrome commun + contenu). Usage : python3 -I _src/build.py
import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

I = {
 "bag": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
 "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 "x": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 "check": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 "dl": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"/></svg>',
 "lock": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
 "print": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4.5V9h15v8H17M7 14h10v6H7z"/></svg>',
 "filter": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
 "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6l6 6-6 6"/></svg>',
 "left": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
 "right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
 "eye": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 "cursor": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.4l6-.8z"/></svg>',
 "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/></svg>',
 "home": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
 "book": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/></svg>',
 "pencil": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/></svg>',
}

LOGO = '<svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="13" fill="#1D2A4A"/><text x="23" y="34" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="32" fill="#FBF6EC">P</text><circle cx="35" cy="12" r="4.5" fill="#F2C14E"/><rect x="10" y="39" width="26" height="2.4" rx="1.2" fill="#6FB297"/></svg>'

NAV = [("index.html", "Accueil"), ("collection.html", "La boutique"), ("collection.html?usage=classe", "En classe"), ("a-propos.html", "À propos")]

def head(title, desc, cur):
    nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if (cur==h) else ""}>{t}</a>' for h, t in NAV)
    mnav = "".join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#FBF6EC">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#main">Aller au contenu</a>
<div class="announce">Téléchargement <b>immédiat</b> après paiement · Fichiers tatoués à votre nom · Paiement Stripe ou PayPal</div>
<header class="hdr"><div class="wrap">
<a class="logo" href="index.html" aria-label="Les P'tits Apprentis, accueil">{LOGO}<span><b>Les P’tits Apprentis</b><small>Ateliers à imprimer</small></span></a>
<nav class="nav" aria-label="Navigation principale">{nav}</nav>
<div class="hdr-actions">
<a class="icon-btn" href="panier.html" data-open-cart aria-label="Ouvrir le panier">{I["bag"]}<span class="badge" data-n="1">1</span></a>
<button class="icon-btn burger" data-open-menu aria-label="Ouvrir le menu">{I["menu"]}</button>
</div></div></header>
<nav class="mnav" aria-label="Menu mobile"><button class="icon-btn x" data-close aria-label="Fermer le menu">{I["x"]}</button>{mnav}<a href="panier.html">Mon panier</a></nav>
<div class="drawer-bg"></div>
<aside class="cdrawer" id="cdrawer" aria-label="Panier"><header><h2>Votre panier</h2><button class="icon-btn" data-close aria-label="Fermer le panier">{I["x"]}</button></header>
<div class="cd-body" id="cd-body"></div>
<div class="cd-foot"><div class="cd-note">{I["dl"]}<span>Lien de téléchargement immédiat après paiement</span></div><div class="srow tot" style="border:0;margin:0;padding-top:10px"><span>Total</span><b data-total style="font-family:var(--serif);font-size:1.6rem">0 €</b></div><a class="btn btn-primary btn-block" href="panier.html">Voir le panier et payer</a></div></aside>
<div class="toast" id="toast" role="status" aria-live="polite">{I["check"].replace("<svg","<svg width='20' height='20'")}<span></span></div>
<main id="main">
'''

def foot():
    return f'''</main>
<footer class="ftr"><div class="wrap">
<div class="cols">
<div><a class="logo" href="index.html">{LOGO}<span><b>Les P’tits Apprentis</b><small>Ateliers à imprimer</small></span></a><p>Des ateliers ludiques et pédagogiques à télécharger et imprimer, pour la maison et pour la classe.</p></div>
<div><h4>Boutique</h4><ul><li><a href="collection.html?age=3-4">3-4 ans</a></li><li><a href="collection.html?age=5-6">5-6 ans</a></li><li><a href="collection.html?age=7-8">7-8 ans</a></li><li><a href="collection.html?age=9-10">9-10 ans</a></li></ul></div>
<div><h4>Aide</h4><ul><li><a href="index.html#comment">Comment ça marche</a></li><li><a href="index.html#faq">Questions fréquentes</a></li><li><a href="panier.html">Mon panier</a></li><li><a href="a-propos.html">À propos</a></li></ul></div>
<div><h4>Paiement</h4><div class="pay-text"><span>Stripe</span><span>PayPal</span></div><p style="font-size:.88rem">Paiement sécurisé. Vos fichiers arrivent tout de suite après la commande.</p></div>
</div>
<div class="bot"><span>© Les P’tits Apprentis · Mentions légales · CGV · Confidentialité (pages à venir)</span><span class="tetu">Proposition de maquette, Tetu Industries</span></div>
</div></footer>
<script src="script.js"></script>
</body></html>
'''

def sheet(pid, cls=""):
    return f'<div class="sheet {cls}" data-cover="{pid}"></div>'

# ---------------- INDEX ----------------
def index():
    h = head("Les P’tits Apprentis — Ateliers à imprimer pour apprendre en s’amusant", "Ateliers pédagogiques à télécharger et imprimer, classés par âge, pour la maison et la classe.", "index.html")
    h += f'''
<section class="hero">
<div class="wrap">
<div>
<span class="eyebrow">Ateliers à imprimer · 3 à 10 ans</span>
<h1>Apprendre <em class="hl">en jouant</em>, <span class="u">dès ce soir<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12 C60 2, 120 18, 180 8 S260 6, 296 10"/></svg></span>.</h1>
<p class="lead">Des ateliers pensés pour les enfants, classés par âge. Vous choisissez, vous téléchargez, vous imprimez : c’est prêt en deux minutes, pour la maison comme pour la classe.</p>
<div class="ages-quick" aria-label="Choisir un âge">
<a class="chip-age" href="collection.html?age=3-4"><i style="background:#F2C14E"></i>3-4 ans</a>
<a class="chip-age" href="collection.html?age=5-6"><i style="background:#6FB297"></i>5-6 ans</a>
<a class="chip-age" href="collection.html?age=7-8"><i style="background:#7FAEE0"></i>7-8 ans</a>
<a class="chip-age" href="collection.html?age=9-10"><i style="background:#EE8A6B"></i>9-10 ans</a>
</div>
<div class="cta-row"><a class="btn btn-primary" href="collection.html">Découvrir les ateliers</a><a class="link" href="produit.html?id=pack-decouverte">Essayer le pack découverte</a></div>
<div class="ticks"><span>{I["check"]}Téléchargement immédiat</span><span>{I["check"]}Maison ou classe</span><span>{I["check"]}Fichiers tatoués, licence claire</span></div>
</div>
<div class="stage" aria-hidden="true">
<div class="blob"></div>
{sheet("premiers-graphismes","s1")}{sheet("compter-20","s2")}{sheet("additions-jeux","s3")}
<span class="gommette" style="width:34px;height:34px;background:#EE8A6B;left:42%;bottom:10%"></span>
<span class="gommette" style="width:22px;height:22px;background:#6FB297;right:8%;bottom:20%"></span>
<span class="gommette" style="width:28px;height:28px;background:#7FAEE0;left:6%;top:6%"></span>
<div class="sticker a">{I["dl"]}PDF A4, prêt à imprimer</div>
<div class="sticker b">{I["lock"]}Fichier tatoué</div>
</div>
</div>
</section>

<div class="reassure"><div class="wrap">
<div>{I["dl"]}<span>Téléchargement immédiat<small>Lien affiché et envoyé par e-mail</small></span></div>
<div>{I["print"]}<span>Impression simple<small>A4, couleur ou noir et blanc</small></span></div>
<div>{I["lock"]}<span>Paiement sécurisé<small>Stripe ou PayPal</small></span></div>
<div>{I["home"]}<span>Maison ou classe<small>Une licence adaptée à chaque usage</small></span></div>
</div></div>

<section class="sec" id="ages"><div class="wrap">
<div class="sec-head"><div class="rv"><span class="eyebrow">Parcours par âge</span><h2>Quel âge a votre apprenti ?</h2></div><a class="link rv" href="collection.html">Voir toute la boutique</a></div>
<div class="ages">
<a class="age-card a1 rv" href="collection.html?age=3-4" style="--d:0s"><span class="deco"></span><div class="num">3-4<small>ans</small></div><h3>Les premiers pas</h3><p>Tenir le crayon, reconnaître les formes, trier et associer.</p><ul><li>Graphisme</li><li>Logique</li></ul><span class="go">Voir les ateliers {I["arrow"]}</span></a>
<a class="age-card a2 rv" href="collection.html?age=5-6" style="--d:.08s"><span class="deco"></span><div class="num">5-6<small>ans</small></div><h3>Lire et compter</h3><p>Syllabes, premiers mots, nombres jusqu’à 20 et jeux de plateau.</p><ul><li>Lecture</li><li>Maths</li></ul><span class="go">Voir les ateliers {I["arrow"]}</span></a>
<a class="age-card a3 rv" href="collection.html?age=7-8" style="--d:.16s"><span class="deco"></span><div class="num">7-8<small>ans</small></div><h3>Comprendre et explorer</h3><p>Textes courts, calcul en jeux, découverte du vivant.</p><ul><li>Lecture</li><li>Maths</li><li>Sciences</li></ul><span class="go">Voir les ateliers {I["arrow"]}</span></a>
<a class="age-card a4 rv" href="collection.html?age=9-10" style="--d:.24s"><span class="deco"></span><div class="num">9-10<small>ans</small></div><h3>Défis et raisonnement</h3><p>Énigmes, logique et tables de multiplication à apprivoiser.</p><ul><li>Logique</li><li>Maths</li></ul><span class="go">Voir les ateliers {I["arrow"]}</span></a>
</div></div></section>

<section class="sec" style="padding-top:0"><div class="wrap">
<div class="split">
<div class="panel home rv"><span class="eyebrow">À la maison</span><h3>Un moment à partager</h3><p>Des ateliers courts, avec des consignes claires pour l’adulte, à faire le mercredi, pendant les vacances ou après le goûter.</p><ul><li>{I["check"]}Licence familiale</li><li>{I["check"]}Réimprimez pour vos enfants</li></ul><a class="btn btn-primary" href="collection.html?usage=maison">Ateliers pour la maison</a>
<svg class="ghost-ico" viewBox="0 0 120 120" aria-hidden="true"><path d="M14 58L60 16l46 42v44H14z" fill="#F2C14E" opacity=".55"/><rect x="48" y="64" width="24" height="38" rx="4" fill="#fff" opacity=".8"/></svg></div>
<div class="panel class rv" style="--d:.1s"><span class="eyebrow" style="color:#F2C14E">En classe</span><h3>Prêt pour toute la classe</h3><p>Des supports à photocopier et à projeter, avec une licence pensée pour l’enseignant, du jour de la rentrée aux ateliers autonomes.</p><ul><li>{I["check"]}Licence classe</li><li>{I["check"]}Fiches à photocopier</li></ul><a class="btn btn-light" href="collection.html?usage=classe">Ateliers pour la classe</a>
<svg class="ghost-ico" viewBox="0 0 120 120" aria-hidden="true"><rect x="10" y="22" width="100" height="62" rx="8" fill="#6FB297" opacity=".5"/><path d="M30 104h60M60 84v20" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/></svg></div>
</div></div></section>

<section class="pack sec"><div class="wrap">
<div class="rv"><span class="eyebrow">Pour commencer</span><h2>Le pack découverte</h2><p>Quatre mini-ateliers, un par tranche d’âge. Le moyen le plus simple d’essayer l’univers avant de choisir un cahier complet.</p>
<ul class="incl"><li><i style="background:#F2C14E"></i>Un atelier de graphisme (3-4 ans)</li><li><i style="background:#6FB297"></i>Un atelier de lecture (5-6 ans)</li><li><i style="background:#7FAEE0"></i>Un atelier de calcul (7-8 ans)</li><li><i style="background:#EE8A6B"></i>Une mission de logique (9-10 ans)</li></ul>
<div class="price-row"><div class="price-big">14,90 €</div><a class="btn btn-primary" href="produit.html?id=pack-decouverte">Voir le pack</a></div></div>
<div class="fan rv" style="--d:.1s" aria-hidden="true">{sheet("premiers-graphismes")}{sheet("je-dechiffre")}{sheet("additions-jeux")}{sheet("missions-logique")}</div>
</div></section>

<section class="sec" id="comment"><div class="wrap">
<div class="sec-head"><div class="rv"><span class="eyebrow">Comment ça marche</span><h2>De la boutique à la table, en quatre gestes</h2></div></div>
<div class="steps">
<div class="step rv" style="--c:#FBEBBE"><div class="bubble">{I["cursor"].replace('d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.4l6-.8z"','d="M6 4l12 7-5.2 1.6L10.600 18z"')}<b>1</b></div><h3>Je choisis</h3><p>Par âge, par thème, pour la maison ou la classe.</p></div>
<div class="step rv" style="--c:#D9EDE3;--d:.1s"><div class="bubble">{I["lock"]}<b>2</b></div><h3>Je paie</h3><p>Par carte (Stripe) ou avec PayPal, en toute sécurité.</p></div>
<div class="step rv" style="--c:#DDEAF8;--d:.2s"><div class="bubble">{I["dl"]}<b>3</b></div><h3>Je télécharge</h3><p>Le lien s’affiche tout de suite et arrive aussi par e-mail.</p></div>
<div class="step rv" style="--c:#FADCD0;--d:.3s"><div class="bubble">{I["print"]}<b>4</b></div><h3>J’imprime</h3><p>En A4, à la maison ou à l’école. Et c’est parti.</p></div>
</div></div></section>

<section class="sec peek"><div class="wrap">
<div class="sec-head"><div class="rv"><span class="eyebrow">Voir l’intérieur</span><h2>Avant d’acheter, on regarde les pages</h2></div><span class="strip-cap rv">Faites défiler {I["arrow"].replace("<svg","<svg width='20' height='20'")}</span></div>
<div class="strip rv" tabindex="0" aria-label="Aperçu de pages intérieures">
<div class="pg" data-inner="premiers-graphismes:0"></div><div class="pg" data-inner="je-dechiffre:1"></div><div class="pg" data-inner="compter-20:2"></div><div class="pg" data-inner="histoires-courtes:3"></div><div class="pg" data-inner="petits-explorateurs:0"></div><div class="pg" data-inner="missions-logique:1"></div>
</div></div></section>

<section class="sec"><div class="wrap wm">
<div class="wmwrap rv"><div class="doc"><svg viewBox="0 0 210 297" aria-hidden="true"><rect width="210" height="297" fill="#fff"/><rect width="210" height="34" fill="#D9EDE3"/><text x="14" y="22" font-family="Fraunces,serif" font-weight="700" font-size="13" fill="#1D2A4A">Je déchiffre</text><g fill="none" stroke="#245C45" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"><path d="M20 90 q30 -40 60 0 t60 0 t60 0"/><path d="M20 140 l25 -30 l25 30 l25 -30 l25 30 l25 -30 l25 30"/></g><g fill="#6FB297"><circle cx="50" cy="200" r="16"/><circle cx="100" cy="200" r="16"/><circle cx="150" cy="200" r="16"/></g></svg>
<div class="tag">{I["lock"]}<span>Fichier réservé à Prénom Nom · commande n° 000000</span></div></div><span class="pointer">Discret, en bas de page</span></div>
<div class="rv" style="--d:.1s"><span class="eyebrow">Fichier tatoué</span><h2>Un PDF à votre nom, pour protéger le travail de création</h2>
<p>Chaque fichier est marqué automatiquement avec votre nom et votre numéro de commande, en bas de page. Il reste lisible et imprimable, comme n’importe quel PDF.</p>
<p>Pour vous, rien ne change : vous téléchargez, vous imprimez, vous utilisez autant que votre licence le permet. Pour la créatrice, c’est la garantie que ses ateliers ne circulent pas librement.</p>
<p><a class="link" href="produit.html">Voir un exemple sur une fiche produit</a></p></div>
</div></section>

<section class="sec" id="faq" style="background:var(--paper2)"><div class="wrap">
<div class="sec-head" style="justify-content:center;text-align:center"><div class="rv"><span class="eyebrow">Questions fréquentes</span><h2 style="margin-inline:auto">Avant de commander</h2></div></div>
<div class="faq rv">
<details><summary>Comment reçois-je mes fichiers ?</summary><div class="ans">Dès le paiement validé, la page de confirmation affiche vos liens de téléchargement. Ils vous sont aussi envoyés par e-mail, pour les retrouver quand vous voulez.</div></details>
<details><summary>Quelle différence entre licence familiale et licence classe ?</summary><div class="ans">La licence familiale couvre les enfants de votre foyer. La licence classe est destinée à un enseignant pour sa classe. Le détail est précisé sur chaque fiche produit.</div></details>
<details><summary>Que veut dire « fichier tatoué » ?</summary><div class="ans">Votre nom et votre numéro de commande sont ajoutés discrètement en bas des pages. Cela ne gêne ni la lecture ni l’impression.</div></details>
<details><summary>Comment payer ?</summary><div class="ans">Par carte bancaire (Stripe) ou avec PayPal. Le prix affiché inclut la TVA applicable dans votre pays.</div></details>
<details><summary>Puis-je réimprimer ?</summary><div class="ans">Oui, autant de fois que votre licence le permet. Le fichier reste disponible dans votre e-mail de commande.</div></details>
</div></div></section>
'''
    return h + foot()

# ---------------- COLLECTION ----------------
def collection():
    h = head("La boutique — Les P’tits Apprentis", "Tous les ateliers à imprimer, à filtrer par âge, thème et usage.", "collection.html")
    def opt(name, val, label, dot=None, n=""):
        d = f'<i style="background:{dot}"></i>' if dot else ""
        return f'<label class="opt"><input type="checkbox" name="{name}" value="{val}"><span class="box"></span>{d}{label}</label>'
    h += f'''
<section class="phead"><div class="wrap"><nav class="crumbs" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><span>/</span><span>La boutique</span></nav><h1>Tous les ateliers</h1><p class="lead">Filtrez par âge, par thème, ou selon l’usage : à la maison ou en classe.</p></div></section>
<div class="wrap coll">
<aside class="filters" id="filters" aria-label="Filtres">
<div class="drawer-head"><h2>Filtres</h2><button class="icon-btn" data-close aria-label="Fermer les filtres">{I["x"]}</button></div>
<div class="fgroup"><h4>Âge</h4>{opt("age","3-4","3-4 ans","#F2C14E")}{opt("age","5-6","5-6 ans","#6FB297")}{opt("age","7-8","7-8 ans","#7FAEE0")}{opt("age","9-10","9-10 ans","#EE8A6B")}</div>
<div class="fgroup"><h4>Thème</h4>{opt("th","graphisme","Graphisme")}{opt("th","lecture","Lecture")}{opt("th","maths","Maths")}{opt("th","logique","Logique")}{opt("th","sciences","Sciences")}</div>
<div class="fgroup"><h4>Usage</h4>{opt("use","maison","À la maison")}{opt("use","classe","En classe")}</div>
<div class="drawer-foot"><button class="btn btn-primary btn-block" data-close>Voir les <span data-count-res>10 ateliers</span></button><p style="text-align:center;margin-top:10px"><button class="rm" data-reset>Tout effacer</button></p></div>
</aside>
<div>
<div class="toolbar"><span class="count" data-count-res>10 ateliers</span>
<div class="tools"><button class="btn-filter" data-open-filters>{I["filter"]}Filtrer</button>
<label class="sr" for="sort">Trier par</label><select id="sort"><option value="pop">Trier : sélection</option><option value="age">Âge croissant</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option></select></div></div>
<div class="active-chips" id="chips"></div>
<div class="grid" id="grid" aria-live="polite"></div>
<div class="rv" style="margin-top:70px;background:var(--miel-s);border-radius:var(--r);padding:36px 40px;display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><div><h3 style="font-size:1.6rem">Vous hésitez ?</h3><p style="color:var(--ink2)">Le pack découverte réunit quatre mini-ateliers, un par tranche d’âge.</p></div><a class="btn btn-primary" href="produit.html?id=pack-decouverte">Voir le pack · 14,90 €</a></div>
</div></div>
'''
    return h + foot()

# ---------------- PRODUIT ----------------
def produit():
    h = head("Atelier — Les P’tits Apprentis", "Fiche produit : aperçu des pages, licence, téléchargement immédiat.", "collection.html")
    h += f'''
<div class="wrap" id="prod"><nav class="crumbs" aria-label="Fil d’Ariane" style="padding-top:26px"><a href="index.html">Accueil</a><span>/</span><a href="collection.html">La boutique</a><span>/</span><span id="p-crumb"></span></nav>
<div class="prod" style="padding-top:20px">
<div class="viewer"><div class="vmain"><div class="vbadge">{I["eye"]}Voir l’intérieur</div><div class="vpage" id="vpage"></div><button class="vnav prev" aria-label="Page précédente">{I["left"]}</button><button class="vnav next" aria-label="Page suivante">{I["right"]}</button><span class="vcount" id="vcount" aria-live="polite"></span></div>
<div class="thumbs" id="thumbs"></div></div>
<div class="pinfo">
<div class="pills" id="p-pills"></div>
<h1 id="p-title"></h1>
<div class="pprice"><span data-pprice></span><small>PDF à télécharger</small></div>
<p class="desc" id="p-desc"></p>
<fieldset style="border:0"><legend class="sr">Choisir une licence</legend>
<div class="lic">
<label><input type="radio" name="lic" value="fam" checked><div class="o"><span class="radio"></span><span><b>Licence familiale</b><small>Pour les enfants de votre foyer. Impression à la maison.</small></span><span class="p" id="o-fam"></span></div></label>
<label><input type="radio" name="lic" value="cl"><div class="o"><span class="radio"></span><span><b>Licence classe</b><small>Pour un enseignant et sa classe. Photocopies et projection.</small></span><span class="p" id="o-cl"></span></div></label>
</div></fieldset>
<div class="buy"><button class="btn btn-primary btn-block" data-add="drawer">Ajouter au panier · <span data-pprice></span></button><button class="btn btn-ghost btn-block" data-add="now">Acheter maintenant</button></div>
<div class="instant">{I["dl"]}<span><b>Téléchargement immédiat.</b> Dès le paiement, vos liens s’affichent et vous sont envoyés par e-mail. Aucun envoi postal.</span></div>
<div class="mini-rea"><div>{I["lock"]}Paiement Stripe ou PayPal</div><div>{I["print"]}A4, couleur ou noir et blanc</div><div>{I["mail"]}Lien aussi par e-mail</div><div>{I["pencil"]}Fichier tatoué à votre nom</div></div>
<div class="acc">
<details open><summary>Ce que contient l’atelier</summary><div class="ans"><dl class="specs"><dt>Format</dt><dd>PDF, A4 à imprimer</dd><dt>Pages</dt><dd id="sp-pages"></dd><dt>Impression</dt><dd>Couleur ou noir et blanc</dd><dt>Livraison</dt><dd>Téléchargement immédiat, aucun envoi postal</dd></dl></div></details>
<details><summary>Licence : ce que vous pouvez faire</summary><div class="ans"><ul class="can"><li>Imprimer le fichier autant de fois que nécessaire pour votre usage</li><li>L’utiliser avec vos enfants ou votre classe, selon la licence choisie</li><li class="no">Le partager, le revendre ou le mettre en ligne</li></ul><p class="lic-note" style="margin-top:10px">Texte indicatif, à valider avec les conditions de vente définitives.</p></div></details>
<details><summary>Fichier tatoué : en clair</summary><div class="ans">Votre nom et votre numéro de commande sont ajoutés discrètement en bas des pages au moment du téléchargement. Cela n’empêche pas d’imprimer. Cela protège simplement le travail de création.</div></details>
</div>
</div></div></div>

<section class="sec how-wm"><div class="wrap wm">
<div class="wmwrap rv"><div class="doc"><svg viewBox="0 0 210 297" aria-hidden="true"><rect width="210" height="297" fill="#fff"/><rect width="210" height="34" fill="#DDEAF8"/><text x="14" y="22" font-family="Fraunces,serif" font-weight="700" font-size="13" fill="#1D2A4A">Atelier à imprimer</text><g fill="#E6DCC7"><rect x="14" y="60" width="170" height="8" rx="4"/><rect x="14" y="80" width="140" height="8" rx="4"/><rect x="14" y="100" width="160" height="8" rx="4"/></g><rect x="14" y="130" width="182" height="110" rx="12" fill="#DDEAF8"/></svg><div class="tag">{I["lock"]}<span>Fichier réservé à Prénom Nom · commande n° 000000</span></div></div><span class="pointer">Votre tatouage</span></div>
<div class="rv" style="--d:.1s"><span class="eyebrow">Fichier tatoué</span><h2>Ce que vous recevez, en trois lignes</h2><p>1. Vous payez, le téléchargement s’ouvre immédiatement.</p><p>2. Le PDF est personnalisé : votre nom et votre numéro de commande apparaissent en bas de page.</p><p>3. Vous imprimez comme d’habitude. Le tatouage ne change rien à la qualité.</p></div>
</div></section>

<section class="sec"><div class="wrap"><div class="sec-head"><div class="rv"><span class="eyebrow">Dans le même univers</span><h2>Vous aimerez aussi</h2></div><a class="link" href="collection.html">Toute la boutique</a></div><div class="grid" id="similar" style="grid-template-columns:repeat(4,1fr)"></div></div></section>
<div class="stickybar"><b data-pprice></b><button class="btn btn-primary" data-add="drawer">Ajouter au panier</button></div>
<style>@media(max-width:1100px){{#similar{{grid-template-columns:repeat(2,1fr)!important}}}}</style>
'''
    return h + foot()

# ---------------- A PROPOS ----------------
def apropos():
    h = head("À propos — Les P’tits Apprentis", "La marque Les P’tits Apprentis, son histoire et ses engagements.", "a-propos.html")
    h += f'''
<section class="phead"><div class="wrap"><nav class="crumbs" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><span>/</span><span>À propos</span></nav><h1>Derrière Les P’tits Apprentis</h1><p class="lead">Une page pour mettre un visage et une voix sur les ateliers. Les encadrés pointillés sont à remplir avec vos mots.</p></div></section>
<section class="sec" style="padding-top:50px"><div class="wrap about-grid">
<div style="display:grid;gap:34px">
<div class="slot rv"><span class="tagx">Votre histoire ici</span><p>[Racontez en quelques lignes ce qui vous a donné envie de créer ces ateliers : un déclic, une rencontre, un besoin vu de près.]</p><p>[Deuxième paragraphe : votre parcours, en quelques phrases, avec vos mots.]</p></div>
<div class="slot rv"><span class="tagx">Votre approche pédagogique</span><p>[Ce qui guide la conception de chaque atelier : progressivité, plaisir, autonomie de l’enfant, accompagnement de l’adulte…]</p></div>
</div>
<div class="portrait rv" style="--d:.1s"><div><svg viewBox="0 0 90 90" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="45" cy="34" r="16"/><path d="M14 80c4-18 18-26 31-26s27 8 31 26"/></svg>Votre portrait ici<br><span style="font-weight:600;font-size:.9rem">Photo ou illustration, format 4:5</span></div></div>
</div></section>
<section class="sec" style="padding-top:20px"><div class="wrap">
<div class="sec-head"><div class="rv"><span class="eyebrow">Ce que la boutique garantit</span><h2>Trois engagements simples</h2></div></div>
<div class="vals">
<div class="val rv" style="--bg:var(--miel-s)"><div class="ic">{I["dl"]}</div><h3>Prêt tout de suite</h3><p>Vous achetez, vous téléchargez, vous imprimez. Pas d’attente, pas de livraison.</p></div>
<div class="val rv" style="--bg:var(--sauge-s);--d:.1s"><div class="ic">{I["book"]}</div><h3>Pensé par âge</h3><p>Chaque atelier indique clairement l’âge visé, pour choisir sans hésiter.</p></div>
<div class="val rv" style="--bg:var(--ciel-s);--d:.2s"><div class="ic">{I["lock"]}</div><h3>Un travail protégé</h3><p>Des fichiers tatoués et une licence claire : un cadre simple et respectueux.</p></div>
</div>
<div class="slot rv" style="margin-top:34px"><span class="tagx">Votre engagement</span><p>[Une phrase ou deux sur vos valeurs : à compléter avec vous.]</p></div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta-band rv"><h2>Prêt à essayer un premier atelier ?</h2><a class="btn btn-primary" href="produit.html?id=pack-decouverte">Découvrir le pack · 14,90 €</a></div></div></section>
'''
    return h + foot()

# ---------------- PANIER ----------------
def panier():
    h = head("Mon panier — Les P’tits Apprentis", "Votre panier et paiement.", "")
    h += f'''
<section class="phead"><div class="wrap"><nav class="crumbs" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><span>/</span><span>Panier</span></nav><h1>Mon panier</h1></div></section>
<div class="wrap cart-page">
<div><div id="cart-lines"></div>
<div class="promo" id="promo"><div class="mini" data-cover="pack-decouverte"></div><div><b>Ajouter le pack découverte</b><small>Quatre mini-ateliers, un par âge · 14,90 €</small></div><button data-add-pack>Ajouter</button></div>
<p style="margin-top:28px"><a class="link" href="collection.html">Continuer mes achats</a></p></div>
<aside class="summary"><h2>Récapitulatif</h2>
<div class="srow"><span data-count>1 article</span><span data-total>0 €</span></div>
<div class="srow"><span>Livraison</span><span>Aucune, 100 % numérique</span></div>
<div class="srow tot"><span>Total</span><b data-total>0 €</b></div>
<div id="pay-box"><div class="pay"><button class="btn btn-primary btn-block">Payer par carte (Stripe)</button><button class="btn btn-pp btn-block">Payer avec PayPal</button></div>
<div class="sec-note">{I["dl"]}<span><b>Téléchargement immédiat.</b> Vos liens s’affichent dès le paiement et arrivent par e-mail.</span></div>
<div class="sec-note">{I["lock"]}<span>Fichiers tatoués à votre nom. Prix en €, TVA du pays de l’acheteur incluse (guichet unique européen).</span></div></div>
</aside></div>
'''
    return h + foot()

for name, fn in [("index", index), ("collection", collection), ("produit", produit), ("a-propos", apropos), ("panier", panier)]:
    with open(os.path.join(ROOT, name + ".html"), "w", encoding="utf-8") as f:
        f.write(fn())
print("ok")
