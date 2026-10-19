# Lecture tar A53 réussie — 19 octobre 2026

Le diagnostic unique en lecture seule a réussi en **4,047 s** : l’aide annonce
les trois options visées et leur combinaison permet de lister les onze entrées
de l’archive synthétique capturée. Les contrôles complets avant et après passent.
Aucune création ou extraction de fichier Android, installation ou modification
de réglage n’a été commandée. **L’extraction reste non qualifiée.**

## Preuves natives

L’A53 `R5CT309CGAV` est connecté et déverrouillé. Le pilote, son plan et son
entrée ont été copiés à l’identique dans une racine neuve : vingt-trois sources,
trois dépendances et SDK épinglés vérifiés. La reprise « a53 branché » concerne
le contrôle de lecture préparé hier ; aucune autorisation d’écriture n’est déduite.

Le déroulé complet comporte 22 lectures de métadonnées et quatre connexions
binaires : écho connu, aide tar, liste du TAR et second écho connu. Modèle,
température, services REC/guidage visés, UID 10469, shell-v2, démarrage et groupes
filtrés sont contrôlés. Quatre isolés sont stables, sans attribution de leurs
propriétaires ni qualification d’une exclusion globale des écrivains.

Les commandes tar, sans destination ni fichier distant d’entrée, sont :

- `run-as com.suntrail.threejs.diagnostic tar --help` : 1 646 octets stdout,
  code distant zéro, reçu exact, entrée terminée, EOF et fermeture locale ;
- `run-as com.suntrail.threejs.diagnostic tar --numeric-owner --restrict --selinux -tf -` :
  19 968 octets d’entrée envoyés, 209 octets de liste reçus, code zéro et mêmes
  conditions de complétion. Les onze noms et leur ordre correspondent au TAR
  synthétique capturé ; les sorties sont durables sur PC avant interprétation.

L’aide indique `Toybox 0.8.12-android` et annonce `--numeric-owner`, `--restrict`
et `--selinux`. C’est une version déclarée par le binaire, pas l’identification
de sa révision source exacte. L’empreinte de l’entrée réellement transmise est
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`.

| Sortie | Octets | SHA-256                                                            |
| ------ | -----: | ------------------------------------------------------------------ |
| Aide   |  1 646 | `062da541ac0dbc4e7ac550ff2171eb6ae6e38fe0382802199197a455a1572575` |
| Liste  |    209 | `d8fc3fd036c5cae7f59d431901a5189c04febee4d6bd5c6a806f46d1046ffe35` |

Les deux échos connus ont également code zéro et complétion admise. Les 22
événements de métadonnées ont code zéro, stderr vide, aucun lecteur restant
ou erreur de nettoyage signalés. Aucune IO ou persistance locale pendante
n’est signalée ; l’annulation distante n’est pas pour autant qualifiée.

## Ce que cela change

La combinaison d’options est acceptée **en mode liste**, et cette archive peut
être lue par le tar installé via le transport binaire. Ce résultat réduit le
périmètre de l’analyse du refus, sans prouver que l’application des métadonnées
ou les autres opérations propres à l’extraction réussissent.

L’ancien essai reste inchangé : onze opérations réussies, trois archives admises,
refus à l’étape 12, retour initial non réalisé, message précis manquant, état de
`stage` et des processus après erreur non observés. Ses dossiers synthétiques
restent en place et n’ont pas été repris ou supprimés. Ce diagnostic de lecture
ne constitue pas un réessai de cette campagne et ne reconstitue pas son erreur.

La prochaine étape utile est locale : préparer une question ciblée sur le
chemin d’extraction et la restitution des métadonnées, à partir de ces preuves.
Ne pas retirer une option ou assouplir les métadonnées pour obtenir un succès,
ni relancer l’ancien scénario complet avec un nouveau jeton. Le téléphone
n’est plus nécessaire pour cette analyse locale immédiate.

## Conservation

Racine : `outputs/progressive-terrain/normal-android-tar-read-a53-2026-10-19/`.
Les 41 preuves originales `native-read/` sont conservées et copiées exactement
dans `captured-read/`, puis archivées avec le plan, les sources et l’entrée
synthétique. `authorization.json`, `source-copy.json`, `native-launch.log`,
`quality.json` et `review.json` distinguent portée, provenance et observation.
Le contrôle est consommé et ne doit pas être relancé.

Les 206 tests de préparation sont réutilisés pour les sources inchangées ;
aucune suite produit supplémentaire n’est revendiquée. Aucun APK ou pack
dupliqué, écriture utilisateur, arrêt d’application, push ou publication.
Produit, deux APK, cinq espaces et travaux étrangers préservés. Three.js,
le seuil strict de 5 ms et l’ancien constat de 5,6 ms restent inchangés.
Aucune restauration utilisateur, garde globale ou performance n’est qualifiée.
