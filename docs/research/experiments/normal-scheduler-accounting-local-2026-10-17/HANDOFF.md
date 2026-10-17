# Reprise — CPU et temps écoulé, 17 octobre 2026

Question distincte : préparer la séparation mathématique exécution CPU / temps
écoulé d'une capture complète. Aucune nouvelle optimisation de capture.

État vérifié : neuf tests Python ; oracle 256 distributions × neuf fenêtres,
SQL exécuté dans SQLite et schéma accepté par le trace processor existant.
La trace historique choisie (9 octobre) contient zéro ligne sched/thread_state/
ftrace. Aucun intervalle réel de capture sélectionné ; 92 threads Diagnostic
ne prouvent pas l'identité du thread JS. Ne pas interpréter vide comme zéro CPU.

Fichiers : account.py, test_account.py, inventory.py, historical-inventory.json,
scheduler-draft.pbtxt, PROTOCOL.md et review.json. Rapport :
docs/research/NORMALES_CPU_TEMPS_ECOULE_LOCAL_2026-10-17.md.

account.py n'accède ni fichier ni appareil ; fenêtres déjà dans le domaine du
trace processor et calcul conditionnel sur les lignes fournies. Bornes CPU
exactes, résidu de cause inconnue, tous indicateurs natifs/physiques faux.
Maximum 100 ms/10 000 slices ; chevauchement/durée ouverte refusés. Le brouillon
de collecte 10 s/4 Mio n'est pas exécuté, validé sur A53 ou raccordé.

Suite ouverte : identité du thread JS, alignement d'un premier appel réel avec
une trace scheduler complète, pertes et coût de cette collecte. Ne pas lancer
d'ancien pilote ou déduire une admission de coût CPU inférieur à 5 ms ; le seuil
de temps écoulé de 5 ms reste intact. Aucun APK justifié par ce seul lot.

Premier inventaire arrêté au-delà de 64 lignes, conservé ; requête finale
agrégée par processus sans relever la garde. Pas de nouvelle trace ni de
résultat historique requalifié. Trois.js retenu, RG/gardes expérimental.
Commit après validation autorisé, sans push ; cinq workspaces préservés.
