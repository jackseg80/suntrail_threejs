# Comparaison mémoire — arrêt du lanceur, 29 octobre 2026

L'essai autorisé des cinq paires s'est arrêté au contrôle d'entrée, après
3,11 secondes et 17 commandes réussies. Aucun APK installé, aucun arrêt forcé,
aucune image ou lecture mémoire, aucune paire comparée. Banc a seulement été
ramené au premier plan avec l'APK entrant. Les autres SunTrail n'ont reçu que
des lectures d'identité. Aucun gain mémoire n'est déduit de cet essai.

## Cause confirmée et clôture

Le nouveau raccordement appelait `preflight(signal, deadline)`, alors que le
pilote existant attend `preflight(signal, milliseconds, deadline)`. Le transport
borné refuse donc un objet à la place du délai numérique, avant de démarrer la
commande suivante. Ce défaut de préparation n'est pas un refus de performances
du candidat. Les tests antérieurs remplaçaient cette méthode par un faux pilote
qui ne vérifiait pas cette signature ; ils ne couvraient pas ce raccordement.

Les 17 sous-processus sont clos avec code zéro, sans erreur ni signal. Aucun
tunnel ou connexion de débogage n'a été créé. Aucune restauration d'APK n'est
nécessaire puisqu'aucune installation n'a commencé. L'empreinte de l'APK entrant
a été contrôlée avant ouverture ; une nouvelle vérification après l'arrêt n'a
pas été lancée. La fin distante n'est pas indépendamment prouvée par ces seuls
reçus. L'accord était limité à un essai : aucune relance automatique.

## Correction locale vérifiée

Une nouvelle capsule conserve le plan et les sources refusés sans les modifier.
Le seul changement du pilote est le passage explicite de `5000` et du budget
comme deux arguments distincts. Le protocole, les deux APK signés, les scènes,
les cycles, les limites et la restauration restent identiques. Aucun APK
reconstruit, aucun nouvel accès téléphone pendant la correction.

Les **36 tests passent**, syntaxe et lint compris. Huit nouveaux contrôles
couvrent les reçus de l'arrêt, la reproduction exacte du défaut avec l'ancien
pilote, puis le vrai pilote corrigé et le vrai transport borné avec des réponses
simulées : contrôle d'entrée, connexion locale, terrain prêt et fermeture pour
les trois rôles d'APK, refus d'un mauvais modèle, refus d'une adresse externe et
refus du nouveau lanceur sans accord. Ces tests exécutent Node et un serveur
local, jamais ADB. Les sept tests existants du port s'exécutent sur le port
corrigé ; les 21 autres contrôles du protocole sont conservés.

Le premier lancement local sans accès réseau a échoué sur le serveur de boucle
locale ; le passage avec cet accès réussit. Une première copie de la suite du
port avait aussi un import relatif manquant, corrigé avant la validation finale.
Ces erreurs locales n'ont déclenché aucune commande téléphone.

## Suite précise

Le contrôle mémoire du lecteur reste admis. Il reste à effectuer **la même
comparaison de cinq paires**, pas un nouveau pilote de lecteur. Le plan corrigé
porte l'empreinte `05e57dadcc3468b21f0185c759ad6c55c5064d0fbfdfd803c22b01af542a3f3b`.
Il réutilise les APK `c31470f0…` / `ef631e83…` et restaure l'entrant `7bb2dd5c…`.
Un accord neuf est nécessaire car le précédent essai unique est clos.

Capsules locales :

- `outputs/progressive-terrain/normal-memory-five-pairs-a53-2026-10-29/` : accord,
  reçus du lanceur et audit de l'essai clos ;
- `outputs/progressive-terrain/normal-memory-preflight-fixed-local-2026-10-29/` :
  port corrigé, tests, nouveau plan et relais ;
- [preuves compactes](experiments/memory-preflight-fixed-local-2026-10-29/manifest.json).

Aucun changement du produit, aucune publication. Les défauts de format
historiques restent ouverts ; aucun contrôle global vert revendiqué.
