# Couronnes & Arcanes

Couronnes & Arcanes est un jeu solo de cartes tactiques fantasy. Choisissez
parmi quatre classes, composez votre deck et affrontez la campagne de
12 missions, la Tour de 20 étages et trois donjons. Le catalogue de base
comprend 53 unités et 23 sorts illustrés.

[Jouer en ligne](https://couronnes-arcanes-jeu.flo-ia-assistant.chatgpt.site) ·
[Obtenir le jeu hors ligne](#jeu-hors-ligne) ·
[État du projet et publication](docs/ETAT_PROJET.md) · [Journal des changements](CHANGELOG.md)

## Jouer

La citadelle illustrée tient sur un seul écran. Choisissez une enseigne sur le
panorama ou un lieu dans le menu. **Continuer la campagne** lance la prochaine mission. La **Porte du
royaume** ouvre la Campagne, avec le prochain défi et le bilan des missions.
La **Salle du trône** affiche la progression et les victoires du héros.
Le portrait, le niveau, la jauge d’XP et les ressources viennent de votre partie.
L’Académie ouvre **Mon deck**, la Tour ses vingt étages, la Forge les équipements
et le Marchand les paquets. La Campagne, les Donjons, le Sanctuaire et l’Alchimie
ont chacun leur décor. Les raccourcis donnent accès à la reprise d’un combat, au
guide, aux sauvegardes, aux animations et au laboratoire. **Plein écran** est disponible
depuis les lieux et le combat. [Interface d’Astravelle](docs/INTERFACE_ASTRAVELLE.md)


Dans l’arène peinte, votre classe apparaît sur le socle de gauche. Les douze adversaires de campagne et les quatre Gardiens du Sceau de la Tour ont chacun un visuel sur le socle de droite. Les seize autres étages de la Tour partagent cinq visuels, un par faction. Sur mobile, faites défiler le plateau pour voir le socle adverse. Désactivez les animations depuis le combat pour garder une pose fixe. [Héros du joueur](docs/HEROS_COURONNE_2026_11_07.md) · [Héros adverses](docs/HEROS_ADVERSES.md).

Dans les donjons, les neuf adversaires des salles ont chacun leur visuel. Les deux embuscades d’un même donjon partagent un Chasseur de reliques propre au lieu.

Dans la campagne, les missions 6 et 12 proposent un combat Difficile à côté
du combat habituel. Les boss alignent respectivement un Golem runique
Légendaire et une Sentinelle prismatique Divine. La progression et les gains
sont communs aux deux variantes, et le choix est conservé à la reprise.
[Pilote de difficulté](docs/CAMPAGNE_DIFFICILE_PILOTE.md).

Un filet fin autour des cartes dessinées indique leur rareté dans toutes les vues.

- À ses six raretés, le Feu follet tire jusqu’à trois cases par-dessus ses alliés.
  Il vise le premier ennemi à portée sur sa ligne.
  [Portée du Feu follet](docs/ETHER_PORTEE_FEU_FOLLET.md).

- L’Impact de zone peut toucher l’unité ennemie immédiatement derrière la cible
  principale, dans le sens de la frappe. [Contrat de ciblage](docs/IMPACT_ZONE_2026_11_02.md).

- **Jeu web en local** avec `npm run dev` et la page `index.html`.
- **Jeu hors ligne** avec le fichier [JOUER.html](#jeu-hors-ligne).
- **Diagnostic automatisé** dans `tests/JOUER.test.html`, réservé aux tests.

Le délai de base minimum est de 1. Une carte piochée avec ce délai est
immédiatement disponible.

Le plateau, les cartes et le moteur sont communs. Les nouveaux combats utilisent
les tours alternés : poser jusqu’à deux cartes, valider, puis regarder ses unités
agir et l’IA jouer. Les anciens combats actifs incompatibles demandent une relance sans perte du profil.

Les chiffres d’attaque ou de vie passent au vert lorsqu’ils dépassent
les valeurs de base de la carte à son rang. La barrière éclaire le cadre.
Survolez la carte, placez-y le focus ou touchez-la pour lire les valeurs
et durées des effets dans sa fiche.

## Ciblage direct et effets

Sélectionner un sort, cliquer une carte autorisée, lire l’aperçu puis **Lancer le
sort**. Les contours verts désignent les cibles autorisées ; les contours dorés
montrent toutes les cartes concernées. Annuler, Échap ou une autre carte permet
de changer d’avis sans consommation. Les boutons de ligne restent utiles pour
les lignes vides, les pièges et les téléportations. Les sorts automatiques
présentent directement leur confirmation.

Les priorités existantes restent obligatoires : premier ennemi, cible du silence,
allié le plus blessé. Le moteur calcule l’aperçu sur une copie du combat.
**Les sorts sont immédiats après confirmation. Les unités attaquent après
validation du tour.**

Les cartes de mêlée se fendent vers leur cible avec un arc de frappe. Les tirs
et les attaques magiques ont leurs propres projectiles peints. Un éclat marque
l’impact et les dégâts apparaissent au même moment. Les soins, barrières et
états actifs conservent leurs effets. [Animations des attaques](docs/ATTAQUES_DES_CARTES.md).

La cible du Milicien bascule en diagonale. Celle de l’Arbalétrière réagit dans
l’axe du carreau. Le Marteau des Monts marque une courte pause à l’impact.
Ces réactions visuelles ne changent ni les dégâts ni la position des unités.

Le [Hibou du Crépuscule et le Canon des Terres Rouges](docs/ATTAQUES_DES_CARTES.md#tirs-du-hibou-et-du-canon)
tirent respectivement une plume et un boulet.
L’[Oracle et la Voyante](docs/ATTAQUES_DES_CARTES.md#tir-étoilé-et-présages)
lancent respectivement une comète bleue et une constellation dorée. Un sceau apparaît si leur présage marque la cible.
La [Banshee des Voiles](docs/ATTAQUES_DES_CARTES.md#tir-spectral-de-la-banshee)
lance un visage spectral turquoise. Un cercle spectral se dissipe sur chaque unité qui subit son Harcèlement.
Le [premier lot de gestes](docs/PREMIER_LOT_GESTES.md) donne au Milicien, au
Loup et au Marteau une attaque de contact distincte. Le [lot des gardiens](docs/GESTES_DE_GARDE.md) anime le poing du Golem, le bras cristallin de la Sentinelle et le coup de bouclier du Porte-égide. L’impact correspond au coup qui touche. Un écu lumineux désigne le gardien lors d’une interception.
Le Loup des Brumes bondit et fait reculer brièvement sa cible. L’Ours des Roches
la fait basculer d’un revers de patte. Le Griffon du Zénith la fait ployer sous
ses serres. Le Porte-égide repousse brièvement sa cible, le Golem runique
maintient son poing au contact et la Sentinelle prismatique soulève sa cible
d’un geste montant. Chaque carte conserve sa case.

Dans le bandeau du combat, cliquez sur **×1** pour passer à **×2**, puis
**×3** et revenir à **×1**, même pendant une action. Une attaque dure environ
1,60 s, 0,80 s ou 0,53 s. Le navigateur mémorise le choix si le stockage local
est disponible. La vitesse ne modifie ni l’ordre ni les résultats du combat.
Passer, mouvement réduit et désactivation des animations restent disponibles. Le résultat réel est
sauvegardé avant les effets ; une interruption ne rejoue aucune attaque.
[Contrat et vérifications](docs/CIBLAGE_EFFETS_COMBAT_2026_10_23.md).

L’[estoc partagé](docs/GESTES_ESTOC.md) équipe le Lancier des Remparts, le
Chevalier du Zénith et le Foreur de fer.
L’[entaille courte](docs/PREMIER_LOT_GESTES.md#entaille-partagée) reste celle du Milicien.
La [Lame nocturne](docs/ATTAQUES_DES_CARTES.md#voiles-de-lombre) frappe en diagonale avec un éclat magenta. Le [Paladin et le Capitaine](docs/ATTAQUES_DES_CARTES.md#duo-de-laube)
frappent respectivement avec un croissant solaire et un trait bleu argent.

Les trois [sorts de protection](docs/ATTAQUES_DES_CARTES.md#protections-peintes)
affichent une couronne dorée, des remparts bleus ou des ailes ivoire sur les bénéficiaires d’un gain de protection.

Les [sorts de soin](docs/ATTAQUES_DES_CARTES.md#soins-peints) font monter des feuilles, des étoiles dorées ou des rubans de rubis autour des cartes et de la couronne qui récupèrent des PV.

Les [sorts d’immobilisation](docs/ATTAQUES_DES_CARTES.md#entraves-peintes)
utilisent trois illustrations peintes. Le lierre grimpe autour de la carte, les racines se resserrent à sa base et la glace jaillit à ses pieds.
Gel astral signale aussi son contact par un éclat de givre.

Le [Sceau du Mutisme et l’Inquisiteur des Brumes](docs/ATTAQUES_DES_CARTES.md#sceau-du-mutisme-et-inquisiteur)
partagent un glyphe qui se referme sur l’unité réduite au silence. L’Inquisiteur
a aussi sa propre entaille de brume au contact.

La [Dryade](docs/ATTAQUES_DES_CARTES.md#ondes-et-soins-de-la-sylve) projette une spirale de pétales. Les racines dorées de l’Archidruide jaillissent sous l’ennemi et le Trappeur frappe avec une ronce.

Les [attaques de la Forge](docs/ATTAQUES_DES_CARTES.md#frappes-de-la-forge) distinguent le marteau qui brise la roche, la décharge bleue de l’Ingénieure et la fiole cuivrée de l’Alchimiste.

Le [Piège runique et le Trappeur sylvestre](docs/ATTAQUES_DES_CARTES.md#pièges-peints)
marquent la case armée. Le cristal éclate ou les brindilles se referment quand
une unité déclenche le piège.

La [Faille de Transposition et le Marcheur des Portails](docs/ATTAQUES_DES_CARTES.md#portails-peints)
ouvrent respectivement un portail violet et un portail bleu et or. La couleur reste la même aux deux extrémités. Le Marcheur déclenche
une faille qui se referme sur l’unité touchée et signale l’origine d’un Écho actif.

Le [Cri des anciens et le Ralliement royal](docs/ATTAQUES_DES_CARTES.md#renforts-peints)
font apparaître un cor aux échos dorés ou un étendard bleu sur les alliés qui gagnent de l’attaque.

Les [protecteurs de la couronne](docs/ATTAQUES_DES_CARTES.md#protecteurs-de-la-couronne)
font apparaître un halo sur leur couronne si leur arrivée augmente sa protection.

Les [entailles de l’Ombre](docs/ATTAQUES_DES_CARTES.md#entailles-de-lombre)
distinguent les éclats d’os, la lame rouge du Chevalier et la traînée du Spectre.

Le [Porte-étendard et le Mécaniste](docs/ATTAQUES_DES_CARTES.md#hampe-et-piston)
signalent aussi les gains d’attaque par une pulsation sur chaque bénéficiaire.

Les [trois sorts directs](docs/TIRS_DE_SORTS_PEINTS.md) se reconnaissent à leurs effets.
La Lame de feu disperse des braises à l’impact. Un anneau doré entoure la base
de la couronne du Rayon. La Flèche de rupture laisse un sillage turquoise
qui se termine par une onde sur la cible.

L’[Orage runique et les Éclairs d’Obsidienne](docs/ATTAQUES_DES_CARTES.md#orage-runique-et-éclairs-dobsidienne)
relient les cartes touchées dans la ligne ciblée. Des sceaux bleus apparaissent au pied des cibles de l’Orage. Des éclats violets jaillissent à l’impact des Éclairs d’Obsidienne.
L’[Arc des éclairs](docs/ATTAQUES_DES_CARTES.md#arc-des-éclairs) frappe le
premier ennemi puis rebondit sur le suivant s’il est présent. Une étincelle turquoise matérialise le trajet.

Les [attaques du Vampire, de l’Esprit de Tempête et du Séraphin](docs/ATTAQUES_DES_CARTES.md#obsidienne-et-azur) montrent le Vol de vie, la Foudre transversale et le survol d’un allié lorsqu’ils se produisent.

La **Lame de feu** sert de pilote pour les effets peints. Le croissant, sa
traînée, l’impact et les braises se succèdent dans les deux camps. Le
[parcours du laboratoire](docs/LAME_DE_FEU_PILOTE.md) permet de l’essayer.

## Concorde

Deux unités alliées du même Ordre sur la même ligne gagnent chacune +1 ATQ.
La carte elle-même compte parmi les deux ; davantage d’unités ne cumule pas ce
bonus. Il disparaît lorsque la formation cesse ; les sorts en sont exclus.

Le jeu éclaire discrètement l’emblème **en haut à droite** des cartes concernées.
[Contrat et validation](docs/CONCORDE_2026_10_24.md).

### Repères de camp

Les repères sont un petit rond bleu pour vos unités et un losange rouge
pour les adversaires, à côté de chaque carte. Les fiches main/plateau/Collection
affichent une ligne : **☀ Bonus de faction : +1 attaque**, avec le symbole de
l’Ordre en tête. Le bonus inactif est grisé et marqué « inactif » ; la lumière
de Concorde sur l’image est conservée.
[Contrat et reprise](docs/REPERES_CAMP_FICHES_2026_10_24.md).

### Collection — six cartes et aperçu rapide

Pour chaque unité, la Collection conserve **six emplacements de rareté côte à côte**. Sur la carte, le descriptif reste court ; au **survol**, une fiche synthétique indique les statistiques et pouvoirs de la version affichée. Le focus clavier et le toucher donnent accès au même aperçu directement depuis la carte, **sans bouton de fiche ajouté**. Les versions Aube, Sylve, Ombre, Forge et Éther définies montrent leurs chiffres et leurs stocks réels : les versions livrées sont accessibles par fusion ; leurs fiches précisent aussi les paquets ou épreuves disponibles. Les Divines/Éveillées définies indiquent « Ascension requise » avant le défi commun correspondant. Les rangs inférieurs inexistants et les évolutions encore « À concevoir » restent sans statistiques inventées. La même fiche sert à la main, au plateau des deux camps, aux decks, Atelier/Alchimie, paquets, récompenses et laboratoire. Sur mobile, le premier toucher consulte ; le second sur la même carte de main sélectionne, avant de choisir une case de pose. [Contrat de présentation](docs/AUBE_PRESENTATION.md).

## Progression et sauvegarde

### Composer son deck

**Mon deck** dans la navigation permet de choisir librement ses cartes possédées :
recherche, filtres par Ordre/type et boutons +/−, quantités disponibles et compteur
de 12 à 24 cartes. Le deck s'enregistre automatiquement. Les compositions proposées
restent une aide facultative, repliée en bas de l'écran. Les modifications sont
bloquées pendant un combat. Après une victoire ou une défaite en campagne ou dans la Tour, le bouton « Modifier mon deck » ouvre directement cet écran. [Fonctionnement](docs/DECK_MANUEL_2026_10_27.md).

### Paquets, épreuves et fusions

| Ordre | Unités de base | Versions définies | Recettes d’évolution |
| --- | ---: | ---: | ---: |
| Aube | 10 | 51 | 41 |
| Sylve | 11 | 59 | 48 |
| Ombre | 11 | 54 | 43 |
| Forge | 10 | 49 | 39 |
| Éther | 11 | 50 | 39 |

Le jeu propose **210 recettes et dix ascensions**. Les deux ascensions de
chaque faction ouvrent l’accès aux fusions Divines et Éveillées. En Éther,
l’Éveil des Hautes Sphères devient accessible après la mission 12 et
l’ascension Divine de la faction. Le bouton **Développeur** ouvre un
laboratoire utilisant le même moteur, sans modifier la partie.
[Progression et cartes adverses](docs/REPRISE_MIGRATION_CARTES.md#cartes-jouées-par-lia).

L’écran **Épreuves** donne accès à trois évolutions Rares et au Milicien
Épique, déblocable après le premier boss. Une victoire avec le même exemplaire
vivant et l’objectif accompli transforme cette carte à sa place dans le deck.
En cas de défaite, l’exemplaire est conservé.

Le **Mystique** coûte **95 or** pour trois cartes de base. Chaque tirage offre
65 % de chances pour une Commune, 28 % pour une Rare et 7 % pour une Épique.
Les **paquets de faction** coûtent **125 or** pour trois cartes après le premier
boss. Chaque tirage offre 60 % de chances pour une carte de base de la faction,
35 % pour une évolution Rare et 5 % pour une évolution Épique.

### Récupérer une partie

La sauvegarde est locale à l’appareil et à l’adresse utilisée. Le raccourci
**Sauvegardes** ouvre la section du Guide où vous pouvez exporter ou importer
un profil en JSON, commencer une nouvelle partie ou reprendre la partie
précédente si elle existe. Les profils historiques lisibles restent compatibles.

Si le profil local est illisible, l’écran de récupération permet d’exporter
les données brutes si elles restent accessibles, puis d’importer une
sauvegarde JSON valide. Si le navigateur empêche l’accès au stockage,
rétablissez cet accès puis rechargez le jeu.

Les modifications du deck, de l’équipement ou des ressources sont confirmées
après l’enregistrement de la sauvegarde. En cas d’échec, les ressources, les
exemplaires et le profil actif sont conservés.

Si l’enregistrement d’une victoire ou défaite échoue en campagne, dans la Tour
ou dans un donjon, les actions qui modifieraient l’aventure retentent d’abord
la clôture du combat. La navigation et l’export restent disponibles pendant
cette récupération. [Protection des résultats](docs/AUDIT_CAMPAGNE_IA_2026_10_31.md).

## Développer et vérifier

```sh
npm test
npm run test:parity
npm run build
npm run build:test
```

Installez les dépendances Python et Chromium pour les parcours navigateur.

```sh
python3 -m pip install -r scripts/requirements-ci.txt
python3 -m playwright install chromium
python3 tests/browser_concorde.py
python3 tests/browser_spell_targeting.py
python3 tests/browser_combat_fx.py
python3 tests/browser_evolution_trials.py
```

Pour reproduire séparément les contrôles des effets et des épreuves paysage,
lancer `python3 scripts/run_browser_group.py combat` et
`python3 scripts/run_browser_group.py progression` après les deux builds.
Ajouter `--list` pour voir les commandes sans lancer Chromium.

La CI couvre également images, interfaces bureau/mobile simulé, anciennes
sauvegardes, laboratoire, reprise et hors réseau. Pour une PR ne modifiant
que des fichiers Markdown à la racine ou dans `docs/`, seuls le contrôle
de portée et ses tests légers tournent ; les deux jobs restent présents.
Tout autre changement en PR, et tout push sur `main`, gardent la suite complète
et le paquet de diffusion nécessaire à Sites.
[Contrat de CI](AGENTS.md#tests-et-ci) · [Couverture et limites](docs/CARTE_TESTS.md).
Un résultat ancien ne valide pas automatiquement un nouveau commit. Le builder découvre les modules importés et
les feuilles reliées par index.html ; ne jamais éditer JOUER.html à la main.
Aucune bibliothèque de jeu externe n’est nécessaire.

Lire [l’état courant](docs/ETAT_PROJET.md), [AGENTS](AGENTS.md),
[l’architecture](docs/ARCHITECTURE_MODULAIRE_V2_6.md),
[la Bible](docs/BIBLE_DU_JEU.md) et [les styles](styles/README.md).
Les notes de versions antérieures dans docs sont historiques ; leurs statuts
ne remplacent pas le main et les PR réels. Une évolution, une branche, une PR ;
chaque fusion exige un accord explicite et spécifique du propriétaire.

## Graphismes et publication

Les illustrations sont suivies dans
[l’atelier graphique](https://github.com/floiaassistant-design/couronne-et-arcanes-art).
Les reçus d’import du jeu documentent les versions, les associations et la
provenance des images. [Contrat d’import](docs/INTEGRATION_GRAPHISMES.md).

GitHub est la source officielle du jeu. Après fusion sur `main`, la publication
automatique vérifie le paquet et déploie sur Sites si les fichiers du jeu ont
changé. Le résultat de la publication est consigné dans le bilan de la PR.
[Procédure de publication](docs/PUBLICATION_WEB_2026_10_23.md).

## Jeu hors ligne

Ouvrir le fichier `JOUER.html` fourni avec la version souhaitée dans un navigateur.
Il contient les illustrations et fonctionne sans connexion.

Pour retrouver le fichier sur GitHub, ouvrir [Assemblage web](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/workflows/web-package.yml),
choisir le push de main correspondant au commit validé, télécharger le paquet
`couronnes-web` (7 jours), décompresser le ZIP puis le fichier tar.gz et ouvrir
`dist/JOUER.html`. La publication du site se vérifie séparément.
Avec les sources du même commit et Node.js 22, `npm run build` recrée le fichier à la racine.
