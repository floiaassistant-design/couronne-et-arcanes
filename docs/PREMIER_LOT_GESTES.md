# Premier lot d’animations de contact

La [vue des animations partagées](https://app.notion.com/p/42c6633072a8814fbe1bedd2f2fb949d?v=42c6633072a8811ea856000ca242d217)
réunit les pistes pour les cartes. Ce premier essai compare trois gestes à
vitesse normale dans le jeu.

| Carte | Attaque normale | Effet conditionnel |
| --- | --- | --- |
| Milicien de l’Aube | Bref élan, entaille diagonale argentée et petit éclat au contact | Même entaille lors d’une Riposte |
| Loup des Brumes | Griffure courte au contact | Bond plus ample à la lecture de la Charge du moteur |
| Marteau des Monts | Armement légèrement retardé, coup de masse et poussière aux pieds de la cible | Nuage plus large et déplacement de la cible au moment du recul réellement résolu |

La carte part du côté de l’attaquant. L’entaille et la griffure suivent l’axe
vers la cible. La poussière garde son orientation au sol. Les nombres utilisent
l’instant d’impact commun à 420 ms. Le recul se lit dans sa propre étape et la
poussière ne se renforce que lorsque cette étape existe. Les attaques, les
déplacements, la Charge et le recul viennent des événements du combat.

## Entaille partagée

Le Milicien conserve son entaille courte et son éclat de contact. Le Trappeur sylvestre utilise une ronce. La [Lame nocturne](ATTAQUES_DES_CARTES.md#voiles-de-lombre) possède une diagonale magenta. Le [Paladin et le Capitaine](ATTAQUES_DES_CARTES.md#duo-de-laube)
ont chacun leur propre geste. Le test vérifie les cinq attaques et la
Riposte du Paladin hors ligne.

## Distributions et revue

Le [reçu v01](approvals/gestes-premier-lot-v01.json) identifie les trois dessins
originaux et les exports transparents. La feuille `styles/battle/unit-gestures.css`
utilise ces fichiers sur le web. Le constructeur de `JOUER.html` vérifie leurs
empreintes et embarque les mêmes octets. Le lecteur existant fournit ×2, Passer,
la reprise sans relecture et le résultat immédiat en mouvement réduit.

Le [pilotage des attaques peintes](ATTAQUES_DES_CARTES.md) fournit la base du
premier lot et de l’entaille partagée intégrés sur GitHub.
