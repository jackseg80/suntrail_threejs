# Fenêtre Android — pilote A53 de référence réussi

État vérifié le 24 octobre 2026. Après le premier refus conservé et l'ouverture
humaine de Banc, l'utilisateur demande explicitement : « Banc ouvert, lance un
nouvel essai ». Cette seconde tentative du même plan réussit ; aucun réessai
n'a été lancé automatiquement.

## Seconde tentative : résultat actuel

Identité : `window-pilot-20261024-dda621566762`. Plan inchangé :
`e66392f1fad727b96a2faf132ac358bc099d719b16c83fc94e5767d7ab8d1b4f`,
52 empreintes vérifiées avant lancement. A53 SM-A536B, référence Banc, PID 26021,
APK et activité au premier plan identiques avant/après ; boot stable.

| Contrôle                             | Observation native                                                 |
| ------------------------------------ | ------------------------------------------------------------------ |
| Fenêtre nominale                     | 60 000 ms                                                          |
| Appels de rendu retournés / compteur | 7 184 / 7 184                                                      |
| Relevés d'horloge du document        | 4 avant, 4 après                                                   |
| Enveloppes Node des huit lectures    | 30,0396 à 52,0489 ms, sous 250 ms                                  |
| Durée globale, nettoyage compris     | 64 165,7889 ms, sous 150 s                                         |
| Garde légère                         | maximum ~1,8 ms ; cumul ~449,9 ms                                  |
| Relevés complets hors dessins        | ~0,5 ms avant ; ~0,4 ms après                                      |
| Retard observé de fin                | ~1,3 ms                                                            |
| Contrôles d'image hors fenêtre       | ~14,1 ms avant ; ~19,7 ms après                                    |
| Commandes ADB                        | 24, sans installation ou écriture de fichier téléphone             |
| Nettoyage                            | module retiré, session détachée, socket fermé et forwarding absent |

L'image native est identique avant/après et conforme à l'empreinte attendue :
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.
Les 57 blocs de 128 échantillons au maximum reconstruisent exactement les
7 184 mesures. La caméra, les ressources, les méthodes et les anciennes fenêtres
du banc restent stables. Aucune frame supplémentaire du renderer n'est détectée
hors du décompte attendu pendant la fenêtre. Le budget de garde de 5 ms est respecté.

Le relevé d'entrée indique 73 % de batterie et 22,7 °C. Ce ne sont pas des mesures
d'autonomie ni une comparaison thermique. Aucun APK, réglage ou donnée utilisateur
modifié ; les autres SunTrail sont préservés. Aucune commande téléphone après
la vérification finale d'absence du forwarding. Le téléphone peut être débranché.

## Portée du succès et suite

Le pilote natif de référence passe ses contrôles d'exécution, d'image, d'horloge
et de nettoyage. **Les 7 184 appels ne prouvent pas autant d'images présentées.**
Le coût des gardes est publié et leur neutralité n'est pas acquise. Les huit
relevés partagent l'époque du document et des enveloppes monotones Node ; leur
précision physique et leur alignement avec le compositeur restent non qualifiés.

Aucun candidat n'a été exécuté dans ce lot : aucun gain de vitesse, mémoire,
GPU ou fluidité globale n'est déduit de ce seul essai de référence. Three.js
reste retenu. La suite peut se préparer en local : raccordement aux horloges
Android et aux frames présentées, puis coût d'observation/calibration avant A/B.
Aucun autre test A53 n'est lancé et les deux accords natifs sont consommés.

Les 510 reçus bruts sont conservés dans les sorties ignorées. Quatre blocs de
preuves utiles et leurs empreintes sont archivés ; les gros dumps système bruts
ne sont pas ajoutés à Git. Les cinq espaces Git et les modifications étrangères
sont préservés. Le lanceur et le code produit restent inchangés ; les 2 015 tests
produit sont réutilisés et les sept défauts historiques de formatage restent ouverts.

[Preuves de la seconde tentative](experiments/native-window-pilot-a53-2026-10-24-02/manifest.json).
Le texte ci-dessous conserve l'état historique du premier essai, antérieur à la
nouvelle autorisation et au succès actuel.

## Première tentative — refus conservé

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
