# Lot d’animations de Garde

Trois unités partagent un écu lumineux près de la carte qui protège la
couronne. Le moteur désigne le gardien dans l’événement de frappe lorsqu’il
intercepte réellement ou qu’un test de menace sur la couronne qualifie
l’interposition du Cœur ou du Prisme. La présentation réutilise cet événement
pour afficher l’écu au bon endroit, y compris entre deux lignes.

| Unité | Matière | Attaque de contact et point de Garde |
| --- | --- | --- |
| Golem runique | Pierre | Coup lourd, éclats de roche |
| Sentinelle prismatique | Cristal | Coup lourd, éclats prismatiques |
| Porte-égide | Acier | Frappe au bouclier, étincelles métalliques |

L’écu apparaît juste avant l’impact à 420 ms. Le recul visuel, le mouvement
réduit et la lecture accélérée suivent le lecteur commun. Les dégâts,
le déclenchement de la Garde et les autres règles restent calculés par le moteur.

## Ressources et vérification

Quatre calques transparents sont décrits dans le [reçu v01](approvals/gestes-de-garde-v01.json).
La feuille `styles/battle/guardian-gestures.css` utilise ces exports sur le web et
le constructeur embarque les mêmes WebP, vérifiés par empreinte, dans `JOUER.html`.

Le test navigateur vérifie la Garde interligne du Porte-égide, une attaque sans
interception et le contact de chaque unité hors réseau. Ce lot est proposé à
la revue visuelle. [Tableau d’animations](https://app.notion.com/p/42c6633072a8814fbe1bedd2f2fb949d)
