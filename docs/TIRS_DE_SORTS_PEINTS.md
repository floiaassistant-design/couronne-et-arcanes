# Rayon des Couronnes et Flèche de rupture

| Sort | Animation et impact | Cible fournie par le jeu |
| --- | --- | --- |
| Rayon des Couronnes | Faisceau continu de lumière dorée et éclat chaud | Première unité ennemie sur la ligne ou couronne adverse sur une ligne libre |
| Flèche de rupture | Flèche à pointe d’acier et éclat turquoise resserré | Première unité ennemie sur la ligne. Le moteur ignore son armure et conserve la barrière |

Le faisceau s’ouvre entre la source et la cible sur toute leur distance. Il
atteint sa pleine longueur en 173 ms, reste en place à l’impact et s’éteint
à 640 ms. La flèche avance par la pointe. Le départ est la couronne du lanceur
ou le bord visible du plateau. À vitesse ×1, l’éclat et les chiffres apparaissent
à 420 ms. Le mode à mouvement réduit affiche directement le résultat. Les
commandes de vitesse et de saut restent disponibles.

Les reçus du [rayon v02](approvals/rayon-des-couronnes-v02.json) et de la
[flèche v01](approvals/tirs-de-sort-peints-v01.json) identifient les sources et
exports proposés en revue. Le web et `JOUER.html` utilisent les mêmes WebP.
Le [parcours navigateur](../tests/browser_spell_targeting.py) vérifie le décodage
hors ligne, le faisceau encore visible à l’impact, l’ancrage sur une unité ou
la couronne et la protection absorbée.
