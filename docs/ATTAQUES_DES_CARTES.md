# Animations des attaques de cartes

Les événements d’attaque des deux camps pilotent quatre images indépendantes.
Les attaquants et les cibles viennent de l’étape de combat. Une interception
affiche l’impact sur le garde, et une frappe de zone affiche un impact sur
chaque carte blessée. La charge et la riposte restent nommées dans le bandeau.

| Événement | Visuel | Déroulé à ×1 |
| --- | --- | --- |
| Mêlée | Arc d’acier, léger mouvement de la carte | Armement, coup au contact, retour de la carte |
| Tir | Projectile physique orienté vers la cible | Départ et arrivée en 420 ms |
| Attaque magique | Projectile arcanique orienté vers la cible | Départ et arrivée en 420 ms |
| Impact | Éclat peint et brève réaction | Départ à 420 ms avec les nombres de dégâts, puis fondu de 280 ms |

Les croissants de mêlée présentent leur bord bombé à la cible et leur creux à l’attaquant. Chaque entaille inclinée pivote autour de son centre pour suivre la ligne de frappe dans les deux camps. La Lame de feu utilise déjà cette orientation.

Au bord du plateau mobile, un projectile peut entrer par le côté visible.
L’orientation utilise les positions réelles, y compris pour le camp adverse
et les interceptions en diagonale. Le défilement, les nombres, le journal
et les effets de bouclier restent disponibles. ×2, Passer et mouvement réduit
réutilisent les commandes du lecteur.

## Tirs du Hibou et du Canon

Le Hibou du Crépuscule projette une plume. Le Canon des Terres Rouges tire un
boulet et une bouffée de poudre apparaît près de sa carte. Les deux
projectiles réutilisent la trajectoire du tir physique et son éclat de contact.
Ils arrivent à 420 ms sur la cible calculée pour chacun des deux camps.
Le [reçu v01](approvals/tirs-physiques-v01.json) identifie les deux nouveaux
calques WebP utilisés sur le web et embarqués dans le jeu hors ligne.

## Tir étoilé et présages

L’Oracle des Astres lance une comète bleue qui éclate en cristaux. La Voyante
des Étoiles projette une constellation dorée qui se disperse sur la cible.
Le [lot Constellations](approvals/constellations-v01.json) fournit ces deux
tirs et leurs impacts ainsi que les deux phases de la faille du Marcheur. Lorsque l’une de leurs évolutions applique
un présage, une étoile apparaît brièvement sur l’unité marquée. L’animation
suit l’événement du moteur, y compris si un gardien intercepte le tir.
Le bandeau indique le nom de la capacité déclenchée.

Le [reçu v01](approvals/tirs-et-presages-v01.json) identifie la marque conservée. Le navigateur vérifie le tir et la marque dans les deux camps. Il
vérifie aussi le tir seul au rang natif et pendant la recharge du présage.

## Tir spectral de la Banshee

La Banshee des Voiles projette un visage spectral turquoise depuis sa carte. Le tir
rejoint la cible calculée à 420 ms, avec l’éclat de contact synchronisé aux
dégâts. Une brume circulaire apparaît ensuite sur chaque unité qui reçoit le
malus du Cri d’effroi (Divine) ou du Hurlement (Éveillée). Une cible qui
conserve un malus plus fort ne reçoit pas cette marque. Si le pouvoir est
indisponible ou que la cible tombe au contact, seul le tir joue.

Le [reçu v01](approvals/tir-spectral-v01.json) conserve la marque de Harcèlement et la trace de l’ancien projectile. Le parcours
navigateur vérifie les deux camps, les rangs, le Hurlement à deux cibles,
un malus plus fort, le Silence, la recharge et le coup fatal.

## Protections peintes

Sanctuaire, le Mur des Serments et la Bénédiction du refuge partagent une
coque de lumière. Elle se dessine autour du souverain pour Sanctuaire, ou
autour de chaque carte qui gagne de la barrière. Si le souverain est hors champ,
l’effet rejoint son indicateur de vie. Le montant affiché et la coque
commencent au même instant. Une protection déjà au plafond ne déclenche
aucune coque.

Le [reçu v01](approvals/protections-peintes-v01.json) identifie le calque
commun. Le parcours de ciblage vérifie l’effet sur le souverain, sur les
alliés protégés et son absence lorsque le gain est nul.

## Soins peints

Souffle vital, Lumière de concorde et Pacte vital partagent un halo ascendant.
Il est vert pour Souffle vital, doré pour Lumière de concorde et rouge feutré
pour Pacte vital. Seuls les bénéficiaires d’un gain de PV le reçoivent. Pour la
couronne, le halo se place autour du souverain visible ou sur son indicateur.
Le chiffre de soin apparaît au début de la montée du halo.

Le [reçu v01](approvals/soins-peints-v01.json) identifie le calque commun.
Le ciblage automatisé vérifie la couronne, les alliés effectivement soignés,
le soin partiel, le soin ramené à zéro par un malus et le mouvement réduit.

## Entraves peintes

À partir de l’impact à 420 ms, trois paires de feuilles montent le long de la carte pour Prison de lierre. Deux racines ambrées se referment à ses pieds pour Racines du Monde. Cinq cristaux de Gel astral poussent du centre vers les bords. Ces formes CSS disparaissent à 905 ms à vitesse normale. Elles suivent la vitesse, le saut et le mouvement réduit du lecteur. Le tir de l’Éclaireuse conserve son rendu propre.

Prison de lierre et Racines du Monde partagent un calque végétal. Le lierre
remonte autour de la carte, tandis que les racines se resserrent à sa base.
Gel astral déclenche un éclat de givre au contact. Des cristaux se forment aux
pieds de la cible si le sort augmente sa durée d’immobilisation. Une cible
déjà immobilisée pour la même durée ne reçoit pas de nouvelle entrave peinte.

Le [reçu v01](approvals/entraves-peintes-v01.json) identifie les trois calques.
Le parcours navigateur vérifie la cible, la synchronisation, le mouvement
réduit et le Gel astral sur une cible vaincue ou déjà immobilisée.

## Sceau du Mutisme et Inquisiteur

Un glyphe de brume se ferme sur l’unité qui reçoit un Silence du Sceau du
Mutisme ou de l’Inquisiteur des Brumes. Il suit les cibles calculées par
le moteur, y compris les deux cibles possibles de l’Inquisiteur Éveillé.
L’Inquisiteur utilise une entaille brumeuse au contact. Cette frappe et son
éclat d’impact jouent aussi pendant la recharge de son Silence.

Le [reçu v01](approvals/mutisme-peint-v01.json) conserve le glyphe et la référence de l’ancienne entaille.
Le parcours navigateur vérifie la cible du Sceau, la version Éveillée,
la recharge et le Silence appliqué à l’Inquisiteur lui-même.

## Pièges peints

Le Piège runique dessine un anneau sur la case choisie. Le Trappeur sylvestre
trace une diagonale épineuse en mêlée et laisse une boucle de brindilles sur
la case qu’il arme. Le repère peint et le libellé de camp durent autant que
le piège. Ils reparaissent à la reprise d’un combat et restent lisibles avec
le mouvement réduit.

Quand un ennemi entre sur la case piégée, les runes éclatent ou les brindilles
se resserrent. Le lecteur rapproche les dégâts du déclenchement quand ils se
suivent sur la même case. Les chiffres indiquent les dégâts et protections
calculés par le moteur. Le [reçu v01](approvals/pieges-peints-v01.json) identifie
les trois calques partagés par le web et l’export hors ligne.

## Portails peints

La Faille de Transposition et le Marcheur utilisent le même portail. Le
portail de départ s’ouvre sur la case quittée. La carte disparaît puis
réapparaît à la même colonne sur sa nouvelle ligne. Le second portail se
referme à l’arrivée. Un piège rencontré ensuite se résout sur cette case.

À chaque attaque du Marcheur, un anneau violet entoure la cible réelle.
La faille se referme lorsque le chiffre des dégâts apparaît. L’Écho reste
sur la case d’origine lorsqu’il se forme ou sert à frapper. En mouvement
réduit, le plateau affiche directement l’état résultant. Le [reçu de
téléportation](approvals/portails-peints-v01.json) conserve le portail
de déplacement, distinct de la [faille d’attaque](approvals/constellations-v01.json).

## Renforts peints

Une onde monte le long des alliés dont l’attaque augmente. Elle est dorée
pour Cri des anciens et bleue pour Ralliement royal. Le texte du gain suit
le même délai que l’onde. Si Ralliement royal prolonge un bonus déjà actif
sur une carte, le déroulé annonce « Ralliement prolongé » pour cette carte.

Le [reçu v01](approvals/ralliements-peints-v01.json) identifie le calque
commun aux deux teintes dans le web et l’export hors ligne.

## Orage runique et Éclairs d’Obsidienne

À vitesse normale, un cercle runique bleu apparaît à 200 ms au pied de chaque
cible de l’Orage et atteint sa taille nominale à 420 ms. Pour les Éclairs
d’Obsidienne, quatre fragments violets par cible jaillissent à 420 ms et
retombent en éventail. Les formes sont dessinées en CSS. Elles complètent
les images peintes, sans nouvelle ressource ni cible supplémentaire.

Le premier éclair peint descend sur la première cible, puis se propage le
long de la ligne dans l’ordre des impacts du moteur. Un éclat runique bleu
se forme au pied des cibles de l’Orage. Les Éclairs d’Obsidienne projettent
des fragments sombres traversés par la foudre violette. Les dégâts et la
protection absorbée s’affichent au même instant, y compris si une unité tombe.

Le [reçu v01](approvals/orages-peints-v01.json) identifie les trois calques
WebP. Le même éclair reçoit une teinte violette pour les Éclairs d’Obsidienne.
Le lecteur cadre les cibles lorsque leur écart tient dans le plateau visible.
En mouvement réduit, le plateau affiche le résultat immédiatement.

## Arc des éclairs

Une étincelle suit la pointe de chaque éclair pendant 90 ms puis se dissipe
sur place. Le départ du rebond coïncide avec l’arrivée sur la première carte.
Sans deuxième cible, une seule étincelle apparaît. Comme les sceaux et les
fragments, elle suit la vitesse, disparaît au saut et reste absente en
mouvement réduit. La reprise n’a aucun effet visuel à restaurer.

Un éclair turquoise part du côté du lanceur vers le premier ennemi touché.
Il rebondit une seule fois si une deuxième cible est touchée. Avec deux cibles,
le premier impact et ses chiffres arrivent à 330 ms, puis le second à 420 ms
à vitesse ×1. Avec une cible, l’impact arrive à 420 ms. Le moteur fournit
les cibles et les dégâts, y compris la barrière absorbée.

L’effet réutilise le [calque de foudre et l’onde runique](approvals/orages-peints-v01.json)
avec une teinte turquoise. Le ciblage navigateur couvre une et deux cibles,
un coup fatal, une barrière et une troisième unité hors de portée du rebond.

## Ondes d’impact

L’Élémentaire azuré et l’Archiliche de Minuit utilisent la même onde peinte,
respectivement bleue et pourpre. Elle s’ouvre sur le premier impact et se
rejoue sur chaque cible secondaire dont les PV ou la protection ont baissé.
Les cibles éloignées par une case vide ne reçoivent aucun effet. Une réaction
intermédiaire peut séparer les deux impacts dans la lecture, tout en
conservant leur couleur et l’apparition des nombres au même moment que l’onde.

Le [reçu](approvals/ondes-impact-peintes-v01.json) décrit le WebP transparent
448 × 224 et son PNG source. Le même export est embarqué dans JOUER.html.
Le lecteur commun prend en charge la vitesse, le passage et le mouvement réduit.

## Griffure du Dragon et poudre du Sapeur

Le Dragon des Sept Cieux réutilise la griffure au contact avec une lueur
turquoise. Son souffle se dessine sur les cibles touchées par l’Impact de
zone. Le Sapeur gobelin s’avance brièvement avant l’éclat de poudre sur la
cible principale. Les impacts secondaires reprennent l’éclat en plus petit.
Les numéros de dégâts et de protection s’affichent au contact à 420 ms en ×1.
Une case vide interrompt la propagation. Les reculs et les pouvoirs de
rareté suivent leurs animations et conditions existantes.

Les [deux visuels peints](approvals/dragon-sapeur-impacts-v01.json) sont
vérifiés par empreinte et embarqués à l’identique dans JOUER.html.

## Frappes de la Forge

Le Colosse de braise conserve sa [gerbe de métal incandescent](approvals/frappes-de-forge-v01.json). L’ancien éclat de l’Ingénieure reste documenté dans ce reçu.

Les [six dessins du lot Étincelles](approvals/etincelles-v01.json) associent chaque geste à son impact, au moment des dégâts à 420 ms en ×1 sur le web et hors ligne.

- Le Marteau des Monts commence sa frappe 280 ms avant le contact. La roche éclate même sans recul. La poussière du déplacement ne se joue que si le recul a lieu.
- L’Ingénieure d’acier émet un arc électrique bleu 153 ms avant le contact. La décharge et les éclats de rouage restent visibles même si le renfort est au plafond.
- L’Alchimiste des Braises lance sa fiole en cloche pendant 320 ms. Le liquide éclabousse la cible touchée.

La pulsation de renfort se joue sur la carte qui gagne réellement de l’attaque.
Le chiffre d’ATQ affiche la nouvelle valeur à la fin de l’effet. Si l’allié est
déjà au plafond, la pulsation ne se déclenche pas.

## Bâtons et soins de l’Aube

La [Sœur de l’Aurore et le Prieur solaire](approvals/batons-de-aube-v01.json)
utilisent deux frappes peintes au bâton. Le premier geste est ivoire et plus
court. Le second laisse un éclair ambré. Le halo commun se joue sur les
cartes qui récupèrent des PV. Si le soin du Prieur augmente aussi la barrière,
la coque se forme sur le même bénéficiaire après l’apparition du halo.

## Gardiens de bois et de pierre

Le Gardien des Racines et le Veilleur du tombeau ont leurs propres matières
de contact et réutilisent l’écu commun quand ils interceptent une frappe.
Le contrat des [gardiens de bois et de pierre](GESTES_DE_GARDE.md#gardiens-de-bois-et-de-pierre)
précise le rendu et la Riposte du Gardien.

## Patte et griffes

L’Ours des Roches frappe d’un large coup de patte qui soulève de la poussière.
La patte s’illumine lorsque la Fureur est consommée sur une frappe positive.
L’Ombre vorace laisse des griffures violettes et allonge son bond en Charge.
Les dégâts, la poussière et l’éclat de contact se rencontrent à 420 ms en ×1.
Les [deux visuels peints](approvals/patte-et-griffes-v01.json) sont embarqués
dans la distribution web et l’export hors ligne.

## Bois, serres et ailes

Le Cerf astral heurte la cible avec ses bois et le Griffon du Zénith la
lacère avec ses serres. L’élan s’accentue lorsque le moteur calcule la Charge.
La coque existante apparaît sur chaque carte qui gagne une barrière après la
Charge du Cerf. Une carte déjà au plafond conserve sa barrière actuelle.

Le Griffon déploie ses ailes pendant le franchissement d’un allié, puis
se pose sur sa case d’arrivée. La traversée ordinaire garde son déplacement.
Les [trois visuels peints](approvals/bois-serres-ailes-v01.json) sont embarqués
dans la distribution web et l’export hors ligne.

## Faux et volutes de poison

L’Alchimiste des Braises brise une fiole cuivrée au contact et
le Faucheur de fièvre porte une entaille de faux dans le sens de sa frappe.
La [volute peinte](approvals/volutes-et-faux-v01.json) se lève au contact sur
la cible réellement empoisonnée. Elle prend une teinte ambrée pour l’Alchimiste.
Quand sa Catalyse consomme le poison, seule l’éclaboussure accompagne les dégâts.
La Contagion du Faucheur emploie la même volute verte sur le destinataire
du poison transmis, au moment où le moteur signale la transmission.

## Tir et estoc sylvestres

La flèche de l’Éclaireuse sylvestre suit la trajectoire des tirs physiques.
Une petite pousse entoure la cible quand la flèche applique l’Entrave. Le
Traqueur d’épines reprend le geste d’estoc avec une teinte verte. Sa pointe
empoisonnée se pose sur la cible vivante lorsqu’il lui applique le poison.
Les deux accents suivent le contact des dégâts à 420 ms en ×1.

La [flèche et la pointe](approvals/tir-et-estoc-sylvestres-v01.json) sont
embarquées à l’identique en ligne et hors ligne.

## Ondes et soins de la Sylve

La Dryade luminescente envoie une spirale de pétales vers sa cible. Les racines dorées de l’Archidruide Feuillage montent au pied de la carte adverse. Le Trappeur sylvestre frappe avec une ronce et des éclats verts. Les [six dessins](approvals/floraison-v01.json) représentent trois coups, chacun avec son propre impact à 420 ms à vitesse normale.

L’[onde de feuillage](approvals/onde-feuillage-v01.json) reste réservée à la purification. Un halo
entoure les unités qui récupèrent des PV. La régénération de la Dryade utilise
une pulsation plus courte quand le soin différé s’applique.

Les feuilles de la purification se dissipent sur la carte dont le poison ou
l’entrave de déplacement a été retiré pendant le soin de l’Archidruide. La
lecture et l’export hors ligne emploient les mêmes textures.

## Préparation du pisteur

Chaque carte piochée monte dans la main, avec une lueur ambrée sur son bord
inférieur. Les lueurs durent 620 ms à ×1, avec 115 ms entre les deux départs.
Une seule lueur se joue quand la main atteint son plafond avec la première carte.
En mouvement réduit, les cartes apparaissent directement avec leur délai réel.
Le [reçu du Pisteur](approvals/preparation-pisteur-v01.json) identifie l’image
transparente embarquée avec les mêmes octets sur le web et hors ligne.

## Sources et distributions

Le [Rayon des Couronnes et la Flèche de rupture](TIRS_DE_SORTS_PEINTS.md)
montrent deux effets peints. Le faisceau doré descend d’une couronne lumineuse
sur la cible, jusqu’au souverain adverse si la ligne est libre. La flèche d’acier
vise la première unité ennemie et son impact souligne la perforation.

Le [reçu des attaques de base](approvals/attaques-des-cartes-v01.json) identifie les quatre
origines, leurs prompts et leurs empreintes. Les WebP transparents sont
enregistrés dans `assets/combat-effects/unit-attacks-v01/` et référencés dans
`styles/battle/card-attacks.css`. Le builder vérifie ces quatre exports
(~128 Kio) et les embarque dans `JOUER.html`. La Lame de feu utilise toujours
ses quatre couches.

## Observer en jeu

En campagne ou au Laboratoire, déployer un Milicien, une Arbalétrière ou un Feu
follet. Terminer le tour quand une cible est à portée et regarder le projectile
ou l’arc, puis l’impact. Le parcours automatisé `tests/browser_combat_fx.py`
vérifie aussi les deux camps, le garde interligne, l’export hors réseau, la
reprise et la désactivation des animations.

## Validation visuelle

Le 4 décembre 2026, le propriétaire a validé le projectile arcanique du Feu
follet et le tir de l’Arbalétrière vus sur le plateau. L’entaille courte du
Milicien, la griffure du Loup et la frappe du Marteau des Monts ont été
validées dans le [premier lot d’animations de contact](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/116).

## Hampe et piston

Le Porte-étendard abat sa bannière rouge et or en arc. Un éclat solaire
marque le contact. Le Mécaniste des Hauts-Fours projette son gantelet à
piston en ligne droite, suivi d’un éclat bleu et cuivre. Les deux gestes
suivent le sens du coup. Chaque impact apparaît sur la cible à 420 ms
à vitesse normale. [Reçu des quatre images](approvals/renforts-v01.json).

La pulsation commune de renfort se joue sur chaque allié dont l’attaque augmente.
Au plafond, aucun halo ne se déclenche. Sans animation ou en mouvement réduit,
les valeurs finales restent visibles. La reprise ne rejoue pas le soutien.

## Entailles de l’Ombre

Les [six images dédiées](approvals/entailles-ombre-v01.json) se jouent
dans les deux sens. À vitesse normale, l’impact rejoint les dégâts à 420 ms.

- Le Guerrier d’ossements trace une entaille ivoire. Le Fracas d’os réutilise la gerbe sur l’attaquant touché.
- Le Chevalier du Tombeau projette une lame rouge. Son geste dure moins longtemps en Charge et en Riposte.
- Le Spectre du Caveau frappe en violet et turquoise. Lorsqu’il franchit un allié, une silhouette accompagne son déplacement.

Les valeurs finales restent visibles en mouvement réduit ou sans animations.
Une reprise après interruption ne rejoue pas le coup.

## Protecteurs de la couronne

Les [six illustrations](approvals/protecteurs-couronne-v01.json) suivent
le sens de la frappe. À vitesse normale, l’impact rejoint les dégâts à 420 ms.

- L’Ange du Bastion dessine un croissant doré suivi d’un éclat de plumes.
- La Luciole des Épineuses laisse un sillage vert qui libère des pétales et des épines.
- Le Marchefer projette un poing de métal et fait jaillir des éclats de forge.

À l’arrivée, le halo commun signale le gain effectif de protection de la
couronne, y compris un gain partiel. Au plafond, il reste absent. En mouvement
réduit ou sans animations, la valeur finale apparaît directement.

## Obsidienne et Azur

- Le Vampire d’Obsidienne frappe de trois griffes. Un filet rouge rejoint sa couronne uniquement si le Vol de vie a rendu des PV.
- L’Esprit de Tempête lance une onde turquoise. Les impacts suivent les victimes de la frappe et de l’Impact de zone. Seule la Foudre transversale émise par le moteur relie deux lignes, y compris si une mort sépare les étapes.
- Le Séraphin d’Azur frappe avec le bord bombé de sa lame. Ses ailes accompagnent le franchissement réel d’un allié. Le halo suit les soins ordinaires et ceux du survol.

Le [reçu du lot](approvals/obsidienne-azur-v01.json) identifie les six images en revue. Les effets suivent la vitesse du lecteur, disparaissent avec Passer et restent désactivés en mouvement réduit. Le plateau affiche alors directement le résultat.

## Duo de l’Aube

Le Paladin solaire arme une large entaille dorée pendant 259 ms. Le bord bombé
avance vers la cible. La Riposte réduit la préparation à 112 ms. Le Capitaine
de l’Aube porte une frappe rectiligne de 138 ms. Une étoile argentée marque
le contact. Les deux gestes utilisent le repère commun de 420 ms à vitesse
normale, y compris depuis le camp adverse.

Le [reçu des quatre dessins](approvals/duo-aube-v01.json) identifie les gestes
et les impacts. Le lecteur conserve les options de vitesse, le passage immédiat
et le résultat sans mouvement. Les règles de Riposte et de renfort sont inchangées.

## Voiles de l’Ombre

Les [six dessins](approvals/voiles-ombre-v01.json) concernent uniquement les attaques de base et leurs contacts. Les deux anciens dessins remplacés restent référencés dans leurs reçus. Le Milicien garde son entaille courte.

- La Banshee des Voiles lance un visage turquoise suivi d’une onde au contact. La tête du projectile suit la ligne du tir.
- La Lame nocturne amorce sa diagonale magenta 145 ms avant le contact. Les éclats noirs correspondent à un seul coup.
- L’Inquisiteur des Brumes arme son croissant violet 230 ms avant le contact, bord bombé vers la cible. La brume d’impact est indépendante du glyphe de Silence.

Les trois impacts commencent avec les dégâts à 420 ms à vitesse normale. Le moteur, les rangs et les sauvegardes restent inchangés.
