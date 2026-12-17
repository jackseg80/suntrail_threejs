# Journal d’erreur binaire enrichi, qualification locale — 18 octobre 2026

Le code distant et le message stderr sont maintenant conservés par un codec
distinct, vérifié localement : **187 tests passent**. Aucun accès au téléphone,
APK, changement produit ou nouvel essai d’extraction Android dans ce lot.
L’échec A53 de l’étape 12 reste inchangé et sa cause précise reste inconnue.

## Modification et portée

L’essai A53 précédent a admis trois archives puis refusé l’extraction, mais son
journal ne conservait ni la valeur exacte du code distant ni stderr sur cette
branche. `diagnostic_wire.py` enrichit ces observations dans un module distinct.
`diagnostic_adapter.py` le raccorde au contrôleur **simulé uniquement**.
Les dix-huit sources précédentes et trois dépendances sont identiques ; les
sources et preuves de l’essai Android consommé ne sont pas réécrites.

Le catalogue des seize commandes, les entrées permises, les plafonds de sortie
et les conditions de réussite restent identiques. Aucun nouveau connecteur ou
lanceur natif n’est raccordé au codec enrichi. Les anciens lanceurs copiés
conservent leur code antérieur ; cette racine n’a aucun plan ou dossier de
réservation natif. Ce lot n’autorise pas leur lancement sur le téléphone.

## Informations conservées

Le journal inclut une observation figée avant sa persistance :

- code distant réellement lu dans une trame de sortie valide, même si la suite
  est refusée ; valeur absente si la trame est manquante ou mal formée ;
- stderr exact en Base64, nombre d’octets et SHA-256 ; texte UTF-8 seulement si
  le décodage strict réussit, sans normaliser CRLF ni octets nuls ;
- préfixe déjà reçu si stderr est tronqué ; distinction explicite entre préfixe
  incomplet et flux terminé par une trame de sortie puis EOF ;
- dernière trame et longueur annoncée, fermeture locale effectivement observée,
  nombre et empreinte stdout, sans dupliquer le contenu brut d’une archive ;
- causes de l’échange et des erreurs de fermeture, conservées aussi quand le
  signal d’arrêt précède l’observation de l’exception par le thread appelant.

La présence d’un suffixe de reçu correspondant au code lu sert au diagnostic.
Elle ne valide jamais un code non nul, un avertissement avec code zéro, un
mauvais nonce, une fermeture défaillante ou des octets après la sortie.
La nouvelle observation ne remplace pas le reçu d’admission existant.

Les limites sont conservées : stderr 8 192 octets, stdout 262 144 octets,
1 024 trames, entrée 65 536 octets, IO 3 s et journal 1 s. Un message annoncé
trop volumineux est refusé **avant** lecture de son contenu. Le préfixe déjà
admis reste disponible dans un débordement cumulatif. En cas d’erreur, une
observation supplémentaire du worker est bornée à 0,25 s avant le journal,
dans la limite inchangée de 5 s de l’opération du contrôleur.

Une IO encore pendante est signalée et interdit la réussite. Son évolution
tardive ne modifie pas la copie déjà remise au journal. Fermer le canal local
ne prouve ni l’annulation distante ni l’état des processus Android.

## Vérification

Le banc interdit ADB, les connexions réelles et l’extraction système ; seuls les
cinq scripts Bash fixes précédemment qualifiés sont admis. Les 187 tests
comprennent 146 tests antérieurs, 20 nouveaux tests du journal/raccordement,
et 21 scénarios existants du contrôleur réutilisés contre le codec distinct.
Les passages intermédiaires réussis de 165 puis 186 tests sont aussi conservés.

Les cas couvrent code non nul, texte UTF-8 et tous les octets littéraux,
fragmentation et entrelacement, message tronqué, dépassement individuel ou
cumulatif, sortie mal formée, octets après sortie, reçu incorrect et code zéro
avec avertissement. Les causes distante/fermeture/journal simultanées restent
visibles. Les refus d’entrée, gardes directes/finales, captures, persistance
tardive, échéances et concurrence gardent leur arrêt sans réessai.

Un cycle simulé complet conserve cinq captures admises et la baseline exacte.
Un autre scénario s’arrête à l’étape 12 après trois captures et conserve le
message **synthétique** ainsi que le code 17. Il ne réalise aucun retour ni
étape 13 ; ce message ne prétend pas reproduire la cause réelle sur l’A53.
Vingt-neuf scénarios sont indexés ; quatorze sont figés avec 179 fichiers.

## Reprise et limites

Racine : `outputs/progressive-terrain/normal-android-wire-errors-local-2026-10-18/`.
Lire `HANDOFF.md`, `local-plan.json`, `quality.json`, `review.json`,
`tests-complete.log`, `local-process-proof-complete.json` et `qualified-diagnostics/`.
Le plan local épingle vingt sources et les trois dépendances conservées.
Les preuves sont archivées sans copie d’APK ou de pack.

Le nouveau journal ne peut pas retrouver rétroactivement le stderr manquant de
l’essai consommé. Il ne démontre pas la cause de ce refus, ni une extraction
Android réussie, une restauration utilisateur ou un gain de performance.
La prochaine étape est de préparer une question et un diagnostic natif ciblés
qui utilisent ce journal, avec un périmètre distinct de l’ancien essai.
Aucune relance de celui-ci, réutilisation de réservation ou suppression des
dossiers synthétiques n’est prévue. L’A53 n’est pas nécessaire à ce lot local.

Three.js, le seuil strict de 5 ms et le constat antérieur de 5,6 ms sont
conservés. Le produit, les deux APK, les cinq espaces et les travaux étrangers
restent intacts. Commit local après validation, sans push ou publication.
