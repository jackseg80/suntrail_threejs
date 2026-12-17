# A53 accessible : retour CRLF identifié, pilote strict refusé

Le 18 octobre 2026, après « A53 branché et déverrouillé, continue », une
réservation distincte est créée depuis `bc0dd3f4`. Les neuf sources sont
identiques à la préparation validée par 45 tests ; nonce neuf, arrêt précédent
conservé. Un seul passage, sans installation ni écriture téléphone.

Les neuf lectures de métadonnées passent : modèle, verrouillage, température,
services des trois applications, identité de démarrage, capacité du client et
processus avant. Le filtre initial ne contient aucun candidat direct Diagnostic
et deux candidats isolés dont les noms restent hachés et les propriétaires non
qualifiés. Le passage de la fabrique supervisée implique que la capacité
`shell_v2` requise a été reconnue par le code exécuté et épinglé.

La commande supervisée `id -u` termine avec code hôte zéro, les deux sorties
fermées, l'entrée terminée et le processus hôte récupéré. Aucun dépassement,
lancement, lecteur ou journal en attente. En revanche, le reçu strict échoue :

| Sortie                               | Attendu dans le prototype    | Retour identifié               |
| ------------------------------------ | ---------------------------- | ------------------------------ |
| Identifiant                          | `10469` + LF, 6 octets       | `10469` + CRLF, 7 octets       |
| Accusé lié au nonce et à la commande | suffixe `0` + LF, 111 octets | suffixe `0` + CRLF, 112 octets |

Les deux textes CRLF reconstitués correspondent exactement aux tailles et
SHA-256 enregistrés. Les flux bruts n'avaient pas été sauvegardés en clair ;
ils sont identifiés par ces correspondances, sans modifier les preuves.
Le journal écrit avant sa propre confirmation et le rapport joint à l'erreur
diffèrent seulement par `journalPending: false`, ajouté après cette confirmation.
L'analyse locale contrôle explicitement cette différence attendue.

Le résultat original reste `observationComplete: false`. Aucun relevé de
processus ou d'identité de démarrage après la commande n'est effectué, conformément
à l'arrêt à la première erreur. Le nombre final de candidats est inconnu.
Les treize fichiers originaux sont copiés et vérifiés, sans réessai automatique
ou modification des sources exécutées et des réservations consommées.

## Portée de l'explication

L'écart CRLF est établi pour ces deux sorties. Son origine exacte n'est pas
isolée expérimentalement. La [source AOSP du client](https://android.googlesource.com/platform/packages/modules/adb/+/refs/heads/main/client/commandline.cpp)
sépare le chemin shell avec callbacks de la copie qui établit explicitement le
mode binaire Windows. Le [callback standard](https://android.googlesource.com/platform/packages/modules/adb/+/refs/heads/android15-qpr2-s8-release/client/commandline.h)
écrit par les flux C. Cela soutient l'hypothèse d'une conversion texte côté
client Windows, sans établir que ces sources sont celles du binaire SDK exact.
Ce n'est ni une panne du moteur de carte ni une mesure de ses performances.

Le contrat LF seul du pilote devra être corrigé **pour les métadonnées textuelles
uniquement**, avec valeurs exactes et conservation des empreintes brutes. Aucune
substitution générale CRLF/LF n'est appliquée. Le chemin de transport des archives
binaires n'est pas qualifié par ce pilote et ne doit pas être adopté sur cette
seule base. Il demandera sa propre preuve de conservation des octets.

La suite immédiate est locale : définir et tester ce contrat de texte et la
limite avec le transport binaire avant un nouveau pilote distinct. Aucun nouveau
passage A53 n'est requis pour cette correction locale. L'ancien `[tar]`, les
propriétaires isolés, le verrouillage global, l'annulation distante, le retour
réel et les performances restent ouverts. Le refus 5,6 ms/plafond 5 ms demeure.

Produit, dépendances, cinq espaces Git, travaux étrangers et deux APK préservés.
Commit local, sans push. Preuves :
[résultat original](experiments/android-supervised-readonly-connected-2026-10-18/captured-read/result.json.gz),
[rapport de transport](experiments/android-supervised-readonly-connected-2026-10-18/captured-read/supervised-command.json.gz),
[analyse](experiments/android-supervised-readonly-connected-2026-10-18/assessment.json.gz),
[revue](experiments/android-supervised-readonly-connected-2026-10-18/review.json.gz).
