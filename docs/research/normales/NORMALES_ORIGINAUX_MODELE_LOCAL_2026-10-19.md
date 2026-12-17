# Conservation des originaux — résultat du modèle local

**19 tests locaux passent**, avec 36 points de coupure simulés. Le modèle
reconnaît un déplacement déjà effectué sans le rejouer, refuse les copies au
contenu identique et conserve les états ambigus pour examen. Il confirme aussi
une limite décisive : **les déplacements seuls ne rendent pas une sauvegarde
indépendante restaurable si un original est perdu ou altéré**.

La conservation des originaux n’est donc **pas admise comme remplacement complet
de la protection des données Android**. Aucun pilote téléphone ne sera préparé
à partir de ce seul résultat. Aucun accès A53, APK, commande native ou déplacement
de vrai fichier n’a eu lieu dans ce lot.

## Portée exacte

Le prototype manipule des dictionnaires en mémoire. Les noms `ce`, `de` et
`external` désignent trois espaces abstraits ; aucun chemin Android n’est
accepté. Chaque arbre synthétique comporte des identités d’objet, une identité
de montage, des dossiers vides et un dossier inconnu avec un fichier, son contenu,
UID/GID, mode, date et label **synthétique**. Les identités ne sont pas des numéros
d’inode lus sur un vrai système.

Un checkpoint sérialisé conserve l’état attendu. Un journal de modèle relie par
empreintes intentions, accusés et reçu final. Il est transféré comme texte JSON
à une nouvelle instance du contrôleur pour les cas de reprise. Les empreintes
détectent les changements testés ; elles ne constituent ni une authentification
contre un attaquant ni une preuve de durabilité disque.

Le parcours comporte douze renommages abstraits : mettre les trois originaux
de côté, rendre les trois candidats visibles, conserver ces candidats puis
remettre les trois originaux. Une exclusion simulée fraîche est exigée au retour,
distincte de celle du départ. Il n’existe pas de transaction globale entre racines.

Les dates des parents, leurs changements réels, les permissions Android,
le système de fichiers, les montages et les politiques SELinux ne sont pas
qualifiés. Le modèle traite seulement certains champs stables des parents.
Le contenu candidat est figé : une dérive pendant un essai provoque un refus.
Les écritures normales d’une vraie application et leur conservation ne sont
pas raccordées à ce prototype. Ce n’est donc pas un exécuteur complet d’essai.

## Résultats des interruptions

| Point de coupure injecté                   | Nombre | Décision du nouveau contrôleur                                                                     |
| ------------------------------------------ | -----: | -------------------------------------------------------------------------------------------------- |
| Intention inscrite, mouvement non effectué |     12 | Refus de rejouer ; état conservé, aucune commande supplémentaire                                   |
| Mouvement effectué, accusé absent          |     12 | Reconnaissance exacte de l’état après mouvement, inscription de l’accusé sans refaire ce mouvement |
| Accusé inscrit, réponse perdue             |     12 | Reprise à l’étape suivante, sans duplication                                                       |

Les 24 parcours repris atteignent le retour de modèle avec exactement douze
appels de renommage, une seule fois chacun. Dans les douze parcours retenus,
les identités originales restent présentes et aucun mouvement ambigu n’est
réémis. Ces coupures sont des exceptions injectées en mémoire : aucun vrai
processus, redémarrage système, arrêt brutal ou incident électrique n’est testé.

Les autres contrôles couvrent notamment :

- écrivain, descripteur ouvert ou IO encore actif, témoin périmé, mauvais
  démarrage ou mauvaise phase ; refus avant mutation ;
- collision apparue après l’intention, changement de montage et primitive
  inconnue ; aucun écrasement ou repli par copie ;
- primitive défectueuse qui substitue une copie identique ; différence
  d’identité détectée après son unique appel, sans retour automatique ;
- modifications du contenu, UID/GID, mode, date, label ou identité d’entrée,
  omission d’un fichier inconnu, dérive de parent ou de namespace ; refus ;
- erreur de journal avant mouvement, après mouvement ou après retour visible ;
  aucun succès déclaré sans reçu final ;
- checkpoint ou journal altéré, doublon, désordre, troncature, type d’étape
  incorrect, lien ou parent omis ; refus ;
- original perdu : ni son absence ni une copie de même contenu avec de nouvelles
  identités ne permettent de poursuivre le retour par renommage.

Un état partiel peut rester visible après erreur. Aucun rollback implicite
n’est tenté. Une fin déjà inscrite exige une réconciliation explicite avec une
nouvelle exclusion simulée ; l’ancienne réussite ne couvre pas un nouvel auteur.

## Décision et suite

Le résultat positif porte sur les transitions et refus **du modèle**. Tous les
rapports, y compris le parcours nominal, gardent faux : admission native,
restauration Android, exclusion globale réelle, métadonnées des parents,
retour indépendant, état complet d’application restauré, autorisation
d’installation et performance.

La piste peut aider à conserver des originaux pendant un parcours nominal ;
elle ne résout pas le contrat complet de retour et ne justifie pas une nouvelle
campagne de déplacements sur l’A53. Il faut fermer cette branche comme solution
autonome plutôt que prolonger les tests de renommage.

La prochaine décision locale est de cadrer un **environnement d’essai distinct
sans données existantes à restaurer**, et d’en vérifier l’identité, le jeu de
données reproductible, la représentativité et le coût disque. Aucun nouveau
paquet, effacement ou installation n’est décidé ici. À défaut d’un tel périmètre
ou d’une restauration indépendante réellement qualifiée, la comparaison native
reste suspendue.

Les anciens contrôleurs, 225 tests et essais consommés ne sont pas modifiés ou
relancés. Un premier passage de 18 tests est conservé ; le dix-neuvième ajoute
explicitement la perte d’un original. Le dernier passage de 19 tests est vert.
Le banc interdit fichiers réels, processus et réseau pendant ces tests.
Aucun gain moteur ou RAM n’est déduit ; Three.js, 5,6 ms > 5 ms et flat-cache
négatif restent inchangés.

## Preuves

Racine : `outputs/progressive-terrain/normal-original-tree-model-local-2026-10-19/`.
Sources : `model.py`, `test_model.py`, `run_tests.py`. Lire `quality-final.json`
(39 scénarios indexés, dont 36 coupures), `tests-final.log`, `quality.json`
et `tests.log` pour le premier passage, `review.json` et `HANDOFF.md`.
Les sources initiales des tests sont conservées séparément et épinglées.

Contrat de départ : [revue locale](NORMALES_CONTRAT_RETOUR_REVU_2026-10-19.md).
Preuves légères archivées, aucun APK copié, produit/cinq espaces/travaux étrangers
préservés. Commit local, sans push.
