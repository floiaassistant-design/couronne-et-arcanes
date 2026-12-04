# Lame de feu — pilote d’animation

## Essayer la version de revue

Ouvrir le jeu web de la branche ou son export `JOUER.html`. Dans **Développeur**,
lancer une bataille test. La Lame de feu fait partie du deck de départ du
laboratoire. Si elle est encore en pioche, avancer d’un tour ou augmenter son
nombre d’exemplaires dans la configuration du laboratoire. Sélectionner la carte,
choisir une ligne ou sa cible, puis cliquer **Lancer le sort**. Une ligne vide
permet de voir l’effet sur la couronne. Le laboratoire ne modifie pas l’aventure.

## Mouvement et lisibilité

- À vitesse normale, le croissant part de la couronne qui lance le sort. Une
  traînée le suit pendant le trajet vers la cible. Quand la couronne est hors
  champ, le mouvement entre depuis son côté du plateau.
- L’impact démarre à 420 ms, en même temps que le nombre de dégâts ou de
  protection. Les braises montent puis s’effacent. Les éléments ne bouclent pas.
- Le lecteur utilise la cible désignée par le moteur pour les deux camps. Le
  résultat est sauvegardé avant la lecture. Le mode réduit, les animations
  désactivées et Passer affichent le résultat sans rejouer le sort.
- Les cadres de cartes, le ciblage, les coûts et les dégâts suivent le jeu
  existant. Ce lot porte sur la Lame de feu seule.

## Sources et distributions

Le [reçu v01](approvals/lame-de-feu-pilote-v01.json) identifie les quatre PNG
originaux et les quatre WebP transparents utilisés sur le plateau. L’accord porte
sur leur essai en PR. La revue artistique porte sur le mouvement joué dans
l’arène. Le builder vérifie les empreintes des WebP et embarque les mêmes octets
dans l’export hors ligne.

Le parcours `tests/browser_combat_fx.py` vérifie le déclenchement dans les deux
camps, le lien entre le délai d’impact et celui des chiffres, la vitesse ×2 et le
nettoyage. Le parcours des sorts couvre l’annulation de la sélection, la reprise
et le repli en cas d’erreur. Les contrôles et les limites sont consignés dans la
PR de revue.

## Orientation du croissant

Le croissant est présenté en miroir dans son propre axe, pour le joueur et
pour l’adversaire. La traînée, l’impact et les braises conservent leur place
et leur rythme. Le contrôle navigateur compare le centre du croissant à son
point d’ancrage et vérifie que le trajet atteint toujours le point d’impact
dans les deux sens.
