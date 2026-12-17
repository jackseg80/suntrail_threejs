# Normales — validation visuelle séparée du chronométrage, 21 octobre 2026

Le prototype du nouveau contrat passe **16 tests et six scénarios Chromium/CDP**.
Il sépare les images complètes des fenêtres de dessin, conserve la limite de
5 ms pour chaque instantané d'état et vérifie trois états sur au moins une
seconde entre image et chronométrage. **Aucun nouvel accès A53, APK ou changement
produit. Aucune calibration ou amélioration de fluidité native acquise.**

Base : `5a5db2718d93138201646b29618d0e4725120491`. Les captures d'image A53 à
29,8 et 12,8 ms restent des refus sous leur ancien plafond actif de 5 ms.
Leurs résultats ne sont pas réanalysés comme des succès de ce contrat.

## Changement explicite de contrat

| Contrôle                           | Contrat préparé                                                                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Instantané d'état du petit banc    | Coût mesuré, refus au-delà de 5 ms                                                                                                     |
| Image complète                     | Exactement 640 × 480 × 4 octets, SHA-256 attendu, hors dessins chronométrés ; coût actif et coût complet publiés, délai propre de 10 s |
| Plafond actif de 5 ms pour l'image | Ne s'applique pas à cette nouvelle méthode ; anciens essais inchangés et toujours refusés                                              |
| Stabilité observable               | Trois lectures, espacées de 550 ms, même signature de ressources, durée totale entre 1 et 5 s ; aucun recommencement de la série       |
| Pilote hôte                        | 60 s partagées avec contrôles d'entrée, transport, analyse et fermeture de la redirection détenue                                      |

Le délai d'image est vérifié au retour des appels synchrones et borne aussi
le hachage ; il n'interrompt pas une instruction graphique déjà bloquante.
Le délai hôte reste indépendant. Une phase trop lente termine le passage ;
elle ne donne pas droit à un nouvel essai favorable.

Ce contrat change l'admission du **contrôle visuel**, pas la limite historique
de lecture des métadonnées, le code produit, l'APK ou ses paramètres. Le nouvel
identifiant `reference-separated-method-pilot-only` et une acceptation explicite
du changement sont requis par le lanceur ; un ancien accord ne convient pas.
Aucune autorisation ou tentative Android n'est créée par cette préparation.

## Séquence exécutée

Origine et état initial admis → image complète → 60 dessins préparatoires →
deuxième image → trois lectures de stabilité → 120 dessins chronométrés →
troisième image → origine et état final vérifiés.

Le contrôle visuel lit le framebuffer existant, sans dessin ajouté, tampon GPU
persistant ni changement de caméra. Il refuse une liaison de tampon étrangère,
un état GL erroné ou un numéro d'image différent, y compris si ce changement
survient pendant le hachage. Les signatures de propriétaires sont figées en
texte dès leur lecture ; une mutation d'un tableau partagé ne peut pas réécrire
la référence initiale avant comparaison. Les trois SHA-256 doivent être exacts.

Les lectures de stabilité comparent les ressources et contenus décrits par le
petit instantané : génération, tuiles, maillages, textures/géométries, compteurs
de transport, identifiants, formats, témoins raster, LUT d'éclairage et origine
admise. Un changement arrête avant la fenêtre chronométrée. Cela ne prouve pas
une identité permanente entre chaque lecture, ni l'absence de temporaires ou
d'effets invisibles du pilote graphique.

Les fenêtres réutilisent le dessinateur réel et l'observateur précédent. Aucun
contrôle d'image ou d'état ne s'exécute à l'intérieur ; les compteurs du banc
vérifient l'absence de travail lourd et de transport. Les méthodes de rendu et
de programmation des callbacks sont restaurées exactement. Les données sont
des durées de soumission et une cadence JavaScript, pas des présentations écran,
un temps GPU ou une mesure de fluidité produit déjà admise.

## Vérifications locales

Les 16 tests couvrent notamment : acceptation explicite d'une image de 20 ms
uniquement dans le nouveau contrat, maintien du plafond d'état à 5 ms,
délai d'image, buffer étranger, erreurs GL, redraw pendant copie ou hachage,
signature incomplète, changement de propriétaire par alias, série de stabilité
non relancée, visibilité, délai commun, ordre des phases et rejet de l'ancien
identifiant de contrat. Les versions intermédiaires restent archivées ; la
version finale est `unit-v4.json`.

Les six scénarios utilisent le vrai transport HTTP/WebSocket CDP et WebGL,
avec **toutes les opérations ADB simulées** :

- Succès normal : images exactes, trois captures actives d'environ 2,0, 6,7 et
  6,9 ms ; état stable sur 1 110 ms ; fenêtres de 60/120 dessins, passage d'environ
  4,11 s.
- Succès avec coût visuel synthétique : 12 ms d'attente active sont ajoutées à
  chaque vraie lecture de pixels, uniquement dans ce cas de test. Les trois
  images restent exactes, avec coûts actifs d'environ 14,6–16,2 ms ; état stable
  sur 1 120 ms, passage d'environ 4,17 s. Ce cas vérifie la séparation du contrat,
  **pas la neutralité** du travail ajouté sur la mesure suivante.
- Cache modifié, image attendue incorrecte, Android exigé dans Chromium Web et
  banc déjà échantillonné : quatre refus, aucune nouvelle fenêtre ouverte. Le
  marqueur du cache modifié est conservé.

Les captures des deux succès portent sur les images numérotées 14, 74 et 194.
Il n'y a aucun redraw causé par la capture. Ni ces durées ni leur différence ne
sont utilisées pour revendiquer un bénéfice candidat ou une absence de perturbation.
Les faits finaux sont dans `browser-v2.json`.

## Calibration et limites conservées

La stabilité de trois instantanés n'est pas une preuve de neutralité de la
préparation ou du retour de la mémoire à son niveau antérieur. Aucun PSS natif,
indicateur indépendant de présentation ou intervalle physique d'horloge n'est
ajouté dans ce lot. Ces admissions restent explicitement fausses.

Le [protocole de calibration du 16 octobre](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md)
reste distinct : cinq paires alternées de 60 s par question, indicateur commun
indépendant et intervalles d'écart entièrement dans ±1 %. Le plan local de
calibration reprend ces paramètres et marque son exécution désactivée tant que
les indicateurs, les horloges et les collecteurs nécessaires manquent. Ce
prototype ne qualifie ni l'étape A globale, ni B, ni une comparaison C.

Les sources produit sont inchangées ; les 2 015 tests, types et lint antérieurs
sont réutilisés après contrôle de leur identité. Les sept défauts de formatage
préexistants restent ouverts, sans nouveau succès global annoncé. Les nouveaux
modules et leur assemblage sont contrôlés séparément ; sources exécutées,
observateur initial et reconstruction depuis les sources formatées sont conservés.

## Prochaine étape

Présenter ce changement explicite avant un éventuel pilote technique de
référence sur l'A53, sans installation ni réglage. Même un succès n'admettrait
que la chaîne de séparation dans ce profil de quatre tuiles. La calibration
requise avant une comparaison du candidat resterait ouverte. Aucun téléphone
n'est nécessaire pour revoir la proposition ou poursuivre les collecteurs locaux.
Three.js reste retenu ; les gains de fluidité et de mémoire totale sont inconnus.

Preuves : `outputs/progressive-terrain/normal-bench-separated-local-2026-10-21/`.
Archive : `experiments/bench-separated-local-2026-10-21/manifest.json`.
