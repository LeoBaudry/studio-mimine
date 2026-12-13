# À tester une fois le site en ligne (HTTPS)

Points qu'on ne peut pas vérifier en local : ils demandent une page servie en HTTPS et un
vrai téléphone.

## Parallaxe de profondeur au gyroscope (page Studio)

Composant `src/components/ParallaxImage.astro` (`img-auto-parallax`), photo
`public/img/parallax/mimine-tapis.jpg` sur `/studio`.

Pourquoi en ligne : le gyroscope n'est accessible que sur une page sécurisée. En `http://`
(par exemple le site ouvert sur le téléphone via l'adresse IP du PC), l'image reste fixe.

À vérifier sur téléphone :

- **Android (Chrome)** : le bouton acide affiche « Inclinez le téléphone ». En inclinant le
  téléphone, la tête de Mimine glisse devant le tapis. Un toucher sur le bouton le fait
  disparaître.
- **iPhone (Safari)** : le bouton affiche « Touchez, puis inclinez ». Le toucher ouvre la
  demande d'accès aux mouvements ; après acceptation, le texte devient « Inclinez le
  téléphone », puis le bouton disparaît au bout de 2,5 s et l'effet suit l'inclinaison.
  Si on refuse, le bouton disparaît et l'image reste fixe.
- **Force de l'effet** : sur écran tactile, `strengthTouch` vaut 0,045 (plus marqué qu'en
  desktop, à 0,014). Regarder le contour de la tête et des oreilles : s'il y a des bavures
  ou un bord trop net, descendre vers 0,035.
- **Mouvement réduit** activé sur le téléphone : pas de bouton, image fixe.
- **Après un changement de page** (aller sur une autre page puis revenir sur Studio) :
  l'effet et le bouton fonctionnent toujours.
- **Réseau** : aucun fichier `.onnx` téléchargé (la profondeur vient du `.depth.png`
  précalculé).
