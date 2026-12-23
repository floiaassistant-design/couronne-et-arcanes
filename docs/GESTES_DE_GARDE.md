# Attaques et interceptions des gardiens

Trois unités partagent un écu lumineux près de la carte qui protège la
couronne. Le moteur désigne le gardien dans l’événement de frappe lorsqu’il
intercepte réellement ou qu’un test de menace sur la couronne qualifie
l’interposition du Cœur ou du Prisme. La présentation réutilise cet événement
pour afficher l’écu au bon endroit, y compris entre deux lignes.

| Unité | Geste au départ de la carte qui attaque | Impact sur la carte touchée |
| --- | --- | --- |
| Golem runique | Recul d’armement puis coup de poing runique | Éclats de roche |
| Sentinelle prismatique | Balayage montant du bras cristallin | Éclats prismatiques |
| Porte-égide | Pas court et coup de bouclier solaire | Étincelles d’acier |

Chaque geste s’oriente de la carte attaquante vers sa cible. Il atteint son
point de contact à 420 ms sur la chronologie de référence, soit 600 ms à ×1,
en même temps que l’impact et le nombre de dégâts. Le bouclier provoque un
recul bref. Le poing marque un arrêt et la cible se tasse avant de se redresser.
Le cristal poursuit sa montée et soulève la cible. Chaque carte retrouve sa
pose initiale sans changer de case.

Pendant une interception, l’écu s’ouvre sur le gardien avant le coup. Le
gardien reçoit l’impact du geste qui le touche. Ainsi, un Porte-égide qui
intercepte le poing du Golem reçoit des éclats de roche. Une flèche interceptée
conserve son impact habituel. Le mouvement réduit et la lecture accélérée
suivent le lecteur commun.

## Ressources et vérification

Les [gestes offensifs](approvals/frappes-des-gardiens-v01.json) ainsi que
[l’écu et les trois matières](approvals/gestes-de-garde-v01.json) ont leurs
propres reçus. La feuille
`styles/battle/guardian-gestures.css` utilise ces sept calques sur le web et le
constructeur embarque les mêmes WebP, vérifiés par empreinte, dans `JOUER.html`.

Le test navigateur vérifie les départs et les contacts pour les deux camps,
la Garde interligne du Porte-égide contre deux attaques différentes et les
tirs reçus par le Golem et la Sentinelle. Le propriétaire a validé le comparatif
vidéo des trois frappes le 23 décembre 2026. Ce comparatif reconstitue les
mouvements calculés par le jeu. [Tableau d’animations](https://app.notion.com/p/42c6633072a8814fbe1bedd2f2fb949d)

## Gardiens de bois et de pierre

Le Gardien des Racines arme un coup accompagné d’écorce et d’éclats de bois.
Le Veilleur du tombeau soulève des éclats de pierre et de métal ancien.
Leurs [impacts peints](approvals/gardiens-bois-et-pierre-v01.json) s’orientent
dans le sens de la frappe. Le point de contact et les dégâts restent à 420 ms.
Quand le Gardien riposte, son armement est plus court.

Les deux unités réutilisent l’écu de Garde lors d’une interception réelle,
y compris d’une ligne à l’autre. Lorsqu’une unité les attaque directement,
ils reçoivent l’impact de ce coup.
