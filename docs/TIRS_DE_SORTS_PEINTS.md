# Rayon des Couronnes et Flèche de rupture

| Sort | Projectile et impact | Cible fournie par le jeu |
| --- | --- | --- |
| Rayon des Couronnes | Trait de lumière dorée et éclat chaud | Première unité ennemie sur la ligne ou couronne adverse sur une ligne libre |
| Flèche de rupture | Flèche à pointe d’acier et éclat turquoise resserré | Première unité ennemie sur la ligne. Le moteur ignore son armure et conserve la barrière |

Les peintures transparentes pointent vers la droite. Le lecteur tourne chaque
projectile dans le sens du tir et l’ancre par la pointe. Le trajet part de la
couronne du lanceur ou du bord visible du plateau. À vitesse ×1, l’éclat commun
et les chiffres apparaissent à 420 ms. Le mode à mouvement réduit affiche
directement le résultat et les commandes de vitesse et de saut restent disponibles.

Le [reçu v01](approvals/tirs-de-sort-peints-v01.json) identifie les deux sources
et exports proposés en revue. Les mêmes WebP sont servis sur le web et intégrés
dans `JOUER.html`. Le [parcours navigateur](../tests/browser_spell_targeting.py)
vérifie le décodage hors ligne, l’ancrage, une ligne libre et la protection absorbée.
