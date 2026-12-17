# Retour des données Android : contrat revu après le refus de label

La restauration par TAR avec application explicite des labels est **non admise**
dans le contexte externe Diagnostic testé. Une autre piste est définie pour
étude locale : conserver les arbres originaux et les remettre en place, plutôt
que recréer leurs fichiers. **Cette piste n’est pas encore une solution Android**.
Aucun accès téléphone, APK ou nouvel essai natif dans ce lot documentaire.

## Ce que le résultat permet de décider

Le [contrôle A53](NORMALES_ISOLATION_LABELS_A53_2026-10-19.md) distingue bien
un témoin admis et un refus natif d’application du label, code 1. Le label attendu
du témoin ne qualifie pas une reconstruction arbitraire des données : il concerne
deux entrées synthétiques dans une destination neuve. Aucune généralisation aux
racines CE/DE, aux dossiers inconnus ou aux données existantes n’est admise.

Les critères conservés sont le contenu exact, les noms/types et dossiers vides,
UID/GID, modes, dates et labels. Un lecteur prévu pour un profil synthétique fixe
ne devient pas un lecteur général de données utilisateur. Toute propriété non
couverte reste explicitement inconnue. La sauvegarde doit rester privée et
indépendante ; la méthode de retour doit être vérifiable avant installation.

| Piste                                                      | Décision actuelle                               | Ce qui manque                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Rejouer l’extraction historique ou le cas label            | Fermée, essais consommés                        | Un réessai ne change pas le refus observé                                                               |
| Retirer l’application des labels ou supposer leur héritage | Non admise pour un retour général               | Conservation de toutes les métadonnées et de tous les profils non prouvée                               |
| Copier les données avec le `LocalVault` PC                 | Banc PC déjà utile, aucune substitution Android | Propriétaires, labels et cohérence Android                                                              |
| Conserver les arbres originaux et les remettre en place    | Piste à modéliser localement                    | Primitive native, auteurs arrêtés, topologie des trois racines, reprise et sauvegarde indépendante      |
| Environnement de test dédié sans données existantes        | Autre stratégie possible, non choisie ici       | Périmètre, espace disponible, identité du paquet et représentativité à définir avant toute installation |

## Contraintes de la piste « originaux conservés »

La documentation Linux indique qu’un renommage laisse les descripteurs ouverts
utilisables et refuse le passage entre montages ; `RENAME_NOREPLACE` dépend aussi
du système de fichiers. Un renommage réussi n’arrête donc pas un auteur qui
détient déjà le fichier. Plusieurs mouvements et trois racines n’offrent pas
une transaction globale. [Manuel du projet Linux man-pages](https://man7.org/linux/man-pages/man2/rename.2.html).

Dans le source amont Toybox 0.8.12, `mv` peut passer à une copie sur `EXDEV` ; son
traitement `-n` fait un contrôle préalable d’existence. Le catalogue synthétique
historique contient `mv -T -n` : il ne prouve donc pas une primitive de renommage
sans copie ni remplacement concurrent. Ce constat de source ne qualifie pas
le binaire Samsung exact. [Source Toybox cp/mv](https://github.com/landley/toybox/blob/0.8.12/toys/posix/cp.c).

Les labels Android dépendent de sa politique et de ses contextes d’application.
Une observation PC ou le succès d’un renommage ne prouvera pas leur conservation
effective sur l’A53. Le contrôle final strict reste nécessaire dans chaque
espace. [Documentation SELinux AOSP](https://source.android.com/docs/security/features/selinux/implement).

Le contrat à modéliser impose donc :

1. Une portée exclusivement synthétique et possédée pour le premier modèle ;
   aucun déplacement de racine système ou de données réelles dans ce prototype.
2. L’identité de chaque arbre et de ses fichiers, le montage et les métadonnées
   d’origine, avec contenu et inventaire complets. Une copie au contenu égal
   ne suffit pas à prouver qu’un original a été conservé.
3. Une primitive sans repli de copie, sans écrasement de destination et sans
   traversée de liens. Changement de montage, collision ou support inconnu : refus.
4. Une preuve fraîche d’exclusion des auteurs avant mutation, leur absence
   pendant le retour et une maîtrise des opérations tardives. Les groupes
   filtrés stables observés ne constituent pas cette preuve globale.
5. Une intention persistée avant chaque mouvement, des états intermédiaires
   explicites et une reprise à partir des témoins actuels. Un accusé perdu ne
   signifie pas que le mouvement n’a pas eu lieu. Aucun écrasement deviné.
6. La prise en compte des métadonnées des parents/racines, des chemins réservés
   et des états partiels entre espaces. Ne pas renommer la racine d’application
   ni omettre discrètement un dossier dont les permissions gênent.
7. Une vérification complète avant de rendre l’original visible, puis un reçu
   durable de fin. Conserver les erreurs principales et de journal/reprise.
8. Une sauvegarde indépendante dont le retour est qualifié : un original gardé
   sur le même stockage peut être modifié ou perdu et n’en tient pas lieu.

Cette dernière condition est un point ouvert majeur. La piste peut éviter de
recréer les fichiers dans le parcours normal ; elle ne répare pas, à elle seule,
la capacité de retour depuis la sauvegarde si un original est altéré.

## Suite bornée

La prochaine étape reste **locale** : modéliser les identités et transitions,
injecter collisions, copie déguisée, auteur encore actif, accusé perdu et panne
de journal entre mouvements. Vérifier les refus et les états récupérables avant
de définir un catalogue natif. Si le contrat exige une propriété que cette piste
ne peut satisfaire, la rejeter plutôt que multiplier les essais sur téléphone.

Il n’y a ici ni nouveau pilote natif ni autorisation d’installation. Les 225 tests
de transport précédents sont réutilisés uniquement pour leurs sources inchangées ;
aucun nouveau résultat de test n’est revendiqué pour cette revue documentaire.
Les neuf sources de preuve sont épinglées dans `contract-review.json` sous
`outputs/progressive-terrain/normal-android-return-contract-review-2026-10-19/`.

Les résultats moteur restent inchangés : Three.js retenu, comparaison native
des normales compactes encore ouverte, capture complète 5,6 ms > 5 ms, flat-cache
négatif. Aucun gain de fluidité, RAM ou autonomie ne découle de cette revue.
Produit, APK, cinq espaces et travaux étrangers préservés ; commit local sans push.
