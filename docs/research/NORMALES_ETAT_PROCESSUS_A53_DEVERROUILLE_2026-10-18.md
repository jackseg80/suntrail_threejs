# A53 déverrouillé : aucun candidat direct observé

Le 18 octobre 2026, après la réponse « A53 déverrouillé, continue », une
observation distincte en lecture seule est lancée depuis le commit
`0e1966b8ce8dddc463719cc7e7cb8bd40a3c2f3f`. Les six sources exécutées sont
identiques octet pour octet à celles du lecteur validé par 16 tests locaux.
Ces contrôles sont réutilisés ; aucune modification du lecteur ni de la garde.
La tentative précédente arrêtée sur verrouillage reste intacte et consommée.

Les dix lectures réussissent : modèle, verrouillage, température, services des
trois applications, identité de démarrage, deux listes de processus, puis
identité de démarrage finale. Les préconditions passent et le démarrage reste
identique. Les deux listes ne montrent **aucun candidat direct** répondant aux
critères UID Diagnostic ou nom du paquet. Le résultat est complet pour cette
observation courante ; zéro candidat est ici un résultat effectivement obtenu.
Les fichiers `stat`/`status` ne sont pas lus puisqu'aucun candidat ne les requiert.
Pas de réessai, d'écriture téléphone, signal, arrêt d'application ou installation.

Cette absence actuelle ne reconstitue ni l'état, ni l'origine du PID 15443
nommé `[tar]` lors du refus antérieur. Aucun zombie n'a été observé ou identifié.
Les propriétaires isolés ne sont pas contrôlés par cet observateur direct ;
aucune exclusion globale d'auteur d'écritures n'est acquise. Le résultat de
l'ancien essai externe reste refusé, même si son retour synthétique A était
vérifié. Aucune règle d'admission n'est assouplie et aucun essai de restauration
n'est relancé.

L'analyse locale vérifie la séquence exacte, les dix événements sans erreur,
la réservation distincte, les empreintes des sources et la conservation des
preuves antérieures. Produit, dépendances, deux APK et cinq espaces Git sont
préservés. Les archives de ce lot ne contiennent aucun APK ou donnée utilisateur.
Commit local sans push ; aucun nouveau résultat CPU, RAM ou fluidité.

La lecture ciblée est close. La suite du protocole reste la qualification du
contrôle global des processus et du retour des données réelles avant toute
comparaison native de performances. L'absence courante du candidat ne permet
pas de valider automatiquement l'ancien essai ou de réutiliser sa réservation.
Le problème distinct du contrôle complet à 5,6 ms face au plafond de 5 ms reste
également ouvert.

Preuves : [résultat natif](experiments/android-process-state-unlocked-2026-10-18/native-read/result.json.gz),
[évaluation locale](experiments/android-process-state-unlocked-2026-10-18/assessment.json.gz),
[périmètre confirmé](experiments/android-process-state-unlocked-2026-10-18/read-scope.json.gz),
[revue](experiments/android-process-state-unlocked-2026-10-18/review.json.gz).
