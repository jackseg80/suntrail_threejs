# Normales — pilote des contrôles arrêté sur A53, 12 octobre 2026

**La référence passe le contrôle résident 2D. Le pilote s'arrête pendant sa
préparation 3D sur le garde de coût du snapshot résident. Aucune fenêtre de 30s
n'est exécutée, aucun candidat installé ni gain mémoire/fluidité évalué.**
L'APK entrant et les fichiers sauvegardés sont restaurés exactement.

## Observation native

Pilote autorisé explicitement par le propriétaire après le commit local
`6f09cc3b`, 33 tests Node et 5 tests Python verts. A53 `SM-A536B`, serial
`R5CT309CGAV`, déverrouillé, sans guidage/REC et état thermique 0 ; batterie
24,3°C au départ. La référence installée est l'APK vérifié
`23f13f6a0a0b06709f9251d2716b88938dfd2f8276dc364136bf74343f5bd783`.

Le contrôle 2D devient admissible après 16 observations et 10 059ms : trois
snapshots stables, 65 entrées de cache, 45 tuiles actives et 45 clés épinglées.
Coût maximal de snapshot conservé en 2D : **3,2ms**, sous le plafond 5ms ;
dernières observations 1,3 / 1,7 / 1,0ms. Leur intervalle couvre 1211ms.
Toutes les files de travail requises sont vides sur les snapshots admis.

La transition 3D se termine en 545,8ms sans interaction ni vol caméra. Son état
d'entrée compte 50 tuiles actives et `processing=true` : la préparation charge
encore du terrain. L'appel suivant au contrôle résident lève
`Residence observer budget exceeded`, phase `reference:3d-controls`.
Le helper rejette une durée non finie, négative ou >5ms ; la valeur qui a échoué
n'est pas conservée dans cette exception. Ne pas inventer sa durée exacte ou
attribuer le coût à une sous-phase à partir de cette seule preuve.

Arrêt immédiat, sans relance ni modification du plafond. Aucun masque de
couverture, fingerprint, trace fraîche, fenêtre navigateur, présentation Android,
PSS ou comparaison du candidat n'est admis dans ce pilote. Le cache 2D acquis
ne prouve pas l'égalité des populations 3D de la paire.

## Restauration vérifiée

Terminée le **12 octobre 2026 à 21:41:29 Europe/Zurich**. Les six contrôles passent :
APK des trois applications exacts, réglages exacts, fichiers sauvegardés exacts,
redirections exactes, cinq espaces Git exacts et Diagnostic arrêté.
UID, première installation et version restent identiques. Aucune donnée effacée.

APK entrant restauré :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Son fichier de récupération existant a été réutilisé après égalité SHA native et
locale. Sauvegardes fraîches : 27 136 octets de réglages et 231 936 octets de petites
données. Production et Progressive restent inchangés. Les caches/cookies hors
répertoires sauvegardés ne sont pas déclarés restaurés intégralement.

Preuves compactes, sans données privées :
[revue](experiments/normal-controls-pilot-a53-2026-10-12/review.json.gz),
[snapshots 2D](experiments/normal-controls-pilot-a53-2026-10-12/reference-2d-residence.json.gz)
et [relais](experiments/normal-controls-pilot-a53-2026-10-12/HANDOFF.md).

## Décision et suite

Ce résultat refuse **la méthode d'observation utilisée à cette entrée 3D**, sans
rejeter le candidat RG/gardes ni démontrer un ralentissement du produit.
Three.js reste le moteur et aucune optimisation des normales n'est intégrée.
Le pilote est consommé ; ses seuils et preuves ne sont pas remplacés par une
nouvelle paire favorable. La suite est locale : distinguer le contrôle léger
de fin de chargement du manifeste complet et conserver la durée/phase précise
dans les erreurs, sous les mêmes budgets. Ce travail doit être préparé et testé
avant toute nouvelle installation autorisée. Les mesures de RAM/fluidité restent
ouvertes et les anciennes campagnes closes ne sont pas relancées.
