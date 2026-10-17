# Raccordement de l'appel à une trace navigateur — 17 octobre 2026

Question distincte : identifier un appel réel du snapshot dans une seule trace
navigateur et déterminer si ses données suffisent à une attribution CPU.
Pas de benchmark candidat, chauffe, APK ou accès A53. Le plafond 5 ms reste
dans le snapshot d'origine, sans capture partielle ni répétition favorable.

Utiliser l'application Web de référence minifiée déjà qualifiée, intacte, dans
un profil navigateur neuf possédé par ce test, réseau externe et service workers
bloqués, sans pack ni données utilisateur. Une seule capture complète est
appelée, entourée de marques uniques start/end. Ces marques délimitent un
encadrement de l'appel, pas exactement son intervalle interne mesuré.

Trace CDP backend chrome, durée hôte maximale 10 s de session, buffer 4 Mio,
stream JSON maximum 4 Mio, messages de lecture 64 Kio, maximum 80 lectures,
aucun screenshot, heap dump ou échantillonnage JS activé. Rendre le flux et les
événements de fin vérifiables, fermer flux/session/contexte/navigateur même en
échec. Les délais hôte ne prouvent pas une interruption du moteur distant.

Conserver brut et hash, résultat de l'appel et défauts. Deux marques doivent
être uniques, ordonnées, sur le même PID/TID, sans déduction de thread Android
à partir du seul nom. Les marques manquantes/dupliquées, perte de données ou
types/unités incorrects ne doivent pas produire d'attribution admise.

L'absence de timestamps CPU ou d'ordonnancement donne « inconnu », jamais zéro.
Un RunTask/EvaluateScript englobant ne donne pas le temps CPU exact de la
capture. Ne pas inventer une fusion d'horloges entre cette trace Chrome et une
trace système Android. Coût d'instrumentation, identité/horloges A53 et collecte
kernel restent non qualifiés même si les marques sont visibles sur desktop.
