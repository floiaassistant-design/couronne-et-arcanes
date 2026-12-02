# Interface d’Astravelle

Le propriétaire a validé la direction V4 le 2 décembre 2026. [Pilote de l’atelier](https://github.com/floiaassistant-design/couronne-et-arcanes-art/pull/31) · [Feuille de route](https://app.notion.com/p/42a6633072a881e9a168d9ceaa6d423c)

## Navigation et affichage

- Le panorama et ses dix repères partagent un même cadrage. Le menu supérieur couvre les formats où des repères sont recadrés. Les contrôles hors champ sont retirés de la navigation au clavier.
- Les bâtiments ouvrent les destinations existantes. Salle du trône, Forge et Marchand pointent vers trois sections de l’Atelier. Le bouton Sauvegardes ouvre la section correspondante du Guide.
- Le niveau, la progression, les ressources et la reprise d’un combat lisent le profil actif. Le bouton Animations utilise le réglage de combat existant.
- Le bouton Plein écran demande au navigateur de masquer ses barres. Le combat présente sa version compacte dans le titre. L’arène conserve ses commandes, sa main et son défilement.
- La Citadelle, l’Académie et la Tour utilisent leurs trois images du pilote. La Collection et l’arène utilisent leurs décors intégrés. Les autres vues utilisent le cadre commun et partagent pour l’instant un décor du pilote. Le Guide utilise les panneaux parchemin.
- Les coffres, montures et nouveaux déblocages en ville décrits dans la feuille de route font l’objet de travaux distincts.

## Sources et distributions

Le [reçu](approvals/astravelle-v04.json) épingle les exports WebP et le commit de
l’atelier. Le [registre](../assets/astravelle-artwork.json) associe chaque export
à son chemin, ses dimensions et son empreinte. Les sources et planches originales
sont conservées dans l’atelier.

`index.html` charge les feuilles dans l’ordre du web. Le builder vérifie le reçu
et les empreintes des fichiers, puis encode les WebP dans la feuille autonome.
Le paquet web distribue les assets locaux et le même `JOUER.html` régénéré.
