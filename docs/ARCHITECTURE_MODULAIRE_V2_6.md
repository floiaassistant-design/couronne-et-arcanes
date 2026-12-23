# Architecture modulaire — lecture courante

## Export généré

Le compilateur autonome alimente les tests et le paquet web. Les étapes npm pretest et prebuild:test créent le jeu de production avant les suites qui le lisent. Le diagnostic reste distinct. Pour le web, scripts/verify_offline.mjs vérifie deux compilations indépendantes et refuse un export suivi dans Git. scripts/package_web_artifact.mjs compare la copie distribuée à la production avant de créer le reçu.

## Vitesse de lecture

`src/ui/combat-pace.js` pilote les phases de chaque attaque, la fin de l’étape
et le changement de vitesse en cours de lecture. `combat-fx.js` lui confie
les animations des cartes et du calque temporaire, y compris les chiffres CSS.
Le saut et la sortie annulent les minuteries. `storage.js` isole la préférence
locale du profil, de la bataille et des exports de sauvegarde.

## Mouvements de frappe

Les trois gardiens utilisent des trajectoires ancrées sur la carte qui frappe.
Le lecteur adapte la portée à la distance entre les cartes pour atteindre
le bord de la cible. La réaction et les éclats de matière commencent au
contact. Une interception conserve le geste de l’attaquant.

Dans `attack-motion.js`, `motionFor` distingue le Loup et le Dragon malgré
leur image commune. Les poses du Loup, de l’Ours et du Griffon pilotent
l’attaquant, la cible et les griffes sur la même chronologie. La poussière
utilise le calque existant. Le vol reste un événement de déplacement séparé.

`src/ui/combat-effects.js` sélectionne le geste et la cible de l’événement.
`src/ui/attack-motion.js` anime les deux cartes et l’arme avec les fonctions
du lecteur commun. Le lecteur conserve la gestion du temps, des effets peints
et de leur nettoyage. Les positions logiques restent dans le moteur.

## Protections

`combat-fx.js` choisit le calque selon le sort et le gain observé. Les trois variantes de `effect-library.css` partagent le minutage des protections d’unité, qui conservent leur coque.

## Entraves

Le lecteur de combat dans `combat-effects.js` positionne et anime une illustration WebP par sort au pied de la cible. Le registre `combat-artwork.mjs` fournit les mêmes images au site et à l’export autonome. La décision d’afficher une immobilisation reste dans `combat-fx.js`. Aucun état supplémentaire ne persiste.

## Animations de foudre

`paintedStorm` fournit à `spell-accents.js` les extrémités, le délai et la
durée de chaque segment. Les sceaux, fragments et étincelles utilisent le
lecteur et la feuille de style des attaques. Aucun traitement ne touche
l’arc de l’Esprit de Tempête ni les dégâts du moteur.

## Animations des sorts directs

`src/ui/spell-accents.js` calcule les trajectoires des braises, du cercle et de
l’onde. Il reçoit de `combat-effects.js` les positions, le délai d’impact et
les fonctions de création et d’animation du lecteur. Les styles restent dans
`card-attacks.css`. Le module ne consulte ni le moteur ni le stockage.
Voir les [sorts directs](TIRS_DE_SORTS_PEINTS.md).

## Interface d’Astravelle

La citadelle et sa barre sont rendues par le module ui/astravelle.js. Les
destinations utilisent la navigation et les actions déjà propriétaires des
écrans dans app.js. `ui/pages.js` affiche le prochain défi en Campagne avec
la même sélection du catalogue que le raccourci de l’accueil. Le Guide rend les
commandes de sauvegarde déléguées à `app.js`. Les couches de présentation et le
registre WebP épinglé sont décrits dans le [contrat d’interface](INTERFACE_ASTRAVELLE.md).
La feuille de styles associe les panoramas aux écrans d’après le nom de la
vue publié par `app.js`. L’export incorpore les mêmes octets après vérification
des empreintes et du reçu du lot de chaque image.

Le plan net et les zones cliquables de la Citadelle partagent les mêmes
dimensions et coordonnées. En paysage, le plan entre dans la fenêtre en
conservant les proportions du WebP. En portrait, CSS sélectionne le plan
vertical et ses coordonnées sur les mêmes boutons. Une couche assombrie
raccorde les bords quand le format l’exige. `bindAstravelleLayout` maintient
l’accès par le menu quand un repère sort du cadre.


## Repères des effets sur le plateau

`ui/unit-status.js` expose les états actifs du moteur dans le même modèle
pour les repères, le nom accessible de l’unité et la fiche détaillée.
Le plateau teinte les chiffres quand leurs valeurs effectives dépassent les
statistiques de base du rang affiché. La présence d’une barrière éclaire le
cadre. Les autres états conservent jusqu’à deux runes et un compteur si
nécessaire. La fiche consultable donne les valeurs et durées complètes.

## Animations peintes du combat

Lors de la pose, `battle.js` passe l’événement temporaire d’invocation à
`resolveUnitArrival`. Si `grantCrownShield` accorde de la protection,
la valeur obtenue complète la copie publique de la couronne dans cet
événement avant les effets suivants. Le lecteur réutilise la variation
de protection de la couronne pour déclencher la coque. Aucune donnée
supplémentaire ne rejoint la sauvegarde.

Pour le Vol de vie, le moteur joint le gain réel à la frappe sous forme de
métadonnée temporaire `lifestealGain`. Pour la Foudre transversale, le champ
local `splashSource` peut contenir l’identifiant et la case de départ
`arcFrom`. Le lecteur normalise aussi les identifiants simples. Le soin
en vol réutilise `supportSource`. Ces données restent hors des sauvegardes.

Le Fracas d’os utilise la même métadonnée temporaire `splashSource` que
les autres dégâts secondaires. Le lecteur place la gerbe sur la victime
indiquée par le moteur. Pour le Spectre, `combat-steps.js` constate le
franchissement sur la position précédente et le déplacement réalisé.
La traînée ne modifie ni les cases franchies ni la sauvegarde.

Les dégâts secondaires de l’Impact de zone gardent l’identité publique de
l’attaquant dans les événements de présentation. Le lecteur conserve cette
origine que les dégâts se jouent avec la frappe principale ou après une
réaction distincte. Il positionne les ondes sur les victimes ayant perdu
des PV ou de la protection. Les sauvegardes omettent ces données de lecture.

Les sorts de temps transmettent au lecteur le camp touché et, pour la main
du joueur, la position de la carte après consommation du sort. Cette donnée
temporaire accompagne l'événement de résolution et reste hors des sauvegardes.
La main adverse fournit uniquement un nombre de cartes à la vue. Le lecteur
ancre le sablier sur la carte visible ou le compteur adverse.

La Préparation du pisteur transmet au lecteur la position et le nombre des
cartes réellement ajoutées après la résolution du sort. Ces données
temporaires font partie de la lecture du combat. `combat-fx.js` cadre la main
et lance l’effet de `combat-effects.js` sur les nouvelles cartes.

`combat-steps.js` fournit la liste ordonnée des impacts publics de l’Arc des
éclairs. Le lecteur réutilise les calques des Orages et rapproche chaque
affichage de dégâts du moment où la foudre atteint sa cible.

`ui/combat-effects.js` dessine les quatre couches de la Lame de feu.
`ui/combat-fx.js` choisit cet effet pour l’événement du sort et partage son délai
d’impact avec les chiffres. Le séquenceur garde la vitesse et le nettoyage
communs. Le web charge la feuille `styles/battle/firebolt.css` et le builder
valide et embarque ses WebP. [Contrat du pilote](LAME_DE_FEU_PILOTE.md).

Le Rayon des Couronnes place sa couronne lumineuse au-dessus de l’ancre de la
cible et ajuste sa taille à l’espace entre le bandeau et cette cible. Le lecteur
cadre la cible. La Flèche de rupture réutilise le lanceur des tirs d’unités et le
positionnement du départ au bord visible du plateau.

Le lecteur actualise le bandeau, puis ajuste l’arène peinte avant de mesurer
les ancres. Un texte qui prend deux lignes en paysage peut déplacer les cartes.
Le montage, le redimensionnement et le lecteur réutilisent `fitPaintedArena`.

Pour les étapes d’attaque, les mêmes primitives positionnent l’arc de mêlée,
les projectiles et l’impact sur les ancres de l’événement. Les protections et
dégâts restent lus dans les changements publics. `scripts/lib/combat-artwork.mjs`
vérifie les WebP de chaque lot par empreinte avant leur inclusion. Les effets peints sont
absents du moteur et des sauvegardes. [Contrat des attaques](ATTAQUES_DES_CARTES.md).

Les [gestes de contact](PREMIER_LOT_GESTES.md) associent les identifiants des
cartes à un geste partagé dans le lecteur. Les accents suivent les indicateurs
`charged` et `knockback` déjà émis. Le recul conserve la projection de la case
d’origine vers la destination calculée.
Le [lot de Garde](GESTES_DE_GARDE.md) utilise `guardedBy`, issu du même choix de
Garde ou du même test d’interposition, pour placer l’écu sur le gardien
effectivement ciblé. Le geste offensif choisit le calque d’impact et le lecteur
l’affiche sur la cible calculée, y compris si un gardien intercepte.
Quand un de ces gardiens attaque au contact, le lecteur part de sa carte et
anime son geste orienté vers la cible. Une seule échéance synchronise la fin
du geste, l’impact reçu et le nombre de dégâts.
Le Gardien des Racines et le Veilleur du tombeau réutilisent cet écu et le
même geste avec leur propre matière d’impact. L’indicateur de Riposte
raccourcit l’armement du Gardien.
Le [lot d’estoc](GESTES_ESTOC.md) réutilise ce trajet depuis la carte source et
l’impact peint commun. Le calque est partagé. La feuille de style adapte sa
teinte et le lecteur accentue l’élan sur l’indicateur de Charge du moteur.
Le [tir physique](ATTAQUES_DES_CARTES.md#tirs-du-hibou-et-du-canon) conserve
la trajectoire et l’impact communs. Le lecteur choisit le calque de projectile
par carte et place la poudre du Canon sur la source visible.
Pour les [tirs étoilés](ATTAQUES_DES_CARTES.md#tir-étoilé-et-présages),
`STAR_SHOTS` associe chaque source à son projectile et à son impact.
`launchShot` dirige la tête du tir vers la cible résolue. La marque s’affiche à l’étape `state`
émise par le moteur avec `stillOmen` ou `retaliatoryOmen`.
Le [tir spectral](ATTAQUES_DES_CARTES.md#tir-spectral-de-la-banshee) utilise la
trajectoire du tir à distance avec la tête du projectile comme point de contact. Pour les malus d’attaque périodiques,
`unit-effects.js` émet une étape `state` avec les colonnes sur lesquelles
l’application a réussi. Le lecteur y place la brume sans consulter les rangs,
les délais ou les paramètres du pouvoir.

Les [protections peintes](ATTAQUES_DES_CARTES.md#protections-peintes) sont
sélectionnées par l’identifiant du sort et un gain positif dans `step.changes`.
Le lecteur cible la carte ou le souverain concerné. Le calque commun et le
chiffre partagent le délai d’impact. Le moteur, les plafonds et le ciblage
des sorts suivent leurs contrats existants.

Les [soins peints](ATTAQUES_DES_CARTES.md#soins-peints) réutilisent l’ancrage
des protections sur les unités et le souverain. Le lecteur choisit une illustration par sort dans `combat-fx.js` et l’applique
aux gains de PV publics. Les trois images partagent le minutage de
`combat-healing` dans `effect-library.css`. Le halo des unités reste indépendant.

Les [entraves peintes](ATTAQUES_DES_CARTES.md#entraves-peintes) sont
sélectionnées par sort. `combat-steps.js` expose la hausse d’immobilisation
observée entre les deux instantanés. Le lecteur ancre le calque sur l’unité
concernée et distingue cette application de l’éclat de contact du Gel astral.

Le [glyphe de mutisme](ATTAQUES_DES_CARTES.md#sceau-du-mutisme-et-inquisiteur)
se place sur chaque unité dont le Silence est appliqué. Le lecteur regroupe
l’événement du Sceau avec la résolution du sort et lit séparément les
événements de l’Inquisiteur. Son croissant et la diagonale de la Lame nocturne passent par `contactStrike` avec leurs propres délais et impacts.

Les [pièges peints](ATTAQUES_DES_CARTES.md#pièges-peints) utilisent le type
`trapKind` des événements temporaires de pose et de déclenchement.
`combat-steps.js` associe le déclenchement aux dégâts immédiatement précédents
sur la même case. `battle-view.js` dessine le repère à partir de `battle.traps`,
y compris à la reprise. Le repère et la pose partagent le cristal v02. Le déclenchement
utilise les fragments v02. La boucle du Trappeur reste en v01. Le format de sauvegarde est inchangé.

Les [portails peints](ATTAQUES_DES_CARTES.md#portails-peints) réutilisent
les coordonnées de l’événement de téléportation. La métadonnée temporaire non énumérable `teleportSource` identifie le sort ou la créature à l’origine du déplacement. Le lecteur transmet cette origine via `sourceId`. Les deux ouvertures partagent un WebP et se dimensionnent sur la case cible.
Le lecteur masque la carte pendant le changement de case. Les événements de création et de frappe de
l’Écho transportent l’origine temporaire `portalEchoOrigin`, utilisée par le
lecteur et sans effet sur la sauvegarde. Lors de la frappe, `closePortal` referme
l’anneau sur la cible en `COMBAT_IMPACT_MS`, puis `attackImpact` affiche
l’éclat au même moment que les dégâts.

Les [renforts peints](ATTAQUES_DES_CARTES.md#renforts-peints) lisent les
variations d’attaque et de Ralliement dans les instantanés publics.
L’événement de sort indique le tour courant pour distinguer l’arrivée
du bonus d’une prolongation. Le lecteur réutilise le rendu ancré des
protections et des soins. Chaque sort a son WebP et conserve le minutage
de l’onde des unités. Une prolongation seule reste textuelle.

Le soutien périodique rapporte aussi `supportSource` quand l’attaque augmente.
Cette métadonnée temporaire et non énumérable identifie l’unité qui accorde le
renfort. Le lecteur l’associe à la variation observée pour jouer la pulsation
sur l’allié concerné. Dans `combat-fx.js`, `UNIT_RALLY_ART` associe le
Porte-étendard à la variante dorée et le Mécaniste des Hauts-Fours à la
même pulsation de Forge que l’Ingénieure d’acier.

Dans `combat-effects.js`, le Marteau et l’Ingénieure réutilisent `contactStrike`. La trajectoire parabolique de `tossFlask` relie les centres des cartes. Les effets conditionnels restent pilotés par les événements distincts du combat.

Dans `combat-effects.js`, `sylvanGesture` anime les pétales entre les deux cartes et ancre les racines au pied de la cible. La ronce réutilise `contactStrike`. Les trois impacts suivent le délai commun des dégâts, indépendamment des étapes de soutien et de piège.

Le soin périodique rapporte lui aussi `supportSource`. La régénération conserve
le marqueur `regeneration`, déjà émis au retour effectif de PV. Pour la
purification de l’Archidruide, `combat-steps.js` vérifie la disparition du
poison ou de l’entrave de déplacement entre les deux instantanés du soin.
La Sœur de l’Aurore et le Prieur solaire sélectionnent leurs teintes du halo
à partir de cette même origine. La coque du Prieur apparaît après le halo
si le même instantané signale une augmentation de barrière.

L’application du poison ou d’une entrave de déplacement ajoute temporairement
`appliedStatus` à l’événement de frappe. Le lecteur s’en sert pour afficher
la pousse de l’Éclaireuse, la pointe du Traqueur et les volutes de l’Alchimiste
et du Faucheur sur le point d’impact. L’événement d’état émis par la Contagion
transmet son déclencheur temporaire au lecteur et conserve les coordonnées
de l’unité effectivement contaminée.

Le franchissement d’un allié marqué par le moteur permet au lecteur de
montrer le battement d’ailes du Griffon entre les deux cases réelles.
L’origine de la protection du Cerf accompagne l’événement d’état émis quand
la barrière augmente. Le lecteur réutilise la coque de protection au point
d’application et conserve la temporisation et le mode de mouvement réduit.

La Fureur consommée lors d’une attaque positive est signalée au lecteur
avec l’événement de frappe. Le lecteur accentue le coup de patte de l’Ours.
L’Ombre réutilise le bond de Charge quand le moteur signale une frappe chargée.

Les [sorts d’orage](ATTAQUES_DES_CARTES.md#orage-runique-et-éclairs-dobsidienne)
reprennent les coordonnées des événements de dégâts publics, dans leur ordre
d’émission, au sein de l’étape de sort. `combat-effects.js` oriente le calque
de la foudre et ancre chaque impact peint au pied de sa cible. Le journal et les nombres
continuent de lire les variations réelles des PV et des barrières.

## Pilote de campagne Difficile

`campaign-difficulty.js` dérive les deux variantes depuis le catalogue. `engine/unit-rules.js` partage l’autorisation du rang adverse entre classement des actions et invocation. Le moteur conserve le choix dans le combat et `ui/storage.js` le valide à la reprise. Les vues consomment le même contrat. [Pilote](CAMPAGNE_DIFFICILE_PILOTE.md).

## Héros de la Couronne

`ui/battle-view.js` transmet la classe du joueur, le mode et l’identifiant de la rencontre à `ui/painted-arena.js`. Le rendu choisit le visuel de campagne, de Tour ou de donjon, puis place les héros décoratifs dans le repère du décor. Les étages ordinaires de la Tour partagent une clé par faction, les boss ont leur propre clé. Dans les donjons, chaque salle a sa clé et les embuscades partagent une clé par donjon. Le builder vérifie les associations avec les définitions de rencontres, les reçus et les images. Le web et l’export autonome utilisent les mêmes feuilles pour la respiration et la pose fixe. [Contrat du joueur](HEROS_COURONNE_2026_11_07.md) · [Contrat des adversaires](HEROS_ADVERSES.md).

## Portée du Feu follet

Le registre Éther déclare la portée et le tir par-dessus les alliés au rang natif, puis les transmet aux autres rangs. `unit-targets.js` applique la même règle de ligne au combat, à la qualification de la Garde et aux estimations de l’IA. La fiche lit la même définition. [Contrat](ETHER_PORTEE_FEU_FOLLET.md).

## Éther — dernières Éveillées

`unit-triggers.js` partage le recul par cases et les effets d’entrée. L’Éclat et la Conquête partagent le bonus de la prochaine frappe dans `unit-strike-modifiers.js`. `unit-omens.js` utilise la barrière par source du moteur. Le Sillage enregistre le bonus d’un pas réellement utilisé dans la résolution synchrone du mouvement et de l’attaque. `unit-flight-support.js` applique le soin après survol et valide le Sillage sauvegardé. `unit-portal-echo.js` cherche la cible de secours la plus proche. [Contrat](ETHER_DERNIERES_EVEILLEES.md).

## Éther — premières Éveillées

Le registre hérite des paramètres Divins et remplace uniquement la valeur ou la portée validée. `evolution-trials.js` déclare le défi commun, dont les conditions, reçus et fusions passent par les mêmes modules que les autres factions. Les pouvoirs conservent les traitements existants du moteur et leurs états sauvegardés. La présentation lit les paramètres effectifs et reprend le nom du présage dans les fiches. [Contrat](ETHER_PREMIERES_EVEILLEES.md).

## Éther — présage rétributif, Percée et Écho

`unit-omens.js` partage la pose des présages et résout le Présage rétributif après l’attaque de l’unité marquée. `unit-portal-echo.js` valide l’origine du Portail et fournit la cible de secours à la phase d’attaque. `unit-triggers.js` traite la Percée après l’élimination réelle. Le moteur conserve le retrait, l’entrée de case et les protections en commun. Les vues lisent l’état et le registre, les deux distributions incluent le même moteur. [Contrat](ETHER_DERNIERES_DIVINES.md).

## Éther — effets suivant l’Impact

`unit-triggers.js` reçoit les dégâts effectifs de l’Impact et la position de la cible secondaire. Les dégâts de l’arc utilisent `hit`. `unit-healing.js` partage le traitement du malus, le plafond des soins de créature et la validation de l’état repris. Les appelants conservent leur sélection de cible et leur cadence. La fiche affiche l’état du moteur et le builder inclut le module dans les deux distributions. [Contrat](ETHER_DIVINS_IMPACT.md).

## Éther — soutiens de Vol

`unit-flight-support.js` gère le soin immédiat de survol, le Sillage temporaire et son contrat de sauvegarde. `battle.js` fournit l’allié réellement franchi après la pose dans la case d’arrivée. Le pas supplémentaire emprunte le même déplacement normal et le hook d’entrée de case. `battle-control.js` déclenche l’expiration de fin de tour. La fiche lit l’état partagé. Le builder inclut ce module dans le web et l’autonome. [Contrat](ETHER_DIVINS_VOL.md).

## Éther — cinq versions et ascension Divine intégrées le 5 novembre

`cards/ether.js` paramètre cinq patches, sans modifier les natifs. `unit-triggers.js` possède les suites de recul, Impact et interception ; `battle.js` ne fait que transmettre les résultats et hooks communs. `unit-strike-modifiers.js` porte bonus normal consommable, malus Prisme et expiration ; `unit-effects.js` réutilise les intentions/Ripostes et valide les nouveaux quotas. Le plus fort malus est retenu sans addition à Harcèlement, dont la durée propre reste conservée. `unit-omens.js` est réutilisé sans deuxième présage ni résolution recopiée.

L’ascension Éther reprend accès/objectifs/reçu/fusion existants ; une seule rencontre ouvre les quatre Divines effectivement présentes. Fiches lisant le registre, mêmes 80 modules et 76 illustrations dans les distributions, aucune dépendance ni cycle ajoutés. `battle.js` conserve son rôle d’orchestration ; le lot ajoute quatre lignes nettes, sans calcul métier dans les vues. [Contrat et limites](ETHER_PREMIERS_DIVINS.md).

## Éther — Repli et présage intégrés par PR 86 le 4 novembre

`unit-omens.js` possède la pose, le remplacement, l’annulation sur entrée réelle, la résolution de fin de tour complet et la validation des présages. Aucun import des défenses : `battle.js` injecte `hit` et ses hooks communs, sans cycle. Le recul personnel reste dans `unit-triggers.js`, après réactions, avec géométrie et pièges partagés. Les quotas et marques facultatifs sont validés par `unit-effects.js`. Fiches et Silence lisent le registre. Le graphe découvre le nouveau module dans les deux distributions : 80 modules, 76 illustrations inchangées. `battle.js` reste une orchestration (445 lignes) ; aucune règle de dégâts ou d’animation ajoutée à son corps. [Contrat et interactions](ETHER_REPLI_PRESAGE.md).

## Golem — trois hauts rangs intégrés par PR 85 le 4 novembre

`guard-candidates.js` porte une qualification pure du gardien interposé devant une couronne atteignable, avec portée et priorité communes, sans rediriger une attaque. `battle.js` transmet ce fait et l’interception existante après les réactions ; `unit-triggers.js` attribue le bouclier et son quota avec les protections communes. `unit-effects.js` valide `lastGuardWardRound`, les vues lisent ce marqueur et le registre. Aucun module ajouté ni calcul de dégâts dupliqué ; les 79 modules et 76 illustrations restent communs aux distributions. Le cas interposé est validé par le propriétaire le 4 novembre ; la clarification documentaire conserve le code déjà testé. [Contrat](FORGE_GOLEM_COEUR_RUNIQUE.md).

## Éther — douze évolutions de statistiques intégrées par PR 84 le 4 novembre

`cards/ether.js` contient les patches et leur provenance ; `cards/evolutions.js` partage la famille avec le registre et les recettes. `ETHER_UNIT_IDS` expose les onze natifs, les huit personnages évolutifs utilisent la présentation structurée commune. Le paquet réutilise `evolutionPack` et ses transactions ; aucune règle de moteur modifiée. Le graphe embarque le module supplémentaire dans le web et l’autonome, soit 79 modules et les 76 illustrations existantes. Aucun cycle, nouveau pilote, CSS ou dépendance. [Contrat](ETHER_SOCLE_EVOLUTIONS.md).

## Forge — dix hauts rangs tactiques, intégrés par PR 83 le 4 novembre

`unit-strike-modifiers.js` centralise états consommables, Armure effective, Calibrage, marques, expiration et validation. `battle-defense.js` passe le contexte direct et conserve les protections communes ; `unit-support.js` pose les états après gain effectif d’ATQ ; `unit-triggers.js` orchestre marquage et détonation avec la provenance de `unit-poison.js`. Le rendu lit les états sans recopier leurs calculs. Un module ajouté, 78 modules et 76 illustrations dans les deux distributions ; les fichiers conservent leurs responsabilités, sans second moteur. [Contrat](FORGE_HAUTS_RANGS_TACTIQUES.md).

## Forge — hauts rangs et blindages, intégrés par PR 82 le 3 novembre

Le registre paramètre quatre cartes et leurs remplacements de pouvoirs. `unit-triggers.js` prolonge préparation/recul/récompenses et reçoit de `battle-defense.js` les attaques directes survécues par le Colosse. L’origine de frappe distingue les sorts et effets secondaires, sans recopier les dégâts. Les nouvelles barrières utilisent `grantAbilityBarrier`, plafonds propres et objets remplacés ; `unit-effects.js` valide les deux champs facultatifs du Colosse. `battle.js` ne fait que fournir le hook `hit` commun pour le Fracas alternatif. Aucun module nouveau ni cycle ; l’export conserve les 77 modules et 76 illustrations.

`evolution-trials.js` décrit deux ascensions Forge. Les accès, objectifs, reçus et affichages sont communs ; les recettes réellement présentes déterminent le nombre proposé. Les fixtures réutilisent le robot et un deck de versions effectivement disponibles, sans référence future inventée. [Contrat](FORGE_HAUTS_RANGS_BLINDAGES.md).

## Marteau Légendaire — intégré par PR 81 le 3 novembre 2026

`unit-triggers.js` porte le recul après frappe normale et réactions de contact. Il lit les positions réelles, le registre et la géométrie de `board.js`, déplace une seule cible puis réutilise le hook d’entrée de case de `battle.js` pour les pièges et morts. Aucun second calcul de dégâts ni attaque supplémentaire. La cadence facultative est validée par `unit-effects.js` ; fiches et Silence lisent le registre. Aucun nouveau module de production, dépendance ou actif. [Contrat](FORGE_MARTEAU_LEGENDAIRE.md).

## Foreur Légendaire — intégré par PR 80 le 3 novembre 2026

`unit-triggers.js` ajoute la préparation de frappe normale, alimentée par le
registre, puis réutilise `unit-barriers.absorbBarrier` pour conserver les origines
et les instantanés. `battle.js` orchestre cet appel avant son `hit` commun,
sans seconde règle de dégâts, modification de Garde ou nouvel appel pour les
sorts/Ripostes. Les fichiers gardent leurs responsabilités ; le point de frappe
ajoute seulement ce raccordement, sans découpage artificiel du moteur.

Le prochain tour éligible est un champ facultatif d'unité validé par
`unit-effects.js`. Les fiches et Silence lisent la nouvelle capacité. Aucun
module de production, dépendance, actif, clé de profil ou moteur parallèle.
Le scénario navigateur partagé utilise un combat préparé valide pour garantir
la barrière adverse après une véritable fusion dans l'interface.
[Contrat et limites](FORGE_FOREUR_LEGENDAIRE.md).

## Marchefer Légendaire — intégré par PR 79 le 3 novembre 2026

`unit-barriers.js` partage `grantCrownShield` entre Protection d'arrivée,
Dernière lumière à la mort et Ferraille récupérée. Les calculs historiques
d'arrivée/mort sont inchangés : même plafond par définition, surplus conservé.
`unit-triggers.js` lit le paramètre `strikeWard` seulement après l'élimination
directe d'une unité par l'attaque normale, avec le garde-fou de survie déjà partagé.
Son prochain tour éligible appartient à l'invocation ; `unit-effects.js` valide
cet état facultatif. Aucun état d'animation, profil ou clé de stockage ajouté.

Le registre porte une seule nouvelle évolution et les fiches lisent ses paramètres.
La sélection publique du Silence reconnaît ce pouvoir déclenché ; pas de nouvelle
stratégie d'IA. Les événements de protection utilisent les instantanés existants.
Web, autonome et laboratoire conservent le même graphe ; aucun module de production,
actif ou dépendance externe ajouté. [Contrat et limites](FORGE_MARCHEFER_LEGENDAIRE.md).

## Ciblage de l'Impact — intégré par PR 73 (2 novembre 2026)

`unit-targets.js` sélectionne les ennemis secondaires contigus en direction de l'attaque à partir de la position réelle de la cible principale ; `battle.js` conserve conditions de déclenchement et dégâts via `hit()`. Les paramètres natifs et les fiches lisent le même contrat. Les deux cibles secondaires de l'Archiliche Éveillée restent possibles sans sauter une case. Ce correctif de règles est **intégré par PR 73** ; voir [contrat](IMPACT_ZONE_2026_11_02.md).


## Résultats en attente — correction proposée le 31 octobre 2026

Le verrou déjà présent dans le routeur `app.js` pour les épreuves couvre
désormais tout résultat terminal non enregistré ; même vérification dans
l'événement d'import, qui ne passe pas par les boutons. `settle()` reste
l'unique transaction de clôture : aucun reçu, clé ou calcul de récompense ajouté.
Les actions visuelles restent disponibles. Aucun nouveau module de production.

`scripts/lib/battle_runner.mjs` accepte l'option explicite `turnFlow: 'alternating'`
et appelle les poses/résolutions adverses du même moteur. Option absente :
résolution et métriques historiques conservées. Les nouveaux cas de campagne
exercent les instantanés et décisions publiques dans le mode actuel, sans DOM
ni écriture dans la progression réelle. [Constat, preuves et limites](AUDIT_CAMPAGNE_IA_2026_10_31.md).

Le point d'entrée reste à 418 lignes : orchestration existante, correction du
verrou sur place ; aucun découpage artificiel justifié pour ces trois conditions.
Les nouveaux helpers sont réservés aux tests. Ce relevé n'est pas une limite permanente.

---

Le [point de reprise](ETAT_PROJET.md) décrit le main et la publication vérifiés ;
[AGENTS](../AGENTS.md) porte les règles permanentes. Les sections datées de ce
document conservent l'introduction des modules : leurs comptes, bases de PR,
phrases « proposé » et limitations d'obtention sont historiques, sauf indication
actuelle ci-dessous. Ils ne remplacent pas les permissions du registre courant.

| Responsabilité | Propriétaire |
| --- | --- |
| Catalogue natif, définitions/version et provenance | `data.js`, `cards/definitions.js`, `cards/evolutions.js` |
| Combat, défense, états et soutien | `engine/battle.js`, `battle-defense.js`, `unit-effects.js`, `unit-support.js` |
| Règles partagées et géométrie | `engine/unit-rules.js`, `unit-stats.js`, `board.js`, `battle-control.js` |
| IA | `src/ai.js`, informations publiques seulement |
| Progression, paquets, fusion et épreuves | Modules spécialisés de `engine/` et catalogues d'accès correspondants |
| Présentation et consultation | `ui/card-presentation.js`, `card-inspection.js` et rendus de pages |
| Lecture/validation/persistance et transactions de profil | `ui/storage.js`, `ui/profile-transactions.js` ; reçus spécialisés conservés |
| Orchestration et effets visuels | `app.js`, contrôleurs UI et `ui/combat-effects.js`, sans règle recopiée |
| Distribution et contrôles | Builders communs ; [carte des tests](CARTE_TESTS.md) |

Tous les chemins de modules du tableau sont relatifs à `src/`, sauf mention explicite.
Cette reprise documentaire ne change aucun module, dépendance ou export.

---

## Transactions de profil et récupération — 30 octobre 2026

`ui/storage.js` signale désormais une lecture illisible via
`inspectStoredProfile()`, sans écrire ni créer de profil de remplacement.
`app.js` affiche une récupération en lecture seule (export brut/import validé),
le jeu et ses contrôleurs restent bloqués tant que le profil n'est pas restauré.
`ui/profile-transactions.js` fournit la primitive pure `commitProfileChange` :
cloner le profil, effectuer la mutation métier existante, persister la copie,
puis seulement l'adopter dans l'interface. Refus métier ou quota ne modifient
pas l'état actif. La sauvegarde du combat, les reçus anti-doublon et les
transactions des paquets/évolutions restent sous leurs modules spécialisés.
Ce lot est intégré à main par la PR 65 ; aucune règle du moteur,
ressource ou format historique n'a été changé.

## Ombre Divine / Éveillée — proposition du 2 novembre 2026

Les 22 patches de `cards/ombre.js` réutilisent les primitives existantes, sans
nouveau module de production. `battle-defense.js` reçoit facultativement le
contexte d'une attaque directe pour Fracas ; les dégâts secondaires ne le
reçoivent pas. `unit-effects.js` partage les bonus, malus à minimum/cadence et
Exécution ; `unit-triggers.js` porte les récompenses directes après frappe.

`unit-poison.js` distingue la contagion causée par poison, à portée limitée,
de la contagion Sylve existante. `battle-control.js` lit durée, nombre de cibles
et cadence du registre. `unit-rules.js` lit les pas réels et le prochain tour
éligible ; `battle.js` compte les distances et transmet les résultats. Sa taille
atteint 423 lignes : orchestration des étapes communes, sans pilote par carte
ni découpage artificiel. Les responsabilités restent dans les modules spécialisés.

Deux ascensions Ombre sont ajoutées à l'agrégat existant ; accès, objectifs,
transactions et vues restent communs. Les marqueurs sont facultatifs et validés,
les bonus acquis restent séparés de l'ATQ de base et des statistiques du profil.
Web, autonome et laboratoire partagent le même graphe.
[Contrat et interactions](OMBRE_DIVINES_EVEILLEES.md).

## Ombre Légendaire — intégré par PR 71 le 2 novembre 2026

`cards/ombre.js` ajoute dix patches, dont Veille funéraire. Le registre expose
32 versions Ombre, les recettes montent à 110 après mission 06. Paquets inchangés.
`engine/unit-barriers.js` extrait les primitives de défense pour permettre
les réactions aux morts sans cycle ; `battle-defense.js` les réexporte pour
préserver les appelants. La nouvelle clé n'enrichit pas les barrières anciennes.

`unit-death.js` notifie les Veilleurs vivants de la ligne avant les dégâts
suivants ; garde-fou de décès et quota individuel sauvegardé. `unit-effects.js`
valide ce quota et partage Vol de vie paramétré, à valeur native inchangée.
Silence et fiches utilisent les capacités du registre ; aucun pilote parallèle.
[Contrat](OMBRE_LEGENDAIRES.md).

## Ombre Rare / Épique — intégré par PR 70 le 2 novembre 2026

`cards/ombre.js` porte onze patches validés pour huit personnages, sans nouvelle
mécanique. La famille partagée alimente registre et 100 recettes ; le paquet
Ombre réutilise le constructeur et les transactions existants, à 190 or pour
trois cartes, pools 8/3/8 et taux 60/35/5. Les autres paquets restent inchangés.

Seuls les huit personnages évolutifs rejoignent la présentation structurée ;
les trois natifs de haut rang restent présentés comme avant. La fiche de
l'Inquisiteur décrit le Silence depuis sa définition, sans changer sa résolution.
Aucun nouveau pilote, actif, CSS ou état de sauvegarde. Le builder inclut le
module de données dans le web et l'export autonome.
[Contrat et reprise](OMBRE_RARE_EPIQUE.md).

## Sylve Divine / Éveillée — proposition du 1er novembre 2026

Les 22 remplacements dans `cards/sylve.js` réutilisent le registre commun,
les permissions, recettes et laboratoire. `evolution-trials.js` ajoute deux
ascensions Sylve à l'agrégat ; l'export Aube existant reste conservé. Objectifs
et vues lisent la faction et le nombre réel de recettes. Aucun nouveau moteur.

`engine/unit-targets.js` extrait la sélection alliée existante, partagée avec
les protections après Charge. `unit-poison.js` centralise poison, dissipation,
ticks et contagion à provenance facultative ; `unit-triggers.js` porte les
protections après frappe et `unit-death.js` les réactions immédiates à la
destruction, sans dépendance cyclique avec les défenses. `unit-effects.js`
partage Entrave,
Fureur, Harcèlement et régénération ; stockage valide leurs nouveaux états.
Les imports entrent automatiquement dans les distributions web et autonome.
[Contrat, interactions et obtention](SYLVE_DIVINES_EVEILLEES.md).

## Sylve Légendaire — 29 octobre 2026

Le registre porte onze patches supplémentaires, sans modifier les natifs.
`engine/unit-effects.js` résout les malus d'attaque, leur consommation,
les applications de poison et la régénération différée ; il valide ces états
facultatifs pour les sauvegardes. Aucun DOM, stockage ou seconde simulation.
`battle.js` consomme le malus lors de la préparation des intentions, puis appelle
les effets de frappe et les anciens effets différés avant les nouveaux soutiens.
`battle-defense.js` partage la même consommation pour une Riposte valide et
étend son plafond de barrière par effet à l'arrivée de Luciole. Aucun double hit.
`unit-support.js` sélectionne l'allié d'arrivée et pose une régénération seulement
après soin effectif. `battle-control.js` lit les paramètres du piège au lieu de
figer son dégât ; les valeurs des pièges natifs et sorts restent identiques.
Les états sont remplacés, sans mutation des objets partagés avec les événements.
IA, plateau et fiche emploient `attackAfterPenalty` pour lire le malus public.
69 modules/274 dépendances sans cycle ; app 382 lignes, pages 270, combat 399.
Aucune nouvelle bibliothèque, feuille CSS, image, clé de sauvegarde ou variante
de moteur. 67 recettes ; les trois paquets gardent exactement leurs pools.
[Contrat et limites](SYLVE_LEGENDAIRES.md). Les sections suivantes sont historiques.

## Sylve Rare/Épique — 28 octobre 2026

`cards/sylve.js` porte les quinze patches de statistiques/capacités avec leur
provenance. `cards/evolutions.js` réunit les familles Aube/Sylve ; registre et
recettes lisent ces mêmes familles, sans nouvelle copie des pouvoirs/chiffres.
Les capacités natives sont héritées, seul le paramètre de bouclier de Luciole
Épique est remplacé. Les rangs absents n'ont aucune définition jouable.
`card-packs.js` filtre les pools d'évolution par faction et partage la forme
des deux produits ciblés. Le paquet mystique garde ses pools et six tirages.
Les vues lisent les 56 recettes et les accès réels ; les fiches utilisent les
capacités structurées pour les 21 personnages Aube/Sylve, poison et pièges inclus.
Le résultat de paquet marque ses boutons : le routeur ignore leur second clic
d'un double clic de confirmation pour garder le résultat visible, sans modifier
la sélection de main au toucher. Achat/débit/sauvegarde restent dans leurs modules.
68 modules, aucun moteur parallèle, CSS, image, dépendance ou schéma ajouté.
Cette branche dépend de la PR 62. [Contrat](SYLVE_RARE_EPIQUE.md).
Les sections suivantes sont historiques.

## Ascensions communes Aube — 28 octobre 2026

`evolution-trials.js` garde les quatre pilotes dans `EVOLUTION_TRIALS` et ajoute
les deux rencontres `EVOLUTION_ASCENSIONS` ; `ALL_EVOLUTION_TRIALS` est la lecture
générale. Les accès de fusion hauts rangs dérivent leurs missions de ces rencontres.
`engine/ascension-objectives.js` est un lecteur pur des conditions composites :
diversité vivante, rang vivant, PV de couronne, tour limite. Instantané v2 validé,
sans compteur ni modification de combat ; `trial-objectives.js` distribue v1/v2.
`engine/evolution-progress.js` partage accès/création et attribue soit la carte
pilote, soit l'autorisation unique. Aucun métier supplémentaire dans `app.js` :
le reçu et la sauvegarde sur copies restent le chemin commun. `references.js`
préserve les six identifiants lors de la normalisation et des imports.
Le contrôleur de fusion existant couvre 41 recettes, vingt verrouillées par
ascension. Rendus Épreuves/Alchimie/Collection communs ; annonce des accès sur
les boss de campagne. Aucun nouveau profil, CSS, image ou bibliothèque.
66 modules, sans cycle ; app 382 lignes, pages 270. Les quatre nouveaux parcours
sont répartis une fois dans les parties existantes, 27 suites conservées.
[Contrat](ASCENSIONS_AUBE.md). Les sections suivantes sont historiques.

## Migration Aube Légendaire — 28 octobre 2026

Le catalogue `evolution-fusion.js` porte 21 recettes et les trois accès par rang
`EVOLUTION_FUSION_MISSIONS` (01/03/06). `ui/evolution-fusion.js` lit ces mêmes
accès et les noms de campagne ; aucune condition de victoire copiée dans la vue.
Le registre et les références activent les neuf Légendaires via les recettes,
comme les douze versions précédentes. Aucun second moteur, patch de pouvoir,
module de production, actif, dépendance ou champ de profil ajouté ; 65 modules.
Paquets toujours plafonnés à Épique par leurs groupes explicites. Les mêmes
contrôleurs, transactions et lecteurs de fiche suffisent aux nouvelles versions.
Les tests de fusion couvrent les 21 recettes et les parcours navigateur existants
ajoutent le rang Légendaire, sans nouveau job ni suite en double.
[Contrat](AUBE_LEGENDAIRES.md). Les sections suivantes sont historiques.

## Paquets d'évolution — proposition du 28 octobre 2026

`card-packs.js` porte les deux produits, leurs groupes pondérés et listes de
références, depuis CARDS et les évolutions déjà livrées. Il ne porte aucun chiffre
de combat. `engine/card-packs.js` valide accès, tirages et gains cumulés avant le
débit ; `economy.js` réexporte la même API historique `buyPack`, sans second moteur.
Les vues lisent le même catalogue pour prix, taux, contenu et résultats.

`ui/card-packs.js` rend le comptoir, la confirmation et le résultat commun ;
`ui/card-pack-controller.js` gère une ouverture transitoire et sa sauvegarde sur
copie. `app.js` partage l'adaptateur `commitProfile` avec la fusion, sans y déplacer
les règles. La fiche commune lit l'appartenance au catalogue pour décrire le paquet.
La permission des versions reste celle du registre livré : aucune nouvelle rareté
activée par l'achat. Les inventaires existants sont réutilisés.

65 modules, aucun cycle ; app 383 lignes, pages 270. Le plan pur
`card_pack_cases` partage les nouveaux tests entre les quatre parties de la suite
Épreuves, sans nouveau job ou double exécution. [Contrat](PAQUETS_EVOLUTION.md).

## Fusion de doublons — proposition du 28 octobre 2026

`evolution-fusion.js` contient uniquement les douze recettes Aube et le ratio.
Il dépend des données/patches de conception, jamais des résolveurs : le registre
peut y lire l'obtention sans cycle. `definitions.js` expose la disponibilité
commune ; `references.js` réutilise `unitVersionPlayable` pour les stocks,
imports, decks et combats. Les paramètres des cartes restent dans leurs patches.

`engine/evolution-fusion.js` calcule les stocks libres du rang exact et revérifie
accès de campagne, combat, bornes et obtention avant consommation. Il ne modifie
ni deck ni ressources. `ui/evolution-fusion.js` rend recettes/confirmation ;
`ui/evolution-fusion-controller.js` détient seulement la confirmation transitoire,
consomme sur une copie puis demande sa sauvegarde avant adoption. App ajoute
l'adaptateur ; pages insère la section dans Alchimie. Quatre modules correspondent
aux données, métier, rendu et orchestration, sans dépendance externe ni cycle.
61 modules embarqués ; app reste à 380 lignes, pages à 269.
[Contrat et reprise](FUSION_DOUBLONS.md).

## Objectifs d'épreuves — PR 56 réconciliée, 28 octobre 2026

`engine/trial-objectives.js` centralise objectif figé au départ, validation,
compteurs par uid et projection pure du meilleur exemplaire vivant. `battle.js`
signale tours validés, dégâts effectifs à distance et Ripostes réellement
renvoyées par `resolveRetaliation`, sans copier leurs règles. L'attribution
reste dans `evolution-progress.js` ; `storage.js` valide le champ facultatif.
`ui/evolution-trials.js` partage compteur et fiche ; `battle-view.js` l'insère.
Aucune nouvelle dépendance externe ni second registre de cartes. Les 57 modules
sont découverts par le builder. [Contrat et reprise](OBJECTIFS_EPREUVES.md).

## Règles uniques — correction du 27 octobre 2026

`cards/abilities.js` porte les règles natives communes, Garde et Riposte incluses.
`cards/definitions.js` garde un seul registre ; les deux noms de résolution
pointent vers les mêmes objets immuables. `engine/unit-rules.js` lit ces règles
et contrôle la révision active. Garde, dégâts, soutiens et IA suppriment les
branches historiques ; aucune sélection de moteur selon le contexte.

`ui/storage.js` distingue profil conservé, ancien combat actif à relancer et
résultat terminé à régler. `app.js` rend le message de mise à jour et ferme le
combat obsolète à la demande, sans toucher au profil. La partie précédente peut
récupérer son profil même si son combat exige la même relance.
La fiche commune décrit aussi les gardiens et unités à Riposte hors Aube.
Aucun module de production, CSS, dépendance ou actif ajouté.
[Contrat actuel et contrôles](REGLES_CARTES_UNIQUES.md).

Les sections ci-dessous retracent les livraisons précédentes.

## Épreuves d'évolution — PR 55, 27 octobre 2026

`evolution-trials.js` porte les quatre rencontres, conditions et transformations.
`cards/references.js` partage identité, stock par version et validation de
l'inventaire facultatif. Le registre conserve les 76 IDs natifs ; aucun second
catalogue de chiffres ou de pouvoirs. `engine/evolution-progress.js` réutilise
profil, validation et `createBattle` pour les épreuves et leurs gains uniques.
Les dépendances restent dirigées vers données/références, sans DOM dans le moteur.

`ui/evolution-trials.js` rend l'accès, les objectifs et les résultats ;
`styles/pages/evolution-trials.css` reste limité à ces éléments. Les vues de
Collection/deck lisent les mêmes références. `app.js` orchestre la clôture sur
copies, reçu sauvegardé puis nettoyage, sans calculer la transformation.
Les mains et piles conservent `{id,rarity}` ; les anciens profils et combattants
ne sont pas migrés. Les quatre versions sont autorisées dans de nouveaux combats,
sans activer les règles versionnées des natifs. [Contrat](EPREUVES_EVOLUTION.md).

## Deck manuel — intégré par la PR 54, 27 octobre 2026

`ui/deck-builder.js` rend le choix manuel des cartes possédées et le deck actif,
avec les mêmes commandes/validations du moteur. `pages.js` adapte le rendu et
réutilise les propositions existantes ; `app.js` orchestre filtres éphémères,
focus et sauvegarde. `styles/pages/deck-builder.css` ne cible que ce nouvel écran.
Aucune migration de deck/profil. [Contrat](DECK_MANUEL_2026_10_27.md).

Les sections Aube ci-dessous décrivent la préparation historique de la PR 53,
fusionnée le 27 octobre 2026 au commit `003c6968`.

## Revue Aube — étape 6 terminée, PR 53 en brouillon lors de la revue

[Revue du 27 octobre 2026](REVUE_AUBE_PR53_2026_10_27.md) : mêmes sources web
et export, 51 modules sans cycle. Les six étapes sont terminées ; les évolutions
restent réservées au laboratoire, sans obtention ni activation en aventure.
Les sections suivantes retracent les étapes de l'architecture.

## Présentation commune Aube — étape 5, PR 53 en brouillon

`ui/card-presentation.js` porte le modèle de lecture et le rendu de fiche partagés.
Il lit le registre et les calculs du moteur, avec les chiffres des instantanés
pour le plateau. `cards/ability-text.js` dérive les formats bref/détaillé.
`card-inspection.js` est le seul lecteur DOM pour les cartes et références de
cartes de tous les écrans. Le rendu et le contrôleur séparés de Collection sont
remplacés par un adaptateur vers ce modèle commun ; `generated-card.js` conserve
les illustrations et leurs zones exactes. Pas de nouvelle règle ni de migration.
[Contrat et interactions](AUBE_PRESENTATION.md).

## Moteur Aube et laboratoire — étape 4 terminée, 26 octobre 2026

Le registre reste la seule saisie des paramètres. `resolveRulesDefinition`
est une projection immuable des règles futures, natives Aube comprises ; le
marqueur explicite `cardRules` protège les anciens instantanés sans migration.
`engine/unit-rules.js` partage références, pose autorisée, portée, déplacement,
Charge, Perforation et Vol entre combat, IA et statistiques.

`engine/unit-support.js` porte les sélecteurs et résolutions d'arrivée et de
soutien : soins proportionnels sur plusieurs lignes, Inspiration, barrière
après soin, Commandement et Intervention. Les frappes principales et secondaires
restent dans `battle.js`, qui injecte les mêmes dégâts dans tous ces effets.
`battle-defense.js` préserve les barrières de capacités lors d'un sort sans
modifier le plafond individuel de celui-ci. Aucun moteur parallèle ou DOM.

Le laboratoire lit le registre et `versionUnitStats`, avec niveaux indépendants
0–3 ; son ancien calcul pilote est retiré. L'IA lit les mêmes statistiques et
paramètres des unités versionnées, sans accès aux cartes privées du joueur.
`cards/ability-text.js` rend des libellés dérivés pour le laboratoire ; le rendu
universel de tous les écrans appartient à l'étape 5. Pas de nouvelle dépendance,
CSS ou image. [Contrat d'exécution](AUBE_MOTEUR.md).

## Défenses versionnées — étape 3 terminée, 26 octobre 2026

`engine/battle-defense.js` extrait la résolution de dégâts et Riposte de
`battle.js` et partage les mêmes appels entre sorts, pièges, attaques et pouvoirs.
Les règles futures se lisent par `cards/definitions.js:versionUnitAbilities`,
sans copie de paramètres dans le moteur. Le contrôle de silence lit cette
même API pour reconnaître une Riposte future hors des IDs historiques.
Le graphe reste dirigé vers les données et sans cycle ; aucun DOM dans le moteur.

`engine/guard-candidates.js` énumère l'éligibilité positionnelle, de ligne
ou de toutes lignes et sélectionne un seul gardien. `FUTURE_GUARD_POLICY`,
dans `cards/abilities.js`, porte la priorité et la fréquence validées : même
ligne, proximité de sa couronne, ligne/uid ; interceptions tant qu'il vit.
`battle.js` réévalue ce choix à chaque frappe et conserve la priorité historique
si aucune nouvelle Garde n'est éligible. Les événements interlignes emploient
`fromLane` et la vraie ligne de cible, déjà reconnus par le lecteur commun.
Aucune Riposte interligne ou déplacement réel du gardien n'est créé. Les fonctions de barrière gardent
un plafond par effet et ne diminuent pas une protection déjà présente.
Les instantanés explicitement versionnés utilisés par les tests gardent leurs
quotas ; la pose de versions futures reste interdite. Aucun écran ou catalogue
économique ajouté. [Règles exécutées et limites](AUBE_DEFENSES.md).

## Versions de rareté — préparation sur la branche Aube

`cards/schema.js` porte les identifiants et l'immuabilité ; `cards/aube.js` les
gains validés par rareté ; `cards/abilities.js` les capacités structurées et leur
héritage ; `cards/definitions.js` le résolveur par ID historique et rareté.
La dépendance va du moteur vers ce registre, puis vers les données natives,
jamais vers le DOM ou le stockage. `unit-stats.js` partage les additions de
bonus entre natif et prévision de version. Le point d'entrée de pose refuse les
versions dont les pouvoirs ne sont pas intégrés, sans consommation.
Le catalogue économique et les schémas sauvegardés restent inchangés.
Ces modules sont embarqués par découverte d'imports ; aucun second moteur ni
nouvel écran actif. [API et limites actuelles](AUBE_VERSIONS.md).
Cette préparation appartient à la PR Aube en brouillon et n'est pas sur main.

## Collection intégrée — PR nº 48 fusionnée (25 octobre 2026)

`ui/collection.js` garde le catalogue en lecture seule : six cellules par unité et un lecteur `bindCollectionHover` éphémère, déclenché par événements délégués souris, clavier ou tactile. La fiche compacte vit sur `document.body` afin de ne pas être rognée par le défilement horizontal. `app.js` la ferme lors des rerendus ; les chiffres existants viennent de `unitStats`, le bonus de `ui/concorde.js`, et les évolutions futures n'inventent aucune donnée. `assets/collection.css` est inclus dans l'unique `JOUER.html` généré. Aucun nouveau module, état sauvegardé, calcul moteur ou dépendance. `tests/browser_collection.py` vérifie les gestes et l'absence de l'ancien bouton.

# Proposition — repères discrets et résumé de faction, 24 octobre 2026

`ui/card-arena.js` garde `campSeal` partagé par le plateau et sa légende : rond
allié et losange adverse. `assets/card-arena.css` réduit ces SVG et les place à
gauche, hors des cartes. Aucun module ni ressource graphique supplémentaire.
`ui/concorde.js` associe le symbole de chaque Ordre au résumé « Bonus de faction :
+1 attaque ». Le même lecteur sert main, plateau et Collection ; seul le modèle
du plateau fournit l’état actif/inactif. Les coordonnées et la lumière des emblèmes
peints sont conservées. Règles, IA, événements et stockage inchangés.
La même cascade et le même builder alimentent le web et l’unique JOUER.html.
[Contrat et reprise](REPERES_CAMP_FICHES_2026_10_24.md). Proposition non fusionnée.

# Architecture intégrée — Concorde, 24 octobre 2026

`ui/concorde.js` porte le rendu pur de la lumière sur les emblèmes déjà peints
et le texte commun aux fiches. `battle-view.js` transmet le booléen issu de
`formationBonus` à `card-arena.js`, puis `generated-card.js`. La fiche plateau
réutilise le même calcul dans son modèle de lecture ; les fiches de main et de
Collection affichent la règle sans annoncer un bonus actif avant déploiement.

La lumière est une copie masquée de la zone concernée de l’image approuvée,
avec une luminosité locale ; aucun second registre graphique ni nouveau bitmap.
La feuille `styles/cards/concorde.css` est reliée à index, et le module est
embarqué par découverte d’imports. Les anciens styles du badge flottant sont
retirés. Le moteur, les événements de combat et le stockage sont inchangés.
La fiche agrandie réserve la barre de navigation du combat et la main lorsqu’elle ne peut pas tenir à côté de la carte.
[Contrat et vérifications](CONCORDE_2026_10_24.md). PR nº 42 fusionnée sur accord
spécifique ; version 5 de Sites publiée et vérifiée le 24 octobre 2026.

# Architecture courante — ciblage et effets

Les modules de `engine/` restent sans DOM ni stockage. Le catalogue, l’IA et
la progression sont inchangés. Les nouvelles responsabilités sont décrites dans
[le contrat de ciblage et effets](CIBLAGE_EFFETS_COMBAT_2026_10_23.md).

| Propriétaire | Responsabilité |
| --- | --- |
| `engine/spell-targeting.js` | Options et priorités légales, sélecteurs partagés |
| `engine/spell-casting.js` | Résolution existante extraite, dégâts injectés |
| `engine/battle.js` | Tours, primitives ; projection exacte sur une copie |
| `ui/spell-controller.js` | Sélection et confirmation éphémères |
| `ui/spell-targeting.js` | Rendu pur, prévisions publiques |
| `ui/combat-steps.js` | Ordre et différences des instantanés publics |
| `ui/combat-fx.js` | Lecture, ancrages, verrou et nettoyage |
| `ui/combat-effects.js` | Bibliothèque de primitives visuelles paramétrables |
| `ui/unit-status.js` | Badges des effets réellement actifs |

Le moteur ne dépend pas des vues ; aucune dépendance circulaire. Le séquenceur
et la bibliothèque ne rappellent aucune action moteur. `battle.js` reste cohérent
à environ 400 lignes après extraction de la résolution des sorts ; aucun découpage
artificiel des primitives d’attaque liées. Les autres ajouts sont de petits modules
par responsabilité. Le builder découvre les imports et embarque les mêmes CSS
que l’entrée web dans l’unique JOUER.html. Les sauvegardes n’incluent ni sélection,
ni aperçu, ni étape de lecture.

## Historique architectural

Les sections datées suivantes décrivent les jalons antérieurs ; leurs nombres
et statuts de propositions ne remplacent pas l’état courant du dépôt.

## Proposition du 23/10/2026 — 76 cadres complets

`visuals.js` ajoute 34 mappings individuels ; registre, index et reçus exacts concordent. `ui/generated-card.js` reste le lecteur pur commun : cinq zones pour les unités (Éther compris), trois zones grimoire pour les sorts, sans attaque/PV. Aucun nouveau module : 34. Ni règles ni stockage modifiés. Sources épinglées et contrôles inchangés du builder, unique JOUER régénéré. [Périmètre et limites](ETHER_SORTS_INTEGRATION_2026_10_23.md). Nouvelle PR sans autorisation de fusion.

# Version réunie du 23 octobre 2026 — 34 modules

Les modules de Guide, de lecture des effets et de laboratoire coexistent.
`engine/developer-lab.js` prépare des batailles `developer` via le moteur
public. Les bonus expérimentaux du Milicien restent limités à ce mode.
`ui/developer-lab.js` rend sa configuration ; `app.js` conserve la bataille
réelle en mémoire et interdit toute écriture de profil/combat pendant un test.
Les contrôles du lecteur (`fx-speed`, `fx-skip`) restent actifs dans ce mode.
Le moteur reste indépendant du DOM ; les instantanés visuels ne sont pas persistés.
`ui/guide-page.js` conserve son rendu pur. Le builder découvre les 34 modules.

Les sections ci-dessous décrivent les contrats et leurs jalons datés.

## Proposition du 23/10/2026 — lecture des événements publics

- `engine/combat-events.js` : captures publiques indépendantes, activées avec
  `b.vfx` seulement ; aucun DOM, calcul de règle ou état sauvegardé supplémentaire.
- `ui/combat-steps.js` : narration pure et différences observées des instantanés.
- `ui/combat-fx.js` : lecteur DOM, ancrages, commandes et nettoyage.
- `app.js` : résultat réel persisté puis projection temporaire dans les vues.
  Les commandes sont bloquées pendant la lecture ; fin immédiate sans animations.

Le builder découvre les 31 modules par leurs imports, sans liste parallèle.
Voir [le contrat](EFFETS_COMBAT_2026_10_23.md). Aucune fusion autorisée.

# État architectural vérifié le 23 octobre 2026

Les PR 31 à 34 sont déjà fusionnées sur `main` `adf9c9192293ea2e25849f37a0ac11d1df08c951`.
Le CSS est spécialisé et seule la présentation cartes est distribuée par
`JOUER.html`. Les propositions datées ci-dessous sont historiques.

La branche `refactor/guide-module-documentation-20261023` extrait le rendu
statique du Guide dans `src/ui/guide-page.js` avec injection de `btn`
et `previousGameAvailable`. `src/ui/pages.js` reste responsable de la
composition des pages et relit l'état à chaque `guideUI()`.
La dépendance va de `pages.js` vers `guide-page.js`, sans cycle ;
le nouveau module n'importe ni moteur ni stockage ni DOM.
Le builder doit l'inclure dans `JOUER.html`.

---

## Historique architectural des versions précédentes

## Proposition — Présentation cartes unique et export unique, 22 octobre 2026

Demande du propriétaire : conserver seulement le jeu avec les cartes sur le
plateau et un seul fichier jouable `JOUER.html`. La présentation personnages,
son bouton, sa préférence et ses styles spécifiques sont retirés. Le jeu web
et l’export démarrent toujours en cartes, même avec l’ancienne préférence off
ou un ancien lien `?cartes=0`. Les anciens combats 3×5 restent lisibles en cartes,
sans modifier leur géométrie, leurs règles ni leur sauvegarde.

Branche dédiée depuis la PR nº 33, tête exacte `063c9f61`, elle-même basée sur
main `9941596d`. Cette proposition dépend de la nº 33 et ne l’autorise pas à
être fusionnée. Chaque PR attend son accord spécifique. Détails et contrôles :
[EXPORT_UNIQUE_2026_10_22.md](EXPORT_UNIQUE_2026_10_22.md).
Les mentions de deux présentations et de quatre builds dans les sections
datées plus bas décrivent l’historique ; elles ne sont plus la consigne active.

## CSS par responsabilité — proposition du 22/10/2026

Base vérifiée : main `9941596d`, après fusion autorisée des PR nº 31 et nº 32.
Le socle `styles.css` contient les variables, la navigation et la typographie.
Dix-sept feuilles dans `styles/` regroupent composants, pages, cartes et combat,
avec leurs états et points de rupture. Les feuilles spécialisées dans `assets/`
gardent leur emplacement, leurs octets et leur priorité après le socle.
`index.html` est l'unique liste ordonnée ; `scripts/lib/stylesheets.mjs` la lit
pour le builder, qui embarque exactement les mêmes feuilles dans les deux jeux
autonomes. Aucun nouveau module de jeu ni dépendance npm. Voir
[la carte des responsabilités](../styles/README.md).

## Maintenance des vues et du CSS — intégrée par la PR nº 32

29 modules : `ui/markup.js` centralise l’échappement HTML pur (app, vues, cartes).
Les sous-rendus Collection (compétences/compositions) et plateau (case/unité/HUD/actions)
restent dans leurs modules existants. Seuls les champs d’état lus sont capturés.
La cascade CSS conserve son ordre et ses feuilles ; 22 déclarations dominées
sont retirées et la base reformattée. Aucun moteur, IA, image ou stockage modifié.
Voir [périmètre, validation et limites](MAINTENANCE_CSS_VUES_2026_10_22.md).
Les PR nº 31 et nº 32 ont été fusionnées sur accord spécifique le 22/10/2026.
Le découpage CSS décrit plus haut est une nouvelle proposition, sans accord de fusion.

## Audit de dépendances de l'interface — 22/10/2026

Les imports statiques inutilisés sont retirés des quatre points d'entrée d'interface
(`app.js`, `ui/views.js`, `ui/pages.js`, `ui/battle-view.js`).
Ce nettoyage ne déplace aucune fonction et ne modifie aucun calcul, état,
référence de sauvegarde ou rendu HTML. Le graphe conserve les dépendances du rendu vers les API du moteur,
sans import du DOM par le moteur. Deux tests surveillent les dépendances nommées
de ces écrans et l'absence de cycle sur l'ensemble de `src/`.

`styles.css` concentre encore des strates d'interface anciennes et des
déclarations au long cours ; le découpage CSS attend une comparaison réelle
des styles calculés sur desktop/mobile. Les fichiers de fond volumineux
contiennent les images embarquées indispensables au jeu hors réseau.
Les modules de rendu compactés attendent un reformatage progressif,
sans découpage arbitraire. Ce paragraphe décrit la PR de nettoyage, pas une
refonte du moteur.

# Architecture modulaire — V2.6

## Proposition du 21/10/2026 — alternance réelle joueur / IA

`engine/battle.js` conserve son calcul historique pour les parties sans `turnFlow`.
Sur les nouveaux combats avec `turnFlow: 'alternating'`, le même moteur résout
séparément le camp joueur puis adverse. L’IA continue d’utiliser `rankEnemyMoves`,
mais `playEnemyCard` expose une seule pose réelle par appel ; `finishEnemyTurn`
déclenche ensuite sa résolution. Les filtres optionnels de `battle-control.js`
ne changent pas le fonctionnement commun historique.

`app.js` orchestre les délais de présentation **après** application et sauvegarde
de chaque opération. `ui/combat-fx.js` anime uniquement les événements transitoires
du moteur en CSS et respecte les préférences de mouvement réduit. L’interface et
le moteur n’échangent pas de DOM ou d’événements persistants. `ui/storage.js`
accepte la phase `enemy` lors d’une sauvegarde. Voir
[le contrat de cette PR](TOURS_ALTERNES_2026_10_21.md).


## Cartes Forge — proposition du 21/10/2026

Toujours 28 modules. Dix associations explicites dans `visuals.js`, un reçu
d’import exact et dix entrées `kind: card` rejoignent les 32 images intégrées.
La galerie Forge officielle utilise les mêmes cinq zones que Sylve/Ombre ;
`generated-card.js` partage cette table après résolution du mapping individuel.
Le sélecteur Forge reprend les tailles de titres et nombres des cadres ornés,
sans changer les règles Aube/Sylve/Ombre. Pas de nouveau calcul ni module.
`browser_forge.py` réutilise le parcours commun : 60 projections de collection,
fiches, vraie pose, deux camps, HP blessés et sauvegarde sur trois formats.
Le repli neutre reste testé sur Éther. Sources, moteur et stockage inchangés.
[Contrôles](FORGE_INTEGRATION_2026_10_21.md).

## Cartes Ombre — intégrées par la PR nº 28

Toujours 28 modules. Onze mappings Ombre explicites rejoignent les 21 intégrés.
`generated-card.js` partage les coordonnées Sylve/Ombre vérifiées dans leurs
galeries officielles, après résolution d’un fichier explicitement catalogué.
La table de disposition reste pure et ne choisit aucune image par famille.
Les styles Ombre reçoivent une description à 3,2 cqw pour contenir le texte
complet de l’Inquisiteur ; Aube et Sylve gardent leurs typographies et zones.
Le parcours `browser_ombre.py` réutilise les vérifications partagées des cadres,
champs, vraie pose et reprise sur trois formats. Le repli neutre reste testé sur Éther depuis la proposition Forge.

## Cartes Sylve — intégrées par la PR nº 27

Toujours 28 modules. Les onze mappings Sylve sont explicites dans `visuals.js`.
Le même lecteur pur `generated-card.js` choisit les zones du cadre Aube ou Sylve
après résolution d’une image explicitement cataloguée. Aucun dessin par famille
implicite. Le compteur, le cartouche et les deux cercles Sylve ont leurs propres
coordonnées ; les textes de plus de 160 caractères utilisent une composition
plus petite, et restent lisibles en texte normal dans la fiche existante.
Les dix mappings Aube et leurs zones restent inchangés.

Les 21 exports suivent le même contrôle de provenance, reçu, SHA-256, dimensions
et poids avant empaquetage dans les quatre builds. La vue classique utilise
les images entières via `arenaSprite`, sans changer les règles. Les parcours
`browser_aube.py` et `browser_sylve.py` partagent le contrôle des cadres exacts
et des champs, puis la pose et la reprise sur trois formats d’écran.

## Cartes complètes Aube — intégrées par les PR nº 25/26

28 modules. `ui/generated-card.js` reçoit texte, attente et statistiques déjà
calculées ; il rend le cadre complet et ses cinq zones normalisées, sans moteur,
DOM ou sauvegarde. Il est partagé par `views.js`, `collection.js`, `card-arena.js`
et `card-inspection.js`. `arena-art.js` utilise aussi cette image dans la vue
classique, en entier ; nom et statistiques restent ceux du rendu classique.

Le mapping `CARD_TEMPLATES` de `visuals.js` contient les dix IDs Aube, chacun associé à son propre export. Les cartes
complètes et les portraits ont deux listes et deux tables d’images embarquées,
mais le même registre `assets/artwork.json`. Le lecteur
`scripts/lib/artwork.mjs` valide métadonnées, mapping, reçu exact, octets,
empreinte et dimensions réelles avant empaquetage. Les WebP hors registre
restent refusés dans les deux répertoires. Le builder n’effectue aucun export
automatique depuis l’atelier. Styles dans `assets/generated-card.css`.

La scène fixe utilise `overflow: clip` pour empêcher son déplacement involontaire
lors de l’ouverture d’un aperçu ; la grille et la main gardent leurs propres
défilements. Les calculs, le catalogue et les sauvegardes ne changent pas.
[Pilote](MILICIEN_INTEGRATION_2026_10_21.md) et
[lot Aube](AUBE_INTEGRATION_2026_10_21.md). `card-arena.js` partage le rendu pur
`campSeal` entre cartes et légende. Deux formes SVG distinguent les camps sans
trait sous la carte ; les stats et l’aperçu restent fournis par le moteur.

## Collection — intégrée par la PR nº 24, 21/10/2026

27 modules dans cette branche. `src/ui/collection.js` porte le catalogue par
personnage, les filtres purs et les fiches des six rangs. Il reçoit `cardUI`,
`btn` et `esc` des vues existantes ; aucune statistique ni règle n’est recopiée.
`pages.js` conserve les compositions, le deck et les compétences. `app.js`
garde les événements, la navigation et la fermeture des fiches. Les filtres
et fiches restent hors des sauvegardes.

`assets/collection.css` est limité à cet écran. Le fond JPEG embarqué passe
par `UI_BACKGROUNDS` dans `visuals.js`, `assets/ui-artwork.json` et
`scripts/lib/ui-artwork.mjs` : clé explicite, reçu de version, octets et SHA-256.
Le builder remplace les liens CSS et inclut automatiquement le nouveau module
dans JOUER et ESSAI_CARTES. Le registre des portraits reste vide.

Le moteur, le catalogue, l’IA et le stockage ne changent pas. Les cinq rangs
qui n’existent pas pour une unité sont des projections sans stats ni propriété.
[Périmètre et validation](COLLECTION_2026_10_21.md).

## État de la remise à zéro graphique du 20/10/2026

Les PR nº 20 et nº 22 sont intégrées sur main ; le jalon conserve 26 modules.
Voir [l’état actuel](ETAT_PROJET.md) et `../AGENTS.md` avant toute reprise. Les anciennes illustrations sont retirées ;
`assets/artwork.json` est vide et `visuals.js` fournit un SVG neutre. Le builder
contrôle les futurs reçus et empreintes et refuse les WebP non catalogués.
`ui/arena-art.js` garde le décor du plateau historique et remplace les silhouettes
par ce repère neutre. `ui/combat-fx.js` conserve son API avec une fin immédiate,
sans ancien lecteur d'effets. Aucune règle, IA ou sauvegarde modifiée par rapport
à la base nº 20. Décor peint, cadres et interactions conservés.

Les comptes de modules, portraits et propositions ci-dessous sont historiques.

Le moteur reste indépendant du DOM, du navigateur et des sauvegardes. Le principe de conception est décrit dans `AGENTS.md` et la refonte initiale dans `ARCHITECTURE_MODULAIRE_V2_5.md`.

```text
src/
  data.js, talents.js, dungeons.js, ai.js, visuals.js
  engine.js                   Façade publique stable
  engine/
    profile.js                Profil, deck manuel, validation, progression et équipements
    deck-builder.js           Propositions automatiques de decks / analyses pures
    battle.js                 Moteur des combats
    dungeon-run.js            Parcours des expéditions
    economy.js                Récompenses, artisanat et ressources
  app.js                      Événements de l'interface, confirmations et navigation
  ui/
    pages.js                  Écrans et atelier de compositions
    views.js                  Composants partagés et cartes
    battle-view.js            Plateau tactique
    combat-fx.js              Animations
    storage.js                Adaptateur localStorage
```

- **17 modules** au total. `deck-builder.js` importe uniquement les cartes et `validateDeck` ; ni mutation du profil en aperçu, ni import de l'interface dans le moteur.
- `proposeDeck(profile,style)` calcule une proposition à partir de la collection ; `applyDeckStyle(profile,style)` remplace uniquement le tableau `deck` après validation.
- `pages.js` affiche les quatre propositions et les statistiques ; `app.js` affiche une confirmation avant toute application et bloque le changement pendant les combats actifs.
- Le générateur de `JOUER.html` inclut automatiquement les nouveaux imports. Le HTML final n'expose pas de variables internes et contient 12 illustrations intégrées.
- API `src/engine.js` et les clés `couronnes_arcanes_v1`, `couronnes_arcanes_bataille_v1` inchangées. Aucun champ supplémentaire dans les sauvegardes.
- À vérifier à chaque modification : `npm test`, `npm run test:parity`, `npm run build`, les tests Playwright dédiés et les contrôles historiques pertinents.

## Extension V2.11 — géométrie et art de l’arène

`src/engine/board.js` centralise les dimensions, colonnes des couronnes, cases d’entrée, colonnes centrales des pièges et validation des formats sauvegardés. Module pur, partagé par combat, contrôles, compétences, IA, rendu, stockage et simulateur ; il n’importe aucun de ces consommateurs. Les règles lisent le tableau existant, ce qui maintient les combats 3×5.

`src/ui/arena-art.js` dessine le décor et les silhouettes partagées en SVG sur une grille de pixels. Il ne dépend ni du DOM ni du moteur. Les sources font maintenant 22 modules empaquetés. `battle.js` reste cohérent à 372 lignes ; les vues historiques à lignes longues ne sont pas refondues dans cette mission.


## Historique — Arène peinte fixe (intégrée par la PR nº 14)

`src/ui/painted-arena.js` regroupe la projection des cases sur l'image choisie, les ancrages des unités/héros et l'adaptation de la scène au viewport. Il ne dépend ni du moteur ni des données de cartes. `battle-view.js` réutilise le rendu historique des cellules et les indices du moteur. `app.js` monte la scène et conserve ses deux défilements ; `combat-fx.js` connaît les ancrages mais n'anime pas le mode fixe. Ressource autonome et styles séparés dans `assets/backgrounds/`, inclus dans le builder. 23 modules empaquetés, mappings portraits et sauvegardes inchangés. Contrat et résultats : `docs/ARENE_PEINTE.md`.

**État actualisé le 14/10/2026 :** arène peinte intégrée par la PR nº 14 ; pilote Arbalétrière intégré par la PR nº 15, main `f896a0c3`, avec 13 portraits.

## Proposition — statistiques et capacités après la PR nº 15

- `src/engine/unit-stats.js` dépend des données et du profil, sans DOM. Il expose le contexte de bonus du profil et les statistiques d'invocation, consommés par `battle.js`, `ui/views.js` et `ui/card-inspection.js`. `profile.js` exporte son calcul existant `gearBonus` ; la copie de `battle.js` est supprimée.
- `src/ui/card-inspection.js` gère le contenu et l'état de lecture éphémère de la main. `app.js` conserve les actions de jeu et appelle le lecteur ; aucune dépendance du moteur vers l'interface.
- La main utilise l'instantané de la bataille (y compris une sauvegarde historique) ; la collection utilise le profil actuel. Aucun champ ajouté au stockage. Le constructeur garde l'ordre des propriétés pour préserver la parité sérialisée.
- 25 modules empaquetés automatiquement, 13 portraits inchangés. `battle.js` reste à 371 lignes et `app.js` à 221 ; les deux nouveaux modules font moins de 40 lignes chacun.

## Vue cartes optionnelle — PR nº 20, 20 octobre

`ui/card-arena.js` rend les vraies unités comme cartes sur les cases existantes. Il dépend des données et du mapping graphique, sans règle ni sauvegarde de bataille. Un bouton de présentation réversible conserve uniquement une préférence graphique ; la même application et le même moteur sont empaquetés pour JOUER et ESSAI_CARTES. 26 modules, 18 portraits. Aucun changement d'API du moteur ou de schéma de profil/combat. Voir `ESSAI_CARTES_2026_10_20.md`.

La présentation plein écran de la vue cartes reste dans `assets/card-arena.css` ; `battle-view.js` place la main dans la scène et replie les informations dans un élément `details` natif. `painted-arena.js` réserve l'espace entre HUD et main par une seule transformation décor/cases/VFX. `views.js` réutilise le cadre illustré pour toutes les cartes de la main en vue cartes. Aucun module ni dépendance métier ajouté.

`ui/card-inspection.js` réunit désormais modèle de lecture du plateau (uid, statistiques et états actuels), contenu commun main/plateau, placement et événements de consultation. Il reste sans écriture métier ni stockage ; `formationBonus` est réutilisé depuis le moteur. `assets/card-preview.css` porte le cadre partagé et est embarqué par le générateur. `app.js` garde seulement l'activation/fermeture et les actions du jeu ; les clones de combat sont inertes. Toujours 26 modules et 18 portraits.

## Pose sur trois cases — PR nº 20

`engine/board.js` définit `deploymentColumns`, `validDeploymentColumn` et `freeDeploymentColumn` d’après le tableau réel (trois cases pour dix colonnes, une pour les anciens 3×5). `battle.js` valide la colonne optionnelle avant toute consommation, invoque exactement sur cette case et réutilise le hook d’entrée des pièges. L’appel sans colonne garde l’entrée historique. `ai.js` choisit une place libre dans la zone miroir ; le robot partagé `scripts/lib/battle_runner.mjs` emploie la même règle. Les sorts restent ciblés par ligne.

`battle-view.js` rend les trois cibles de pose et transmet `data-col` à `app.js`. Le contrôleur d’aperçu ne contient plus d’état épinglé ; pointerdown/clic et sélection ferment la fiche et bloquent sa réouverture sur le même élément jusqu’à sa sortie. Focus clavier et survol restent disponibles. Aucun nouveau module, champ de sauvegarde ou mapping graphique.
