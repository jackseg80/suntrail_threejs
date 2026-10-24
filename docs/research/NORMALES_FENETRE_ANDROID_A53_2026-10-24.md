# Fenêtre Android — essai A53 arrêté avant la mesure

Le 24 octobre 2026, l'utilisateur autorise l'essai unique du plan
`e66392f1fad727b96a2faf132ac358bc099d719b16c83fc94e5767d7ab8d1b4f` :
« Oui, lance ; A53 et Banc prêts ». Les 52 empreintes du plan sont vérifiées
avant lancement. Identité d'essai : `window-pilot-20261024-f5927807c111`.

**L'essai ne valide pas la méthode native.** Il s'arrête après 11 commandes ADB
en lecture seule, en 1 815,1399 ms. La commande
`pidof com.suntrail.threejs.benchmark` échoue sans sortie : le processus Banc
n'est pas trouvé au moment du contrôle. Aucun réessai ni commande téléphone
supplémentaire n'est lancé après ce refus.

Le contrôle précédent a confirmé l'APK référence installé, SHA-256
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
Les vérifications modèle, SDK, utilisateur, éveil/déverrouillage et services
précèdent cette identité. Le premier plan et le boot n'ont pas été contrôlés
jusqu'au bout : le refus sur PID arrête la préparation avant ces étapes.

Il n'y a eu **aucune lecture d'horloge du document, aucun dessin, module injecté,
socket ou forwarding créé**, installation, fichier téléphone ou réglage modifié.
Aucun nettoyage de connexion n'était donc nécessaire. Les autres SunTrail ne
sont pas ciblés. Les tests locaux du lanceur restent valides ; cette tentative
ne fournit ni mesure de vitesse ni nouveau résultat sur le candidat normales.

La suite nécessite d'ouvrir exactement **SunTrail Banc**, de le laisser au premier
plan sur « Terrain de test prêt », puis de confirmer une nouvelle tentative du
même plan. L'accord présent est consommé par ce premier essai ; aucun lancement
automatique ne suit cette ouverture.

La revue locale des preuves passe, distinctement du pilote natif refusé. Les gros
dumps système restent dans les sorties ignorées ; l'archive conserve leurs
empreintes et uniquement les projections nécessaires. Le code du lanceur et du
produit est inchangé. Les cinq espaces Git et les modifications étrangères sont
préservés ; aucun push ou publication.

[Preuves et relais](experiments/native-window-pilot-a53-2026-10-24/manifest.json).
Rapport de préparation :
[lanceur vérifié localement](NORMALES_LANCEUR_FENETRE_ANDROID_PREPARE_2026-10-24.md).
