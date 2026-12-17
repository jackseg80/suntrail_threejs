# Canal CDP avec événements raccordé au lecteur — 23 octobre 2026

Le nouveau canal de connexion est raccordé au lecteur du document Android préparé
précédemment. **15 tests et deux scénarios Chromium avec de vraies connexions
WebSocket locales passent. Aucun accès A53, APK ou code produit modifié.**
Ce résultat résout la perte des notifications dans l'ancien transport ; il ne
constitue pas une mesure de performance Android.

## Implémentation

`OwnedClockTransport` expose `send/on/off/detach` et transmet les notifications de
création, destruction et nettoyage des contextes, ainsi que le détachement du
débogueur. Les notifications ne sont plus confondues avec les réponses indexées.
Le lecteur reçoit donc le contexte créé avant l'acquittement de `Runtime.enable`
et peut refuser une page rechargée sans tenter une nouvelle requête.

La connexion exige un endpoint canonique fourni par l'appelant, de la forme
`ws://127.0.0.1:port/devtools/page/id`, lié à un identifiant exact. Aucune découverte,
redirection ADB, navigation, installation ou sélection de remplacement n'est
effectuée. L'ancien `native-driver.mjs` reste intact. `connectClockSession`
assemble ce transport et le lecteur existant, avec nettoyage de la connexion
possédée si l'ouverture du lecteur ou sa construction échoue.

Le canal permet seulement `Target.getTargetInfo`, `Page.getFrameTree`,
`Runtime.enable` et l'expression fixe d'horloge du lecteur, dans son contexte lié,
avec `throwOnSideEffect`. Il refuse l'évaluation arbitraire. Il impose une requête
en vol, 64 requêtes au maximum, 64 Kio par message, 1 Mio cumulé et 512 messages.
Les autres notifications sont ignorées avec métadonnées de taille/méthode,
sans conserver leur contenu. Les réponses inconnues, dupliquées, erronées ou
hors délai provoquent un refus terminal. Les refus de taille ou de JSON conservent
le préfixe ou le texte disponible.

L'ouverture est plafonnée à 2 secondes, chaque échange à 250 ms, et la confirmation
de fermeture à 1 seconde. Le signal d'annulation global vient de l'appelant.
Un échec ne déclenche ni reconnexion ni réessai. La fermeture concerne seulement
le socket possédé et exige le signal de fermeture propre ; une fermeture ambiguë
ou sa journalisation en échec restent un échec, sans deuxième demande de fermeture.

## Vérifications

Les 15 tests couvrent notamment le routage des notifications avant réponse,
les identités d'endpoint, le refus des méthodes arbitraires, JSON/taille,
réponses inconnues ou dupliquées, délais, concurrence, annulation, détachement,
budgets cumulés et erreurs de journalisation/fermeture. Un serveur WebSocket
local réel vérifie aussi qu'une identité d'application refusée après connexion
ferme cette connexion sans envoyer de requête CDP.

Les tests de fermeture ont été ajustés pour attendre explicitement l'événement
côté serveur et pour conserver comme échec une erreur du journal, même après
fermeture physique. Les journaux intermédiaires sont conservés ; le passage
admis est `transport-tests-pass.txt`, 15 succès et aucun échec. Aucun ancien refus
appareil n'est réinterprété.

Les deux scénarios de bout en bout utilisent le port de débogage d'un Chromium
créé par le test, un socket direct et le lecteur existant inchangé. Les pages sont
interceptées localement ; aucune requête extérieure ne passe. Le premier scénario
simule les indicateurs Capacitor Android : contexte reçu avant réponse, quatre
lectures valides, contenu du document inchangé, puis rechargement refusé avant
toute nouvelle requête sur le fil. Le second vérifie qu'une page Web sans ces
indicateurs est refusée. Les quatre reçus bruts et leurs SHA-256 sont vérifiés.
Les deux sockets ferment proprement, puis les contextes et le navigateur possédés.

## Limites et suite

Les déclarations package/PID/APK/boot et les indicateurs Android restent simulés.
Le code ne prouve pas l'identité Android à partir d'une URL ou d'un hash déclaré.
Le lecteur, le transport et leur assemblage sont maintenant vérifiés ensemble
localement, mais **le lanceur A53 avec précontrôle natif n'est pas encore assemblé**.

La prochaine étape locale est de raccorder l'assemblage au précontrôle Android
existant : application au premier plan, APK/PID, boot, cible et redirection
possédée, budget global et postcontrôle. Il faudra ensuite une autorisation
scopée pour un court contrôle de lectures sur l'A53. Aucun accord natif passé
n'est réutilisé pour cette étape. La fenêtre de dessins Android, les domaines
physiques, précision/dérive, calibration et comparaison A/B restent ouverts.
Three.js est conservé ; aucun FPS, PSS ou nouveau gain candidat n'est ajouté.

Les sources réutilisées sont épinglées. Formatage et lint du lot passent, avec
équivalence compilée entre scripts exécutés et formatés. Les suites produit
inchangées sont réutilisées par identité ; sept défauts historiques de formatage
restent ouverts. Les cinq espaces Git et les travaux étrangers sont préservés.
Commit local autorisé, sans push. Aucun APK ou pack terrain recopié.

Preuves compactes :
[manifest du lot](experiments/native-cdp-events-local-2026-10-23/manifest.json).
