# Reprise — appel dans la trace navigateur, 17 octobre 2026

Objectif : vérifier qu'un appel réel de capture peut être repéré dans une trace
avec identité du thread et horloges enregistrées. Faisabilité locale acquise,
aucune admission native ou nouvelle optimisation produit.

Un seul appel, Web de référence minifié intact du lot 17e4cc16, navigateur neuf
151.0.7922.34, réseau externe/SW bloqués, cache vide/zoom initial. Deux marques
uniques même PID/TID. Brut 551147 octets/2082 événements, fin sans perte signalée,
nettoyage sans erreur. Deltas enregistrés du bracket 536000 ns écoulés et
435000 ns d'horloge thread ; résidu 101000 ns sans cause attribuée. Environ
200 µs internes ne permettent pas de déduire un coût fixe des marques.

Le lecteur brut exact et le trace processor vérifié retrouvent exactement les
deux identités et horloges. Onze tests Python et cinq tests Node passent.
CPU interne exact toujours null, timestamps manquants inconnus, zéro enregistré
non assimilé à zéro CPU. Aucun second appel réel ni résultat favorable rejoué.

Fichiers : browser.mjs, call.mjs, failures.mjs, analyze.py, inspect_trace.py,
test_analyze.py, call.test.mjs, collection.json, analysis.json, cleanup.json.
executed-sources conserve le code de la collecte initiale. Les protections
d'erreur ont ensuite été durcies/testées sans refaire une capture ; les pannes
du transport ne sont pas toutes qualifiées. Ce n'est pas un conducteur natif.

Le script browser.mjs est consommé : garde avant tout lancement et réservation
exclusive pour un éventuel nouveau dossier distinct. Son refus sur ce dossier
a été vérifié sans démarrer de navigateur et sans modifier les quatre reçus.

Rapport : docs/research/NORMALES_APPEL_TRACE_NAVIGATEUR_LOCAL_2026-10-17.md.
Archive compressée : docs/research/experiments/normal-capture-trace-local-2026-10-17.

Suite : conducteur de référence Diagnostic pour une seule capture tracée,
identités, sauvegarde/restauration et arrêts ; disponibilité des tts WebView,
coûts de trace/marques et précision physiques encore ouverts. Ne pas fusionner
les horloges Chrome/kernel sans preuve. Ne pas appeler ce bracket coût exact
du snapshot ni remettre en cause le refus A53 à 5,6 ms/plafond 5 ms.
Three.js conservé, RG/gardes expérimental. Aucun APK/appareil/push dans ce lot.
