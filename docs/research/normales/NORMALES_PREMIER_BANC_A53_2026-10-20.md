# Premier essai de SunTrail Banc sur A53 — 20 octobre 2026

L'APK référence est installé et son activité démarre, mais le banc refuse sa
préparation avant le chargement du terrain. Aucun résultat de fluidité ni de
comparaison des normales n'est acquis par cet essai.

## Résultat observé

- A53 SM-A536B, Android SDK 36, WebView 155.0.8059.43 ; application distincte
  `com.suntrail.threejs.benchmark`, absente avant l'installation autorisée.
- Une installation et un lancement, sans remplacement, réinitialisation ou
  relance. APK installé identique à la référence vérifiée : SHA-256
  `7e158e2e308190a9b6ac2319fda58ca1f5bf20c9635e20e0dbe7f37e5c87fffb`.
- Plateforme Android et contexte WebGL 2 confirmés ; contexte non perdu.
- Préparation refusée : `Unexpected standard-lighting control allocation`.
  Le contrôle attendait une texture ; le moteur en déclare zéro, avec zéro
  géométrie et aucun terrain créé. L'API du banc n'est pas prête.
- L'interface « Préparation refusée » a été capturée et inspectée. Aucun
  échantillon de performance n'a été ouvert et aucun candidat n'a été installé.
- Aucune exception Java fatale dans les journaux limités à l'identité du Banc.
  Les clés localStorage/sessionStorage, bases IndexedDB et caches interrogés
  sont vides ; cela ne qualifie pas l'ensemble de l'isolation native.

Le premier lecteur d'identité s'était arrêté avant toute écriture, car Android
expose ici `appId` plutôt que `userId`. Seul ce lecteur a été corrigé ; l'APK
n'a pas été reconstruit. L'échec initial et les preuves suivantes sont conservés.

## Préservation et limites

Les identités des quatre installations SunTrail préexistantes sont identiques
avant installation, après installation et à la clôture : applicationId, version,
chemin du code et dates d'installation/mise à jour. Leurs données n'ont pas été
ciblées ; leur intégrité octet par octet n'a pas été mesurée. Les deux redirections
de diagnostic créées pour cet essai ont été retirées. Aucun arrêt d'application,
effacement de données ou changement de réglage utilisateur n'a été commandé.

Cette différence de compteur invalide l'hypothèse du contrôle local sur l'A53.
Sa cause graphique précise reste à démontrer. Elle ne prouve ni un défaut de
rendu du terrain, qui n'a pas été chargé, ni un gain ou une régression de vitesse.
Three.js reste le moteur retenu. Les qualifications du rendu Android complet,
de l'isolation native, du coût de capture et des performances restent ouvertes.

## Suite

Corriger en local le contrôle d'allocation de l'éclairage, en attribuant les
ressources réellement créées, puis vérifier référence et candidat. Ne pas
remplacer simplement la constante attendue par zéro et ne pas assouplir les
critères d'image ou le budget de capture de 5 ms. L'A53 n'est pas nécessaire à
cette préparation. Aucun nouvel essai ou mise à jour du Banc n'est lancé ici.

Les sources produit et Android restent inchangées. Les contrôles produit du lot
antérieur (2015 tests, TypeScript et lint) sont réutilisés ; le formatage global
reste en échec sur sept fichiers préexistants. Les contrôles de clôture portent
sur les nouveaux scripts et les documents, pas sur une nouvelle qualification
du produit.

Preuves locales : `outputs/progressive-terrain/normal-isolated-bench-reference-a53-2026-10-20/`,
notamment `quality.json`, `postflight.json`, `webview-diagnostic.json` et
`refusal-webview.png`. Archive exacte compressée :
`experiments/isolated-bench-reference-a53-2026-10-20/manifest.json`.
