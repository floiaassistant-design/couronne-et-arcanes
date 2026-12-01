# Héros adverses de l’arène peinte

Chaque mission de la campagne choisit le WebP dédié à son adversaire via
l’identifiant de rencontre déjà présent dans le combat, y compris à la reprise.
Les associations et les noms exacts des douze missions figurent dans le
[reçu d’import](approvals/heros-adverses-v01.json).

Dans la Tour, les étages 5, 10, 15 et 20 affichent chacun leur Gardien du
Sceau. Les étages ordinaires partagent un visuel par faction. Le laboratoire
garde un socle adverse libre. Le [registre des Gardiens](approvals/gardiens-tour-v01.json)
identifie les WebP exacts et leur provenance dans l’atelier. Leur proposition
artistique conserve le statut en revue dans le registre source.

| Faction | Étages de l’épreuve | Image dans l’inventaire d’origine |
| --- | --- | --- |
| Aube | 1, 2, 3, 4 | 04, chevalier doré |
| Sylve | 6, 7, 8 | 11, dryade |
| Ombre | 9, 11, 12 | 06, épéiste sombre |
| Forge | 13, 14, 16 | 09, forgeron |
| Éther | 17, 18, 19 | 13, guerrière en armure argentée |

Le [reçu des épreuves](approvals/epreuves-tour-v01.json) rattache les cinq
exports aux PNG exacts de la planche `Inventaire-des-PNG.jpg` dans l’archive
d’origine. Il conserve l’autorisation d’import, les chemins dans l’archive,
les empreintes des deux formats et le recadrage employé.

Les exports transparents de 152 × 183 px sont orientés vers le joueur dans
l’image source. Leur socle est centré en (1522, 510) dans le repère du décor.
Un décalage du fond de trois pixels aligne le dernier rang de pixels visibles
sur le point de contact. La respiration étire légèrement la pose en hauteur
autour de la ligne des pieds, avec un maximum de 1,6 % à 42 % d’une boucle
de quatre secondes. La pose originale s’affiche si les animations du jeu sont
désactivées ou si le navigateur demande un mouvement réduit. Le cadrage montre
les deux socles à partir de 960 pixels de largeur. Sur un écran plus étroit,
le socle défile avec le plateau. Le visuel décoratif laisse passer les clics.

Les PNG, les WebP exacts et la référence de révision du Druide égaré
proviennent de l’[archive du 8 novembre 2026](https://chatgpt.com/library?file_id=libfile_f72c90383e5c81918c0691e5cff0b159&account_id=personal).
La branche de préparation de l’atelier n’avait encore enregistré aucun visuel
de ce lot. Le reçu consigne cette provenance, les prompts, les droits, les
dimensions, les poids et les SHA-256. Le statut de revue artistique du registre
de reprise est conservé séparément de l’accord d’intégration au jeu.

Les octets WebP sont embarqués dans `assets/arena-enemies-art.css`, feuille
partagée par le web et JOUER.html. Le builder vérifie les douze associations
de campagne, les vingt étages de la Tour et les quinze rencontres de donjon,
ainsi que les dimensions, la transparence, les octets et les empreintes.
Les tests couvrent le rendu, les ancrages, le mouvement réduit, la reprise
et l’export sans réseau.

## Donjons

| Donjon | Salle 1 | Salle 2 | Boss | Embuscades |
| --- | --- | --- | --- | --- |
| Les Racines d’Ysara | Veilleur de mousse | Prêtresse des Ronces | Ancien des Profondeurs | Chasseur de reliques sylvestre |
| La Fonderie des Cendres | Sapeur des Cendres | Ingénieure des Runes | Colosse du Soufre | Chasseur de reliques de la forge |
| Les Cryptes de Minuit | Porte-Cendres | Conseiller spectral | Reine des Sépulcres | Chasseur de reliques de la crypte |

La vue sélectionne les visuels de donjon seulement pour le mode `dungeon`.
Chaque salle prend sa clé `D_<donjon>_<salle>`. Les deux embuscades prennent
la même clé `B_<donjon>` selon leurs identifiants `B_<donjon>_2` et `B_<donjon>_3`.
L’identifiant de combat est déjà enregistré et suffit à retrouver le visuel
à la reprise, y compris au milieu d’une embuscade.

Le [reçu v01](approvals/heros-donjons-v01.json) conserve les planches originales,
leur direction visuelle, le recadrage par quadrant et les empreintes des exports.
Le propriétaire a autorisé l’intégration de ce lot via la
[PR 108](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/108)
sous réserve des contrôles du jeu.
