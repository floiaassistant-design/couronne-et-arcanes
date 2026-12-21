# Publication de Couronnes & Arcanes sur Sites

## Livraison de l’export hors ligne

Le paquet couronnes-web du push main validé contient dist/JOUER.html.
Vérifier le commit, l’arbre et les deux empreintes du reçu comme indiqué ci-dessous.
Extraire et fournir JOUER.html séparément au propriétaire à chaque livraison.
Consigner son empreinte et le lien du run dans le bilan. Le miroir modulaire
Sites conserve sa règle d’omission du gros fichier. Ne pas annoncer une URL
HTTP pour l’export absent du miroir. Après expiration du paquet, recréer
l’export au commit exact et vérifier son empreinte avant de le remettre.
Les liens vers des exports Git datés plus bas concernent les anciennes versions.

## Diffusion du 14 décembre 2026

Le [jeu public](https://couronnes-arcanes-jeu.flo-ia-assistant.chatgpt.site) a reçu le [duo de l’Aube en version 55](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/155), puis les [Voiles de l’Ombre en version 56](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/156). Le Milicien conserve son entaille.

La version 56 correspond au commit `c435e723d61c384251ce8535f52ee6808d7cceaa`. Les [tests du même arbre](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49289777377) et le [paquet de main](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49350818523) ont réussi. Les 324 fichiers du jeu correspondent au paquet dans le commit Sites et dans l’archive. Après déploiement, les contrôles sans cache ont confirmé les six images, le module et la feuille de style. Seul le script de protection ajouté par l’hébergeur distingue la page publique de la source.

L’[export hors ligne](https://github.com/floiaassistant-design/couronne-et-arcanes/blob/c435e723d61c384251ce8535f52ee6808d7cceaa/JOUER.html) reste sur GitHub en raison de sa taille. Son empreinte SHA-256 est `135dcc24261155d5516b4ac53cf40ad311cb67bf9619ab681fbdbad81b390e4e`.

## Diffusion du 13 décembre 2026

Le [jeu public](https://couronnes-arcanes-jeu.flo-ia-assistant.chatgpt.site) a reçu deux mises à jour successives. Les deux déploiements ont réussi et l’audience est restée publique.

| Version | Contenu | Commit sur main | Tests du même arbre | Paquet de main |
| --- | --- | --- | --- | --- |
| 52 | Entailles de l’Ombre et protecteurs | [9ca4a0c](https://github.com/floiaassistant-design/couronne-et-arcanes/commit/9ca4a0cfb875b7e915d9eeee9bebeb2af2d24fa5) | [Tests](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49099579952) | [Assemblage](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49127485461) |
| 53 | Croissants orientés vers la cible | [4b7004f](https://github.com/floiaassistant-design/couronne-et-arcanes/commit/4b7004f1e9e25d0e6ccb80eef32c3ddaa463a85f) | [Tests](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49125055873) | [Assemblage](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/49127975511) |

Pour chaque version, les 310 fichiers web ont été comparés au paquet GitHub dans le commit Sites et dans l’archive. Les contrôles HTTP sans cache des fichiers modifiés ont confirmé les octets du jeu. Seul le script ajouté par Cloudflare distingue la page d’entrée publique du fichier source.

Le [fichier hors ligne de la version 53](https://github.com/floiaassistant-design/couronne-et-arcanes/blob/4b7004f1e9e25d0e6ccb80eef32c3ddaa463a85f/JOUER.html) reste sur GitHub en raison de la limite de taille du dépôt Sites. Son empreinte SHA-256 est `f7429306632723abaf053214e459d082f655ea2a377cd1a54882227ecbdbf0fb`.

## Historique du 25 octobre 2026

**Sites version 8** après la fusion autorisée de la [PR nº 48](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/48) le 25 octobre 2026. L'automatisation Sites a confirmé la publication du commit `1810b1518bc0e8d668ed11bc55042ae5161ae94e`, la correspondance exacte de `index.html` et des trois fichiers modifiés avec le paquet GitHub, ainsi que l'audience publique inchangée. La version 7 après la PR nº 45 (déploiement `appgdep_6adcf79b58a88191a148fcf5539a926c`) et les preuves de Concorde version 5 ci-dessous sont historiques.

Le propriétaire a choisi Sites le 23 octobre 2026.
Jeu publié : https://couronnes-arcanes-jeu.flo-ia-assistant.chatgpt.site
Site existant : `appgprj_6adb64bffce88191bb77cdb42fd9fc73`.
Conserver cet identifiant et l’audience renvoyée par le Site natif lors de la
publication. Le 24 octobre 2026, elle est publique ; l’ancienne mention privée
ne doit pas déclencher de changement d’accès.

## Suivi du 25 octobre 2026 — quota et reprise

La [relance du paquet de la PR nº 49 fusionnée](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40135240903) a encore échoué au téléversement avec le message de quota GitHub Actions ; les tests sur son commit `main` sont terminés avec succès. Après fusion de la [PR nº 51](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/51), [l'assemblage du nouveau main](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40163653915) a rencontré le même refus. Les [tests de ce nouveau main](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40163653903) étaient encore en cours au dernier relevé. Ne pas affirmer qu'un nouveau paquet a été archivé ni qu'une nouvelle publication Sites a été effectuée. Suivre la règle `AGENTS.md` de non-surveillance active de la CI ; revenir examiner les résultats sur demande.

## Conservation des archives CI — PR nº 49 fusionnée (24 octobre 2026)

Les archives GitHub Actions ont atteint environ **10,2 Go pour 259 copies** au 24 octobre 2026, bloquant leurs téléversements. Leur nettoyage n'affecte **ni le code GitHub, ni les images validées des dépôts, ni les sauvegardes**. Un audit temporaire distinct a **supprimé 250 archives obsolètes** et conservé **9 références** (399,5 Mo restant selon l’API), sans modification du code ou des sauvegardes. Le workflow temporaire de nettoyage a été retiré de sa branche après exécution.

**Contrat CI intégré à `main` par la PR nº 49 :** la suite complète (tests, parité, navigateur, builds) continue à chaque PR de code et à chaque push `main`. Seul le **stockage** change : les captures de PR ne sont conservées que si le job échoue ou si la PR porte le label `captures-ci` (réexécuter la CI après l'ajout de ce label). Leur durée de conservation est de **2 jours**, sans joindre une seconde copie de `JOUER.html`. Le paquet `couronnes-web` continue à être **construit et validé** pour les PR, mais n'est **archivé que sur main**, avec une conservation de **7 jours**, en cohérence avec l'interdiction de publier une branche non fusionnée.

**Avant toute publication Sites :** vérifier comme auparavant le **commit réellement intégré à main**, les contrôles correspondants et le paquet exact conservé pour ce main. Un paquet expiré nécessite une nouvelle génération vérifiée ; ne jamais publier l'archive d'une PR. Les screenshots ne sont pas des sources de code ; leur absence après une CI réussie ne dispense pas d'examiner visuellement l'interface lors des changements concernés.

**Intégration confirmée** : [PR nº 49](https://github.com/floiaassistant-design/couronne-et-arcanes/pull/49), fusion autorisée dans `main` au commit `170e9c9a898821dfe27945d18ef0617a79e6cf94`, arbre Git identique au commit testé. Les deux CI sur l'arbre approuvé ont réussi. Le premier [assemblage web sur main](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40135240903) a bien généré le paquet, mais le **téléversement demeure bloqué par le quota GitHub Actions non encore recalculé** ; la nouvelle publication Sites n'est donc **pas revendiquée**. Les détails historiques ci-dessous demeurent des repères d'exécution.

## Une seule source de développement

GitHub `floiaassistant-design/couronne-et-arcanes`, branche `main`, reste
l'unique source du jeu. Le dépôt de sources natif Sites contient seulement une
copie de diffusion compilée. Ne jamais y développer le moteur ou les images.

`scripts/build_web.mjs` réutilise le compilateur autonome et ses contrôles
d'images. Il refuse un export suivi dans Git ou deux générations différentes. Il assemble dist
depuis les fichiers existants, sans modifier règles, IA ou sauvegardes.
L'entrée modulaire et l'export hors ligne utilisent donc les mêmes sources.
`dist/JOUER.html` est la copie exacte de l'unique export téléchargeable dans
le paquet canonique. Le miroir Sites peut omettre ce seul fichier lorsque sa
taille dépasse la limite des objets du dépôt natif ; voir le bilan ci-dessous.

Les scripts, tests, documents et reçus JSON ne sont pas distribués dans dist.
Si un futur rendu consomme du JSON, adapter explicitement ce contrat et celui
du générateur autonome. Aucun cache applicatif ni service worker n'est ajouté.

## Paquet de CI et provenance

Le workflow `Assemblage web` s'exécute sur les PR et les push vers main,
avec `contents: read`, sans secret ni publication. Après assemblage,
`scripts/package_web_artifact.mjs` crée `.openai/canonical-build.json`
et `/tmp/couronnes-web.tar.gz`. L'artifact GitHub `couronnes-web` conserve
cette archive pendant **7 jours sur main uniquement**. Le reçu généré est exclu de Git.

Le reçu identifie le dépôt, le commit source, son arbre Git, le SHA-256 de
JOUER et celui de tous les fichiers distribués. Pour `web_sha256`, trier les
noms relatifs POSIX, former `nom + U+0000 + sha256(octets)` pour chaque fichier,
joindre par un saut de ligne sans saut final, puis calculer le SHA-256 UTF-8.

La préparation du paquet ne remplace pas le workflow complet
`Tests Couronnes et Arcanes`. Une optimisation de CI a été intégrée :
seules les PR modifiant exclusivement du Markdown à la racine ou dans `docs/`
passent en contrôle allégé, sans produire de paquet pour cette PR.
Le **push vers main reste intégral** pour les deux workflows et son paquet
avec reçu, y compris après une fusion documentaire ; le déclencheur Sites
n'est pas modifié. Cette politique est **intégrée depuis la PR nº 47** (24 octobre 2026).
Avant publication, les deux workflows doivent avoir réussi pour un arbre Git
identique à celui du main visé. Une CI de PR
fusionnée peut être réutilisée si l'arbre correspond exactement. Consulter
la CI existante avant toute relance ; attendre un contrôle en cours.

## Déclenchement après fusion

Au 13 décembre 2026, l’automatisation « Publication Couronnes sur Sites » est désactivée. Les publications ci-dessus ont suivi manuellement les instructions de `.openai/update-from-github.md` dans le dépôt du Site. Vérifier de nouveau son état avant chaque diffusion pour éviter deux publications concurrentes.

La procédure ne concerne que les fusions dans main. Elle ouvre le même Site avec une nouvelle autorisation.
Elle télécharge le paquet vérifié, valide les chemins d'extraction, son reçu,
l'arbre via GitHub et les empreintes. Si le contenu web est déjà identique,
elle évite une nouvelle publication. Sinon elle remplace uniquement dist et
le reçu, relit main pour éviter de publier une version dépassée, puis pousse
et publie les mêmes sources par le flux natif Sites. Elle conserve l'audience
et ne fusionne jamais de PR. Un paquet expiré, une CI rouge ou un accès perdu
bloquent la publication et doivent être signalés.

Le workflow d’assemblage est désormais installé sur main. Le déclenchement
automatique après la fusion de la PR nº 42 et sa publication de bout en bout
ont été observés avec succès le 24 octobre 2026 ; les preuves suivent.

## Publication Concorde réellement vérifiée — 24 octobre 2026

- Fusion autorisée de la PR nº 42 : main
  `ea1e18c49bcfd291a664dacdf95b4bb5c847af89`, arbre
  `6ca0680d09f3e560059d10420ed77014c4951619`.
- [CI complète réussie](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40077509046)
  et [assemblage web réussi](https://github.com/floiaassistant-design/couronne-et-arcanes/actions/runs/40077509054),
  réutilisés après vérification de l’arbre identique au main.
- Artifact `couronnes-web` nº `12553797625`, ZIP vérifié, chemins et reçu
  contrôlés, 148 fichiers canoniques comparés aux sources. SHA-256 du ZIP :
  `9cb206d37ba44a429aa43764c75fc2c764d7e5d22a51a9d2b613dea9bec7b381`.
- Automatisation existante déclenchée à 09:01:24 UTC et achevée à 09:07:05 UTC,
  sans seconde publication manuelle concurrente.
- Sites version 5, commit de diffusion
  `64f8a1c9e1760d25a5820b5ad5da92f00046e57d`, déploiement
  `appgdep_6adc74e226408191a465f3690ac2a758`, état terminal `succeeded`
  constaté à 09:05:46 UTC. Même URL, audience publique conservée.
- Les 147 fichiers web du commit réellement poussé sont identiques au paquet
  canonique. Téléchargement HTTP sans cache et comparaison exacte des 14 fichiers
  nouveaux ou modifiés : index, les sept modules concernés, card-arena.css et
  les cinq feuilles de styles sous styles/.

Le paquet canonique conserve l’export JOUER exact de 34 443 281 octets.
Le dépôt natif Sites refuse cet objet trop gros : seul `JOUER.html` est omis
du miroir web ; le fichier GitHub et son unique version hors ligne sont conservés.
Le reçu natif déclare `distribution: web-modular`, `omitted_files: [JOUER.html]`,
la raison de l’omission, l’arbre source et les empreintes suivantes :

| Empreinte SHA-256 | Valeur |
| --- | --- |
| Export hors ligne | `30dd5831479d0890ab858b623ba79af4ae394661169c44cdd177334a0320e0e8` |
| Web canonique, avec JOUER | `8527a8affffe940a05b064d0b59c68eadff130333b032b14cebcff7638ac5fda` |
| Web diffusé, sans JOUER | `a19ed142d2caf42924d805fc5b60f534a7f1df269df6425f1c2cfa094a93520f` |

Cette preuve concerne cette version exacte. Une future fusion demande de
nouveau les contrôles du commit, de l’archive réellement publiée et des fichiers
servis ; ne pas déduire sa publication d’une CI ou d’un ancien déploiement.

## Historique — publication initiale réellement vérifiée

La version 1 du Site a été publiée avec succès depuis main
`ef675bbaed3e1154cd52920cc9f74b4b6345d4b7`, arbre
`7d7760a7874e99ebd57ec9ca87587b7da12ce1a9` : PR 35, 36 et 37 intégrées.
La CI complète existante réussie et son arbre identique ont été consultés.
Le paquet compte 104 fichiers identiques aux sources, 34 modules et 42 cartes
WebP approuvées. SHA-256 de JOUER :
`3c6afd58b0b4c2a9562b9cf0a12665bbd71debf7bae2821524f055db2bc34bdf`.

Une nouvelle session avec une autorisation fraîche a relu les sources Sites,
les instructions et le reçu, puis confirmé l'empreinte des 104 fichiers.
L'aperçu géré Sites ouvre l'accueil et lance la première bataille. Cette
vérification manuelle ne prouve pas encore l'exécution future de la tâche.

## Travail parallèle et sauvegardes

Cette PR ne modifie ni src, styles, images, package.json, ni les tests du jeu.
Elle peut avancer pendant une autre PR. Réconcilier les notes état/journal si
elles se chevauchent et relire le dernier main avant toute fusion.
Chaque PR exige toujours un accord spécifique ; aucun auto-merge.

Le stockage navigateur appartient au domaine du Site. Utiliser l'export/import
du Guide pour transférer une partie depuis le fichier hors ligne. Cette
publication n'ajoute ni compte joueur ni sauvegarde cloud.
