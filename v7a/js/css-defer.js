/* LCP accueil (03/12) : applique styles.css sans bloquer le premier rendu.
   Le premier écran est couvert par <style id="critical-css"> ; styles.css est déjà téléchargé via
   <link rel="preload" as="style">. Sans JS, <noscript> charge styles.css normalement.
   Le lien est inséré juste après #critical-css pour garder l'ordre de la cascade d'avant
   (critical-css, styles.css, puis motion-css). Aucun gestionnaire inline (CSP). */
(function (d) {
  if (d.querySelector('link[rel="stylesheet"][href="styles.css"]')) return;
  var l = d.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'styles.css';
  var c = d.getElementById('critical-css');
  if (c && c.parentNode) c.parentNode.insertBefore(l, c.nextSibling);
  else d.head.appendChild(l);
})(document);
