# A53 — refus d’application du label isolé, 19 octobre 2026

Le témoin sans label PAX est extrait puis vérifié. Le même fichier avec un label
PAX ajouté est refusé par tar : **`setfscreatecon … Permission denied`, code 1**.
L’essai autorisé a duré **3,448 s**, puis s’est arrêté sans réessai.
Cette méthode stricte de restauration avec application explicite des labels
n’est pas admise pour l’espace externe de Diagnostic dans ce contexte.

## Observations natives

Les 27 sources, trois dépendances et trois TAR préparés sont conservés à l’identique.
Les 225 tests locaux précédents sont réutilisés ; aucun code du contrôleur n’a
changé. L’accord humain est « Oui, lance le contrôle ciblé », question
`call_877ea103561f47bab8e82294009a7ca6`.

Les contrôles préalables passent : modèle A53, appareil déverrouillé, température,
services, UID 10469, LF, groupes filtrés stables et absence de candidat direct.
Cinq processus isolés restent non attribués ; cela ne prouve pas une exclusion
globale des écrivains. Douze lectures de métadonnées et un écho connu précèdent
ou encadrent le départ ; sept connexions sont utilisées au total.

Trois répertoires neufs sont créés dans le seul dossier
`.suntrail-label-isolation-67d630899e834348b6673439cf9ccdce` de l’espace externe
de SunTrail Diagnostic. L’extraction témoin, sans label PAX dans son entrée,
réussit avec `--numeric-owner --restrict --selinux`. Sa capture native de
**4 608 octets**, deux entrées, est sauvegardée puis admise : contenu de 28 octets,
UID/GID, modes, dates et labels correspondent exactement à la référence.

La sixième opération, extraction du cas avec label de fichier dans son autre
destination neuve, renvoie exactement :

```text
tar: setfscreatecon u:object_r:media_rw_data_file:s0:c213,c257,c512,c768: Permission denied
tar: had errors
```

Le code distant 1, les 220 octets stderr comprenant le reçu lié à cette commande,
sa signature SHA-256, EOF et fermeture locale sont conservés. Aucun IO ou journal
local en attente n’est signalé. Le journal de refus ne contient pas de reçu
`inputComplete` admis ; ce champ n’est pas déduit de l’absence de travail en attente.

Les cinq opérations précédentes sont admises ; la septième opération et les
contrôles finaux ne sont pas exécutés. Aucune autre commande n’est envoyée au
téléphone après ce refus. Les fichiers d’essai sont conservés ; le contenu du
second répertoire et l’état global des processus après erreur restent non observés.
Aucun APK, réglage, arrêt d’application, déplacement, suppression ou cible de
données existantes n’appartient à cet essai. Aucun retour automatique n’est tenté.

## Décision et limites

Ce refus natif désigne précisément l’application explicite du contexte de
création dans ce cas à deux entrées. Le témoin a néanmoins les labels attendus
dans sa capture : réussir à obtenir ce label par le contexte normal du dossier
ne signifie pas pouvoir l’imposer explicitement à l’extraction.

Le source exact du binaire Samsung n’est toujours pas identifié. Le message de
l’ancien échec à onze entrées n’avait pas été conservé : sa cause historique
n’est donc pas prouvée rétroactivement. La nouvelle observation est cohérente
avec la piste préparée, sans qualifier l’ancien retour.

**Ne pas poursuivre une restauration utilisateur ou une comparaison de performance
qui dépend de cette méthode.** Ne pas relancer l’essai consommé, retirer l’option
ou assouplir les métadonnées pour obtenir artificiellement un succès. Aucun
changement de politique SELinux ou de privilège n’est proposé.

La suite est locale : revoir le contrat de sauvegarde/restauration et choisir
une méthode qui satisfasse ses exigences avant une nouvelle campagne native.
Ce travail ne justifie aucun gain de fluidité, mémoire ou autonomie. Three.js
reste retenu ; 5,6 ms > 5 ms et la campagne flat-cache négative restent inchangés.

## Preuves et reprise

Racine : `outputs/progressive-terrain/normal-android-label-isolation-a53-2026-10-19/`.
Lire `HANDOFF.md`, `authorization.json`, `source-copy.json`, `native-launch.json`,
`quality.json`, `review.json` et `captured-read/`. Les originaux sont dans
`native-read/` ; leur existence consomme ce contrôle. Les copies sont épinglées
octet par octet. Aucun nouveau test téléphone n’est autorisé par ce compte rendu.

Préparation : [isolation locale](NORMALES_ISOLATION_LABELS_PREPAREE_2026-10-19.md).
Le bilan global est mis à jour. Preuves légères archivées sans nouvel APK,
produit/deux APK/cinq espaces/travaux étrangers préservés, commit local sans push.
