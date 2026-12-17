# Transport supervisé : raccordement et interruptions validés en local

Le 18 octobre 2026, le modèle d'accusé de fin du commit `a8b93ebe` est raccordé
à un transport de processus injectés. **31 tests passent**, dont six avec le
conducteur et le parseur synthétiques conservés. Le harnais final n'autorise
que trois scripts exacts du shell Git local ; toute invocation ADB est refusée.
Aucun accès au téléphone, nouvelle installation ou modification produit.

`supervision.py` est identique octet pour octet au lot précédent. `transport.py`
n'a ni chemin d'exécutable, ni découverte d'appareil, ni lanceur natif : il exige
une fabrique de processus et des fonctions de journalisation explicites.
Les tests injectent des processus simulés ou une fonction `run-as` du shell
local. Aucun binaire `run-as` Android n'est exécuté.

## Garanties locales vérifiées

Les sorties sont lues au fil de l'eau : plafonds de 256 Kio pour stdout et
8 Kio pour stderr, sans accumulation au-delà de ces limites. Un octet
supplémentaire détecte le dépassement ; l'empreinte du préfixe conservé n'est
pas présentée comme celle de la sortie complète. Les écritures partielles
d'entrée sont complétées ; erreur, entrée bloquée ou fermeture manquante refuse
la suite. Le reçu exige les fins des deux sorties, la fin d'entrée, la
récupération du processus hôte et l'accusé exact.

Le budget de commande est de cinq secondes au maximum, dans une session
plafonnée à 120 secondes. Les contrôles d'entrée, sortie et reçu final du
raccordement partagent la borne de cette commande. Nettoyage et journal d'échec
disposent chacun d'un budget d'attente distinct plafonné à une seconde ; un
retour hors budget reste un échec. Ces limites peuvent être abaissées.

Une commande ou séquence concurrente est refusée. Le verrou de séquence couvre
aussi l'analyse de sortie et le reçu : une deuxième demande ne peut pas
relancer la même étape pendant sa validation. Le reçu durable précède le
changement d'étape. Un journal finissant après son délai ne fait pas avancer
le modèle fermé. Les erreurs primaire, fermeture, récupération du processus
et journal restent visibles ensemble.

Lancement, lecture, écriture, validation ou journal bloqués entraînent un arrêt,
avec travaux encore en attente explicitement signalés. Le transport ne ferme
pas depuis le thread principal un flux dont le lecteur bloque ; il ferme en
revanche les flux sans propriétaire si leur lecteur n'a pas démarré.
Un nettoyage tardif reste une tentative locale, sans garantie de terminaison
distante. Aucun succès n'est accordé parce qu'un travail finit après le refus.

## Conducteur, archives et gardes conservés

Les six scénarios raccordent les seize étapes externes au vrai contrôleur pur
et au parseur synthétique déjà qualifiés, avec un système de fichiers virtuel.
Le parcours complet revient à A : captures initiale, stage et finale identiques,
B distinct et stable, cinq captures sauvegardées avant leur analyse stricte.
L'entrée altérée est refusée avant la fabrique ; l'archive invalide est
sauvegardée avant refus ; une panne de sauvegarde empêche son analyse et la suite.

La garde directe existante est appelée sans modification. Le candidat `[tar]`
d'UID Diagnostic simulé est refusé avant toute commande ou au contrôle final.
Dans ce dernier scénario, le reçu du retour A reste conservé tandis que le
résultat global reste échoué. L'accusé de fin n'introduit aucune exemption.
Les six derniers scénarios et 114 fichiers de preuve sont figés séparément.

Le premier passage de 19 tests contenait une erreur de type d'exception attendu
dans un test ; elle est corrigée. Les passages intermédiaires à 25 puis 29 tests,
les sources correspondantes et les journaux restent conservés. Les deux tests
supplémentaires ferment la concurrence entre séquences et l'expiration lors du
changement d'état final. La qualification finale réussit à 31 tests avec ADB
interdit par le harnais. Pas de suite produit répétée : code produit inchangé.

## Limites et suite

Ce résultat qualifie le raccordement local. Il ne qualifie pas le shell Android,
les descendants distants, l'annulation distante, les propriétaires isolés, le
verrouillage global ou le retour des données réelles. L'origine et l'état de
l'ancien PID 15443 restent inconnus ; aucun essai consommé n'est rejoué ou modifié.
Les compteurs natifs et de performance restent faux.

La prochaine étape est de préparer un contrôle Android limité, en lecture seule,
de la capacité `shell_v2`, du retour explicite et des processus avant/après.
Il faut d'abord un lanceur séparé avec identité et sources épinglées ; le présent
lot n'en fournit aucun et n'autorise ni écriture synthétique ni installation.
Le refus historique de capture à 5,6 ms face au plafond de 5 ms reste inchangé,
sa cause inconnue ; aucune nouvelle campagne de performance ou variante aplatie.

Les cinq espaces de travail, travaux étrangers, sources conservées et deux APK
sont vérifiés avant le commit local, sans push. Preuves :
[tests finaux](experiments/android-supervised-transport-local-2026-10-18/tests-guarded-final.log.gz),
[barrière de processus](experiments/android-supervised-transport-local-2026-10-18/local-process-proof-final.json.gz),
[qualité](experiments/android-supervised-transport-local-2026-10-18/quality-final.json.gz),
[revue](experiments/android-supervised-transport-local-2026-10-18/review.json.gz).
