# Lecteur d'horloge du document Android — 23 octobre 2026

Un lecteur distinct est préparé pour la page Android de SunTrail Banc. **17 tests
et deux scénarios avec un vrai Chromium local passent. Aucun téléphone contacté,
aucun APK ni code produit modifié, aucun nouveau gain de vitesse démontré.**

Le lecteur local HTTP et son runtime de 60 secondes restent intacts. Le nouveau
lecteur exige exactement `https://localhost/app.html?mode=test`, la référence Banc
et une cible CDP précise fournie par l'appelant. Il ne recherche pas d'application,
de cible ou d'appareil et ne possède aucune commande ADB.

## Ce que vérifie le lecteur

La cible CDP effective, son type, l'URL, la frame principale, le loader et l'unique
contexte d'exécution par défaut sont liés à l'ouverture, puis contrôlés autour de
chaque lecture. Une expression fixe lit `performance.now`, `performance.timeOrigin`,
l'URL, la visibilité, la fin du chargement et les indicateurs Capacitor Android.
L'évaluation utilise le contexte unique et exige `throwOnSideEffect`. Aucun module
d'état n'est importé, aucune API n'est injectée dans la page, aucun cache, réglage
ou renderer n'est sollicité. Aucun fallback n'est prévu si WebView refuse ce
protocole ou l'évaluation.

Un changement de cible, de frame, de loader, de contexte ou d'origine temporelle,
une page cachée, une horloge reculant, une réponse invalide ou un dépassement
interrompent le lecteur sans nouveau rattachement. Le budget est de 1 seconde à
l'ouverture, puis 250 ms par lecture, huit lectures au maximum. Les événements
de destruction/renouvellement du contexte et de détachement sont suivis. Les
réponses sont limitées à 8 Kio et leur cumul à 64 Kio ; un préfixe est conservé
si la taille est refusée. Une réponse en vol arrivée après un refus ne provoque
aucune commande suivante.

L'étiquette de document est construite côté hôte à partir du nonce de tentative,
du binding et de l'origine temporelle ; elle n'est pas une nouvelle horloge.
Les reçus Node restent imbriqués et compatibles avec le transport validé hier.
Le lecteur ne fournit pas de méthode de dessin de 60 secondes.

La fermeture détache uniquement la session CDP possédée. Un détachement non
confirmé reste un échec et n'est pas réessayé ni présenté comme réussi. Ce point
a été renforcé après le premier passage local ; la version finale comporte un
test dédié et a repassé les deux scénarios Chromium. Les preuves préliminaires
sont conservées mais ne servent pas à valider la version finale.

## Preuves et limites

Les 17 tests couvrent les identités, les changements pendant une lecture, les
contextes ambigus ou étrangers, les refus de protocole, les budgets, les délais,
la concurrence, les réponses tardives, les erreurs de fermeture, l'absence de
mutation du modèle et la conservation des entiers Node supérieurs à `2^53`.

Les deux scénarios finaux utilisent un vrai transport CDP vers des pages locales
interceptées, sans requête réseau extérieure. Le premier simule uniquement les
indicateurs Capacitor Android : ouverture, quatre lectures, contenu du document
inchangé, puis refus du rechargement sans requête ni rebinding. Le second omet
ces indicateurs et vérifie le refus d'une page Web ordinaire. Les quatre reçus
bruts et leurs SHA-256 sont vérifiés. Contextes et navigateur possédés sont fermés.

Les déclarations de numéro de série, PID, boot, package et APK sont synthétiques
dans ces tests. Leur forme est vérifiée, mais **leur provenance Android n'est pas
prouvée par JavaScript**. L'empreinte de précontrôle fournie par l'appelant devra
être recoupée par le lanceur natif. Les drapeaux de qualification native, précision
physique, alignement, calibration et performance restent faux. Aucun FPS, PSS ou
gain candidat n'est calculé. La compatibilité des commandes CDP avec la WebView
réelle reste à tester ; Chromium local ne la prouve pas.

## Suite concrète

Il reste à raccorder ce lecteur au transport natif et aux vérifications Android
existantes avant de proposer un court essai de lectures sur l'A53. Le transport
historique de `normal-isolated-bench-collector-local-2026-10-21/native-driver.mjs`
expose `call/close` et ignore les notifications CDP non associées à une réponse :
il ne peut donc pas être branché directement sur ce lecteur qui exige les
événements de contexte et `send/on/off/detach`. Il faudra un transport possédé
qui conserve ces notifications, sans contourner les contrôles d'identité natifs.
Ce lot ne constitue pas encore un lanceur de pilote A53 prêt à exécuter.

Ensuite seulement : vérifier les lectures natives, préparer la fenêtre Android,
qualifier les domaines/borne d'horloge et le coût de la mesure, puis comparer les
variantes. Three.js reste retenu ; la décision globale sur le candidat normales
reste ouverte.

## Conservation

Sources réutilisées épinglées, formatage et lint du lot vérifiés. L'équivalence
compilée des scripts et de l'expression évaluée est contrôlée après formatage.
Les suites produit inchangées ne sont pas rejouées : les 2 015 tests antérieurs
sont réutilisés par identité ; les sept défauts historiques de formatage restent
ouverts. Les cinq espaces Git et les travaux étrangers sont préservés. Commit
local autorisé, sans push ; pas de copie d'APK ou de pack terrain.

Preuves compactes :
[manifest du lot](experiments/native-document-clock-local-2026-10-23/manifest.json).
