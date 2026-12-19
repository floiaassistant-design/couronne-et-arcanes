# Lame de feu, Rayon des Couronnes et Flèche de rupture

Le premier lot de sorts renforce les images peintes déjà intégrées.
Six étincelles partent dans le sens du croissant de feu à partir de 420 ms.
Le cercle doré se déploie à la naissance du faisceau et disparaît avec lui.
La traînée turquoise accompagne la flèche jusqu’à la cible, où une onde
s’ouvre dans l’axe du tir à 420 ms. Ces effets restent purement visuels.
Ils suivent la vitesse du lecteur, disparaissent au saut et restent absents
en mouvement réduit. Aucun effet ne persiste à la reprise.

| Sort | Animation et impact | Cible fournie par le jeu |
| --- | --- | --- |
| Lame de feu | Croissant, traînée et braises projetées | Ennemi le plus avancé de la ligne |
| Rayon des Couronnes | Couronne lumineuse qui s’ouvre au-dessus de la cible, faisceau descendant et éclat chaud | Première unité ennemie sur la ligne ou couronne adverse sur une ligne libre |
| Flèche de rupture | Flèche à pointe d’acier et éclat turquoise resserré | Première unité ennemie sur la ligne. Le moteur ignore son armure et conserve la barrière |

La couronne lumineuse apparaît au-dessus de la cible. Le faisceau commence à
descendre à 120 ms, atteint sa pleine longueur à environ 297 ms et s’éteint avec
la couronne à 640 ms. La flèche avance par la pointe depuis la couronne du
lanceur ou le bord visible du plateau. À vitesse ×1, l’éclat et les chiffres
apparaissent à 420 ms. Le mode à mouvement réduit affiche directement le
résultat. Les commandes de vitesse et de saut restent disponibles.

Les reçus de la [couronne céleste v03](approvals/rayon-des-couronnes-v03.json), du
[faisceau v02 réutilisé](approvals/rayon-des-couronnes-v02.json) et de la
[flèche v01](approvals/tirs-de-sort-peints-v01.json) identifient les sources et
exports. Le web et `JOUER.html` utilisent les mêmes WebP. Le [parcours navigateur](../tests/browser_spell_targeting.py)
vérifie le décodage hors ligne, l’ordre couronne puis rayon, l’axe vertical,
l’impact sur une unité ou la couronne adverse et la protection absorbée.
