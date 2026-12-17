# Lecture d'horloge du document réussie sur A53 — 24 octobre 2026

Le pilote réussit sur la référence de SunTrail Banc : **quatre lectures complètes
de 33,8733 à 39,4147 ms**, sous le plafond de 250 ms ; durée globale **3 595,5491 ms**,
nettoyage compris. APK, PID, premier plan et boot restent identiques, le socket
ferme proprement et la seule redirection créée est supprimée puis son absence
vérifiée. Aucun APK installé, réglage modifié, fichier téléphone écrit ou dessin
demandé. **Ce succès court ne qualifie pas encore précision physique, calibration
ou gain de fluidité.**

## Tentatives et autorisations

Le propriétaire demande « continue, A53 branché » après présentation du plan.
Le premier essai s'arrête au précontrôle en 2 069,3079 ms : la recherche du processus
`com.suntrail.threejs.benchmark` échoue. L'APK attendu avait été recoupé, mais aucun
PID n'est admis ; aucune lecture de l'horloge, connexion CDP ou redirection n'est
ouverte. Onze commandes en lecture seule, aucun postcontrôle après l'échec.
Ce refus reste conservé ; il ne sert pas de mesure de performance.

Après demande d'ouverture de Banc, le propriétaire répond « Banc ouvert, reprends
le contrôle ». Une tentative neuve exécute le même plan scellé, avec cette nouvelle
demande humaine enregistrée. Aucun réessai automatique n'a lieu.

Plan exécuté, sources vérifiées avant chaque tentative :
`25cf45ef3d83baa84a030d5653f3d284236eaad1d2f5a54fbc554e49a24c1372`.
Aucun correctif ou changement de contrat ne sépare préparation et exécution.

## Observations du passage réussi

- A53 `SM-A536B`, SDK 36, utilisateur 0, réveillé et déverrouillé selon les gardes
  exécutées. Banc au premier plan, batterie 70 %, température déclarée 24 °C.
- APK Banc de référence
  `7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`, PID `2279`
  et activité de premier plan identiques avant/après.
- Boot avant/après : `90ebd569-78b7-4d28-ab71-b4c6508c4d72`, identique.
- Page exacte `https://localhost/app.html?mode=test`, cible/frame, loader et contexte
  unique liés ; même origine temporelle et même étiquette de document. Capacitor
  Android réel et l'évaluation fixe avec `throwOnSideEffect` sont acceptés ici.
- Vingt-quatre commandes ADB, plus les échanges HTTP/WebSocket/CDP. Aucun lancement
  ou arrêt d'application, installation, navigation ou effacement de données.
  La seule redirection créée/supprimée est `tcp:13900` vers le PID vérifié ; les
  listes de redirections sont vides avant et après.

| Lecture | Enveloppe hôte Node complète |
| ------- | ---------------------------- |
| 1       | 39,4147 ms                   |
| 2       | 34,9511 ms                   |
| 3       | 33,8733 ms                   |
| 4       | 34,4430 ms                   |

L'ouverture comprend un sondage initial hors de ces quatre lectures. Ces enveloppes
incluent les contrôles de cible/frame et les échanges distants ; ce ne sont pas
des temps de rendu ou de calcul du moteur. Les lectures sont rapprochées : elles
ne bornent pas une fenêtre de 60 secondes et ne démontrent ni dérive longue ni
précision physique. Les valeurs décimales ne prouvent pas leur précision physique.

Qualification native globale, bornes physiques, alignement JS/compositeur,
calibration du coût d'observation, FPS/PSS et gain candidat restent non qualifiés.
Aucun seuil de garde légère à 5 ms n'est déclaré réussi par ces lectures plafonnées
à 250 ms. Three.js reste retenu.

## Suite et conservation

La connexion fonctionne pour ces lectures courtes sur la WebView réelle. Suite
locale : préparer la fenêtre Android et son raccordement aux ancres, en gardant
domaines et limites explicites ; le runtime réservé au navigateur Web ne doit pas
être réutilisé silencieusement. Le pont physique et la calibration précèdent
toujours l'A/B. Aucun autre test ou commande téléphone après clôture.

Les deux tentatives sont conservées. Les journaux système bruts restent dans les
sorties locales ignorées. L'archive Git contient les reçus lecteur/CDP, des projections
ciblées et les SHA-256 des journaux bruts ; les gros dumps sans rapport ne sont
pas commités. Les projections ne sont pas une preuve brute exhaustive. Aucun APK
ou pack terrain recopié.

Le défaut d'encodage des accents du bilan et du rapport de préparation précédent
est également corrigé de façon réversible. Le texte historique du bilan est
recoupé avec la version lisible antérieure, hors mise en page Markdown et section
du pilote préparé. Aucun code ou plan exécuté n'est modifié par cette réparation.

Les quinze tests et deux scénarios locaux sont réutilisés après empreintes
inchangées. Pas de suite produit rejouée ; sept défauts historiques de formatage
restent ouverts. Cinq espaces Git et travaux étrangers préservés. Commit local
du rapport et des preuves, sans push. Les deux accords natifs sont consommés.

Preuves compactes :
[manifest du lot](experiments/native-clock-pilot-a53-2026-10-24/manifest.json).
