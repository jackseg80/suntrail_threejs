# Normales — APK des contrôles préparés, 12 octobre 2026

**Les deux nouveaux APK Diagnostic sont construits, signés et vérifiés en local.
Ils regroupent les contrôles de résidence, de contenu et de fenêtre. Aucun APK
n'est installé et aucune mesure A53 supplémentaire n'est acquise.** Three.js
reste le moteur ; le candidat RG/gardes reste expérimental.

## Binaires vérifiés

| Variante  |         Taille APK | SHA-256                                                            |
| --------- | -----------------: | ------------------------------------------------------------------ |
| Référence | 654 680 465 octets | `23f13f6a0a0b06709f9251d2716b88938dfd2f8276dc364136bf74343f5bd783` |
| Candidat  | 654 680 465 octets | `29b25e066321a1c7f31f2d08f1fc22a38b931135d1deabd31870503b125453b2` |

Les APK utilisent `com.suntrail.threejs.diagnostic`, nom SunTrail Diagnostic,
version native 5.92.2-diagnostic/code 920. Le certificat debug vérifié reste
`b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Signature et alignement natif 16 Kio sont contrôlés avec les outils SDK existants.

Les **546 contenus natifs** sont identiques au donneur signé déjà qualifié.
Les **67 fichiers web** de chaque variante sont remplacés intégralement et
revérifiés dans le ZIP final, sans doublon. Le worker terrain et le chunk Three.js
de chaque variante restent **strictement identiques à son APK précédent**.
Les gardes GPU révision 2 du candidat sont conservées. Les modifications portent
sur les contrôles de diagnostic, pas sur le comportement produit.

Le pack Suisse v6 unique de chaque APK reste stocké sans compression,
620 200 343 octets, SHA-256
`ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.
Ses données sont lues depuis la copie canonique ; il n'est pas recopié dans les
répertoires web ou un nouveau worktree. Les anciens APK sont conservés et leur
empreinte est revérifiée lors du contrôle indépendant.

## Vérification du code livré

Les sources des contrôles et leurs qualifications locales sont revérifiées par
SHA avant construction. Le journal Vite conserve les empreintes finales des
quatre modules observés ; elles doivent correspondre aux assemblages TypeScript
déjà validés. Les budgets Capacitor et PWA passent pour les deux variantes.

Dans Chromium installé, les deux **applications minifiées complètes** démarrent
sans exception de page. En `mode=test`, le manifeste résident, le fingerprint et
l'horloge sont présents. Une soumission réelle de la scène de l'application est
demandée pour vérifier le callback, son nonce et sa restauration. Hors mode test,
les deux bridges de diagnostic sont absents.

Ce rendu unique est un test de raccordement : il ne qualifie pas les terrains,
les sources offline, le coût du contrôle, les présentations Android ou les FPS.
Les connexions externes sont bloquées pendant le test navigateur. Les mesures
de contenu/cache ne sont pas déclarées admises à partir d'un démarrage à froid.

La coque Android est réutilisée sans compilation Gradle et le contenu web est
reconstruit. Le packager validé est repris, avec uniquement le nom des APK finaux
adapté. Une première vérification anti-copie était trop large et rejetait le pack
de fond Europe de 20 784 121 octets, attendu parmi les assets. Elle a été corrigée
pour cibler le gros pack Suisse ; le web de référence déjà construit a été
conservé, vérifié puis utilisé sans reconstruction.

## Disque et conservation

Le disque D passe de **16,06 à 14,78 Gio libres** pendant ce lot. Les deux APK
finaux représentent environ 1,22 Gio ; les fichiers web et signatures détachées
expliquent le reste. Les quatre APK intermédiaires `unsigned/aligned` sont
supprimés seulement après vérification, dans leurs répertoires propres. Aucun
autre APK, pack ou workspace n'est supprimé.

Les sources produit, les cinq workspaces et les fichiers étrangers sont conservés.
Les APK et les signatures détachées restent hors Git ; les petites preuves,
sources de préparation et empreintes sont archivées puis commitées. Aucun push,
publication ou accès téléphone.

## Suite

Préparer le pilote court de ces APK et sa restauration exacte, puis obtenir
l'autorisation distincte d'installation Diagnostic. Le pilote doit qualifier le
coût des nouveaux contrôles, la résidence/contenu et les ancres d'horloge ; il
ne doit pas devenir une campagne de gain RAM/FPS tant que ces admissions échouent.
Voir le [protocole préparé](experiments/normal-measurement-apks-2026-10-12/PROTOCOL.md).

La précision/dérive d'horloge reste un modèle local, non une borne matérielle
validée A53. Le hash de préparation alloue temporairement de la mémoire et doit
rester hors fenêtre, avec stabilisation avant PSS. Les paires répétées, la PSS et
la décision d'adoption restent ouvertes.

Preuves : [manifest des archives](experiments/normal-measurement-apks-2026-10-12/manifest.json).
APK locaux : `outputs/progressive-terrain/normal-measurement-apks-2026-10-12/`,
sous `reference/` et `candidate/`.
