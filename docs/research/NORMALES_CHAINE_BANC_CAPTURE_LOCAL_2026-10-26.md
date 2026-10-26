# Chaîne Banc, capture et analyse raccordée localement — 26 octobre 2026

Le rendu de Banc est raccordé au transport de capture possédé et à l’analyse
FrameTimeline renforcée. **La chaîne locale passe ; aucune capture Android ni
comparaison de performances A53 n’est encore qualifiée par ce lot.** Three.js et
le code produit restent inchangés. Aucun accès au téléphone.

## Résultat vérifié

Une unique exécution Chromium/SwiftShader rend réellement pendant une fenêtre
nominale de 60 secondes : 3 601 appels de dessin validés, huit ancres d’horloge,
deux images de contrôle de même empreinte
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Le module temporaire est retiré, la session de contrôle détachée, les processus
possédés fermés, puis le contexte et le navigateur fermés. Le journal borné
confirme 155 enregistrements, 348 972 octets et un nettoyage complet.

Le rendu WebGL est réel, mais l’identité Android, BOOT, les sessions de capture
et les lignes FrameTimeline sont **simulés**. Les lignes synthétiques sont
construites une seule fois à partir des marqueurs, avant transfert ; l’analyse
relit ensuite les octets sauvegardés et vérifie leur empreinte. Ses bornes
conditionnelles de deux à trois présentations proviennent de ces trois lignes
fabriquées : elles ne mesurent pas les 3 601 dessins, un FPS, un gain GPU ou le
téléphone. Cette dépendance synthétique ne prouve aucune synchronisation physique.

## Ordre et contrôles

La préparation, l’injection et la première image précèdent la capture. Les
ancres encadrent le rendu dans le callback après preuve de démarrage. Deux
marges explicites de 5 ms permettent l’encadrement selon la précision déclarée
du navigateur. Les échantillons et la dernière image sont lus après fin et
transfert de la trace ; aucune copie d’image n’est insérée dans le rendu.
Le nettoyage du module précède l’analyse du fichier reçu.

Un budget parent de 150 secondes, dont cinq réservées au nettoyage, borne le
transport. Ses délais propres sont conservés et son échéance est plafonnée par
le parent. La voie d’intégration refuse un transport natif avant toute injection
dans la page. Le plan du transport précédent reste `draw:false` : il n’autorise
pas implicitement ce pilote complet sur téléphone.

**20 tests passent : 12 Node et huit Python.** Les onze refus d’intégration
attendus couvrent garde trop lente, échantillon invalide, image finale différente,
BOOT divergent, transfert modifié, perte de trace, couche différente, statut de
présentation invalide, couverture insuffisante, voie native interdite et budget
parent épuisé. Les tests Python vérifient notamment empreinte, provenance,
absence d’écrasement, mutation d’entrée et limite de temps. Les refus et leurs
répertoires restent conservés ; pas de relance automatique du navigateur.

## Profil d’arrondi explicite

Le nouveau profil `bench-clock60-ieee-v2` accepte le cas où `endMs` est exactement
le résultat binaire IEEE de `startMs + 60000`, même si la soustraction des chaînes
décimales introduit un infime excès. Exemple testé : `1437.3999999761581` et
`61437.39999997616`. Les horodatages sauvegardés restent intacts. Un dépassement
effectif supplémentaire de 0,000001 ms demeure refusé. Le profil ancien et son
refus d’origine sont conservés ; le nouveau profil doit être demandé explicitement.
Précision physique, calibration et admission de méthode restent fausses.

## Suite

Préparer localement le conducteur natif complet et son plan : identité réelle
de Banc, connexion possédée, lecteur BOOT borné et annulable, capture réelle,
couverture du rendu et nettoyage confirmé sous la même échéance. Ensuite
seulement demander l’accord pour cette capture écrivant sur l’A53. Commencer
par la référence ; une comparaison référence/candidat n’a de sens qu’après
validation de cette acquisition. Le présent lot n’est pas ce lanceur natif.

Les cinq espaces de travail, ROADMAP et les six fichiers étrangers sont
préservés par empreinte. Produit inchangé depuis
`246576253c74b5b60306a1b41424551107e232d4` ; résultats produit antérieurs
réutilisés par identité, sept défauts historiques de formatage non corrigés ici.
Commit local autorisé, sans push, APK, pack ou publication.

Sources et reçus compressés :
[manifeste](experiments/banc-capture-integration-local-2026-10-26/manifest.json).
Travail détaillé : `outputs/progressive-terrain/normal-banc-capture-integration-local-2026-10-26`.
