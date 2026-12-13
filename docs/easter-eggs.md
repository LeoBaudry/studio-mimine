# Easter eggs, idées pour plus tard

Petits clins d'œil cachés autour de Mimine. Faits : la bulle sur le macaron
(`src/scripts/animations/mimine-bubble.ts`) et le message dans la console
(`src/scripts/console.ts`). Le reste est une liste à piocher. Règle commune : discret, jamais
bloquant, désactivé si l'utilisateur préfère réduire les animations.

## Faite

### Bulle de Mimine sur le macaron (section 2)

Si on reste sur la section « Mimine, mascotte du studio » sans cliquer, une petite bulle de
texte finit par apparaître à côté du macaron.

- Elle est accrochée au macaron et le suit, avec un léger retard et une petite ondulation
  (comme un ballon au bout d'un fil), pas collée au pixel près.
- Texte tiré au hasard : « Miaou », « Meow », « Rrrr… », « Ronronne », « Tu cliques ou pas ? ».
- Apparaît après quelques secondes d'inactivité sur la section (à régler, 6 à 8 s), disparaît
  dès qu'on quitte la section ou qu'on clique.
- Style : petite bulle crème ou acide, texte en DM Mono, coins à peine arrondis, une pointe
  vers le macaron.

## Autres pistes

- **Caresse au survol** : passer la souris plusieurs fois de suite sur la tête de Mimine
  (macaron, footer) la fait ronronner : les moustaches vibrent un instant, les yeux se
  plissent de contentement.
- **Code secret** : taper « mimine » au clavier n'importe où sur le site fait traverser
  l'écran à une patte, ou fait pleuvoir quelques photos de la Miminothèque.
- **Onglet abandonné** : quand on change d'onglet, le titre de la page devient « Mimine
  t'attend… » ou « Reviens, il reste des croquettes », et revient à la normale au retour.
- **Logo trop cliqué** : cliquer cinq fois de suite sur le logo du haut le fait bâiller ou
  s'étirer comme dans le préloader.
- **Sieste** : après une longue inactivité sur une page (une minute ou plus), la scrollbar
  en forme de chat ferme les yeux ; elle les rouvre au premier mouvement.
- **Curseur patte** : dans la Miminothèque uniquement, le curseur devient une petite patte
  qui laisse une empreinte furtive au clic.

## Faite aussi

- **Console** : pour les curieux qui ouvrent les outils de développement, la tête de Mimine
  en ASCII (générée depuis le logo) et « miaou miaou miaou », une fois par visite.
