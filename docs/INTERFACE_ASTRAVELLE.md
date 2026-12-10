# Interface d’Astravelle

Le propriétaire a validé la direction V4 le 2 décembre 2026. [Pilote de l’atelier](https://github.com/floiaassistant-design/couronne-et-arcanes-art/pull/31) · [Feuille de route](https://app.notion.com/p/42a6633072a881e9a168d9ceaa6d423c)

## Navigation et affichage

- Le panorama et ses dix repères partagent un même cadrage. Le menu supérieur couvre les formats où des repères sont recadrés. Les contrôles hors champ sont retirés de la navigation au clavier.
- L’accueil contient la carte interactive, la barre de commandes et le bouton **Continuer la campagne**, qui lance directement la mission accessible. La **Porte du royaume** ouvre la Campagne. Le prochain défi et le nombre de missions accomplies apparaissent en tête de cette page.
- Salle du trône, Forge et Marchand ouvrent respectivement la progression et la classe du héros, les équipements et les paquets dans l’Atelier. La Collection affiche les cartes découvertes et Mon deck affiche le nombre de cartes équipées.
- Les repères de début de jeu sont dans **Guide → Premiers pas**. Le raccourci **Sauvegardes** ouvre la section du Guide qui permet aussi de commencer une nouvelle partie et de restaurer la partie précédente.
- Le niveau, la progression, les ressources et la reprise d’un combat lisent le profil actif. Le bouton Animations utilise le réglage de combat existant.
- Le bouton Plein écran demande au navigateur de masquer ses barres. Le combat présente sa version compacte dans le titre. L’arène conserve ses commandes, sa main et son défilement.
- L’Académie et la Tour utilisent leurs images du pilote. La Campagne, les Donjons, le Sanctuaire, l’Alchimie, l’Atelier, le Laboratoire et le Guide ont leurs propres panoramas. La Collection et l’arène utilisent leurs décors intégrés. Le Guide conserve ses panneaux parchemin.
- Les coffres, montures et nouveaux déblocages en ville décrits dans la feuille de route font l’objet de travaux distincts.

## Panorama de la Citadelle

L’essai du 10 décembre place la caméra sur un belvédère au-dessus de la vallée.
Le premier plan, les terrasses de la ville et la chaîne de montagnes donnent
des repères de distance. En paysage, la scène montre l’image entière à son
format natif. En portrait, une composition verticale des mêmes lieux remplit
l’écran. Les deux vues partagent les mêmes destinations, avec des coordonnées
adaptées à chaque bâtiment. Le menu couvre les enseignes hors champ.

Le [reçu du panorama](approvals/astravelle-panoramique-v01.json) identifie les
PNG originaux, les deux WebP d’essai et l’image du pilote utilisée comme référence.

## Sources et distributions

Les reçus du [pilote](approvals/astravelle-v04.json), des [trois premiers décors](approvals/astravelle-decors-v01.json)
et des [quatre décors complémentaires](approvals/astravelle-decors-complement.json)
épinglent les exports et leurs commits d’atelier. Le [registre](../assets/astravelle-artwork.json)
associe chaque export à son lot, son chemin, ses dimensions et son empreinte.
Les PNG originaux et les prompts disponibles figurent dans la
[galerie des sept décors](https://github.com/floiaassistant-design/couronne-et-arcanes-art/blob/dbd224714e15d5377ab68463d104ebe650f6d422/ui/citadelle/decors-v01/README.md).

`index.html` charge les feuilles dans l’ordre du web. Le builder vérifie le reçu
et les empreintes des fichiers, puis encode les WebP dans la feuille autonome.
Le paquet web distribue les assets locaux et le même `JOUER.html` régénéré.
Le [parcours navigateur](../tests/browser_astravelle.py) décode les fonds par
écran, vérifie le cadrage et les points d’accès en plein écran, puis contrôle
le clavier et la reprise d’un combat sur ordinateur, écran large et dans les
deux orientations du téléphone.
