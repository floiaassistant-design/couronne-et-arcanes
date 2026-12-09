## Éther et sorts — import manuel demandé le 23/10/2026

La demande d’ajouter les cartes créées autorise la PR jeu d’import des onze Éther (atelier nº 26, `53d47b136391582dc4fb9755c3c4cad0a5f5df00`) et 23 sorts (atelier nº 27, `2871642c54e53568153b2d9f3d69a07a7d5bd169`). Reçus `approvals/ether-onze-cartes-20261023.json` et `approvals/sorts-vingt-trois-cartes-20261023.json`, distincts des validations artistiques des pilotes. Les autres images restent review dans les sources atelier inchangées. Chaque ID possède son propre mapping et ses empreintes. Variante sorts explicite à trois champs, sans attaque/PV ; images entières. Aucun import de Feu follet v01 rejeté, aucune fusion autorisée. [Contrat et limites](ETHER_SORTS_INTEGRATION_2026_10_23.md).

# Contrat de la nouvelle production graphique

La décision du 20 octobre 2026 retire les anciens portraits, animations et
planches de la production active. Voir
[la remise à zéro](REMISE_A_ZERO_GRAPHIQUE_2026_10_20.md).

## Conserver la structure

Le plateau peint, la géométrie, les cadres et les interactions de la PR nº 20
intégrée et de la remise à zéro nº 22 restent la référence technique. Les sources
et reçus sont versionnés dans les dépôts GitHub du jeu et de l’atelier. Le moteur fournit noms, attentes, descriptions,
statistiques et états. Ne pas peindre ces valeurs dans l'image.

## Importer un nouveau visuel

1. Préparer dans l'atelier une source originale et un export optimisé.
2. Présenter au propriétaire un aperçu de la version exacte et traiter les réserves signalées.
3. Conserver provenance, droits, version, dimensions, octets et SHA-256.
4. Déclarer la nouvelle clé dans `assets/artwork.json` et `src/visuals.js`.
5. Ajouter le reçu humain dans le dépôt du jeu ; le builder compare la version
   et l'empreinte. Aucun fichier inconnu n'est embarqué silencieusement.
6. Examiner toutes les cartes qui utilisent une association partagée.
7. Vérifier bureau/mobile, reprise, images manquantes et JOUER hors réseau.

L'état initial ne contient aucun visuel de personnage approuvé. Les emplacements
neutres permettent de jouer ; ils ne valent pas validation artistique.

Toute animation future demande un nouveau contrat (dimensions, ordre, durée,
boucles, ancrage, orientation et poids), un repli statique et le respect du
mouvement réduit. Elle suit les événements calculés et ne modifie pas le combat.

## Fonds d’interface — Collection, 21/10/2026

Le fond `collection_archives_v01` suit un circuit explicite séparé des portraits :
`assets/ui-artwork.json`, `UI_BACKGROUNDS`/`UI_ART_NAMES` de `src/visuals.js`,
reçu dans `docs/approvals/` et CSS autonome dans `assets/backgrounds/`.
`scripts/lib/ui-artwork.mjs` vérifie clé, statut, provenance épinglée au commit
art, droits, version du reçu, taille et empreinte du JPEG embarqué. Il refuse
un URL réseau ou une image altérée. Le builder embarque le CSS enregistré.

La source PNG, le prompt et l’export exact sont conservés dans la
[PR atelier nº 21](https://github.com/floiaassistant-design/couronne-et-arcanes-art/pull/21),
commit `c4f5e6871e32db3b646f51ba906c3ea00b7c6eb9`. L’accord sur la Collection
autorise ce fond précis et cette présentation. Il ne valide aucun portrait,
aucune animation ni aucune fusion. Lors de cet import du fond, le Milicien de la PR atelier nº 20 était
en création et en validation séparée ; son import ultérieur autorisé est décrit
ci-dessous. Les futurs portraits suivent toujours
le contrat WebP et leur mapping individuel ; aucun portrait par famille implicite.

## Carte complète Milicien v02 — import manuel autorisé le 21/10/2026

La demande « intégre le mélicien au jeux » autorise l’export exact de la v02
issue de la PR art nº 20 fusionnée. Reçu humain dans le jeu, source épinglée
à `e43c3a877f45bde9a6f99fb1fa1005abdc47bace`. Le statut review encore présent
dans ce snapshot atelier est historique par rapport à cette instruction ;
il ne vaut pas approbation automatique. Aucune autre image ni fusion autorisée.

Contrat adapté aux cadres peints complets : `kind: card` dans `assets/artwork.json`,
`assets/cards/`, mapping individuel `CARD_TEMPLATES` et liste `CARD_ART_NAMES`.
`scripts/lib/artwork.mjs` contrôle le reçu (clé, carte, version, SHA-256),
l’export WebP réel de ratio 2:3, les octets et le mapping. Il refuse les fichiers
inconnus comme les images modifiées. Le builder injecte `INLINE_CARDS`.

`ui/generated-card.js` rend des valeurs fournies par les vues dans cinq zones
normalisées. Ne pas redessiner les bordures ni recadrer cette image comme
un portrait. Noms et descriptions sont échappés ; stats et délai proviennent
du profil ou du combat via les fonctions existantes. Les futures raretés ne
créent ni carte ni possession. [Coordonnées et contrôles](MILICIEN_INTEGRATION_2026_10_21.md).

## Neuf autres Aube v01 — import manuel du 21/10/2026

La demande d’ajouter les autres cartes de l’Aube autorise les neuf exports de
la PR atelier nº 22 au commit `96190c837f79e645777967aaf84decbea0ad33a5`.
Le reçu `approvals/aube-neuf-cartes-v01.json` identifie chaque ID, clé, version
et empreinte. Le manifeste atelier garde son statut review ; aucune fusion art
ni jeu n’est déduite de cette instruction. Même contrat et zones du pilote,
sources exactes sans retouche ; mappings individuels dans le jeu, aucune Sylve.
[Périmètre et contrôles](AUBE_INTEGRATION_2026_10_21.md).

## Onze Sylve v01 — import manuel demandé le 21/10/2026

La demande actuelle « tu peu intégré les carte sylve qui doivent étre préte
quelque part » autorise le lot exact de la PR atelier nº 23, à
`c9b8bd8c2ed707f2d266554228f53d4714b95ba4`, dans une nouvelle PR du jeu.
Reçu : `docs/approvals/sylve-onze-cartes-v01.json`. Le Gardien est approuvé dans
l’atelier ; les dix autres y restent review. Ce reçu d’import postérieur ne
modifie pas le manifeste atelier et n’autorise aucune fusion.

Même contrat `kind: card`, mapping individuel et images WebP 768×1152 exactes.
Les zones Sylve sont celles de la galerie officielle ; textes et valeurs
viennent toujours du jeu. Le descriptif long du Trappeur est conservé, avec
lecture en texte normal dans la fiche. [Contrôles](SYLVE_INTEGRATION_2026_10_21.md).

## Onze Ombre v01 — import manuel demandé le 21/10/2026

La demande de continuer avec la prochaine classe prête autorise les onze cartes
Cour des Ombres de la PR atelier nº 24, au commit
`e1022f20a8ecad8f8843579d0b4af7a1655c69a0`. Reçu exact :
`docs/approvals/ombre-onze-cartes-v01.json`. Le Chevalier était validé ; les dix
nouvelles images y restent review. Ce reçu d’import postérieur ne change pas
le manifeste atelier et n’autorise aucune fusion.
Même contrat `kind: card`, champs vides et associations individuelles. Les
coordonnées de la galerie Ombre sont identiques à celles de la Sylve et partagées
par le lecteur pur ; les images restent distinctes et entières.
[Contrôles et limites](OMBRE_INTEGRATION_2026_10_21.md).

## Dix Forge v01 — import manuel demandé le 21/10/2026

« tu peuxintégré la classe suivante » autorise les dix exports des Légions de
la Forge de la PR atelier nº 25, commit
`ceb0a916959925ad6a41057d11210a3ae84341e5`. Reçu exact dans
`docs/approvals/forge-dix-cartes-v01.json`. Marteau artistiquement validé ;
neuf autres images review dans ce snapshot. Demande d’import postérieure,
sans modification du manifeste atelier ni autorisation de fusion.
Même contrat `kind: card`, images entières 768×1152, mappings individuels.
Coordonnées de la galerie Forge identiques à Sylve/Ombre, sans réemploi de
leurs images. [Périmètre et contrôles](FORGE_INTEGRATION_2026_10_21.md).
