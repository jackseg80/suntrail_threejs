# Transport persistant navigateur et horloge commune — 22 octobre 2026

Le collecteur Python est maintenant raccordé à un vrai navigateur Chromium
local, via un processus Node persistant. L'essai de bout en bout de 60 secondes
réussit : huit ancres, quatre lectures navigateur, 3 601 soumissions de dessin,
images identiques avant/après et fermeture confirmée des processus possédés.
Ce résultat qualifie le raccordement local. Les horloges natives sont simulées
dans une JVM ; aucune mesure de performance A53 ni aucun gain candidat n'est ajouté.

## Implémentation et contrôles

Le processus Node réutilise l'adaptateur CDP et le runtime de 60 secondes déjà
validés, sans modifier leurs sources ni leur contrat. Il ouvre uniquement son
navigateur isolé et la fixture locale autorisée sur `http://127.0.0.1`.
Les requêtes vers d'autres origines sont bloquées. Le contexte, le document et
son chargement sont liés à des identifiants précis ; aucun navigateur utilisateur
n'est recherché. Le protocole ne permet que lecture d'horloge, fenêtre de dessins
et fermeture, avec nonce, séquence, tailles et nombre de requêtes bornés.

Python enveloppe lui-même toutes les lectures et la fenêtre dans sa propre
horloge monotone. Les nanosecondes Node restent des chaînes exactes dans un reçu
imbriqué, sans être renommées en bornes Python. Le reçu Node complet est conservé
dans un fichier neuf avec empreinte SHA-256 vérifiée. Les tableaux détaillés des
dessins sont validés par l'adaptateur puis conservés dans ce reçu ; seuls leurs
marqueurs et compteurs transitent vers le collecteur. Le plafond de 64 Kio du
collecteur est ainsi conservé, sans tronquer la preuve brute ni affaiblir le
contrat de dessin.

Quinze tests passent : dix Python, dont plusieurs cas d'erreur au niveau des
processus, et cinq Node. Ils couvrent notamment identité, nonce, séquence,
concurrence, limites, EOF, réponses tardives, sortie en erreur, arrêt acquitté,
conservation du reçu et entiers au-delà de la précision exacte des nombres JS.
Le lecteur refuse la suite après un échec ; les préfixes reçus lors d'une coupure
ou d'un dépassement sont conservés.

## Essai réel local

Un seul essai réel est exécuté dans ce lot, sans réessai. Le navigateur effectue
une fenêtre nominale de 60 000 ms. Les huit lectures complètes prennent entre
0,6375 et 4,4639 ms, sous le plafond existant de 250 ms. Cinq reçus Node complets
sont vérifiés contre leurs empreintes et leur projection. Aucun appel externe,
erreur de page ou erreur de fermeture n'est relevé ; les deux empreintes d'image
sont identiques. Le flux JVM termine par acquittement et code de sortie 0.

La JVM utilise le cœur du lecteur déjà validé avec des horloges construites à
partir de `System.nanoTime`, des décalages fictifs et un PID déclaré synthétique.
Les hypothèses de précision navigateur 100 µs, native 1 µs et dérive 100 ppm sont
des paramètres de cet essai, pas des propriétés physiques mesurées. Le calcul
d'alignement réussit sous ces hypothèses ; l'admission native reste explicitement
refusée. Les 3 601 dessins sont des soumissions, pas des images présentées ni un FPS.

## Conservation et suite

Aucun ADB, APK, téléphone, réglage SunTrail, code produit ou dépendance n'est
modifié. Les sources réutilisées sont épinglées. Les quinze tests, les contrôles
de formatage et le lint du lot passent. La version exécutée des scripts est
conservée ; après formatage, la comparaison compilée tient compte de la seule
suppression d'une déclaration inutilisée héritée du banc. Les suites produit
inchangées ne sont pas rejouées ; sept défauts historiques de formatage restent
ouverts. La conservation des cinq espaces Git est vérifiée avant commit local,
sans push.

La prochaine étape est de préparer localement l'adaptateur destiné à SunTrail
Banc sur Android : identité du document natif, URL distincte `https://localhost`,
cycle de vie et refus sans rattachement automatique. L'adaptateur local actuel
interdit cette URL et ne doit pas être présenté comme prêt pour l'A53. La preuve
physique des domaines, précisions et dérives, la calibration et les comparaisons
natives de mémoire/fluidité restent ouvertes. Three.js reste le moteur retenu.

Preuves compressées :
[manifest du lot](experiments/browser-clock-pipe-local-2026-10-22/manifest.json).
