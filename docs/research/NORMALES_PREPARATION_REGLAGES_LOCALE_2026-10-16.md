# Normales — préparation et vérification des réglages, 16 octobre 2026

**La préparation locale écrit désormais le format réellement lu par SunTrail et
vérifie 30 champs effectifs après démarrage. Six essais dans les deux applications
Web existantes restaurent exactement la valeur d'origine, y compris après un
échec volontaire du contrôle de profil. Aucun APK ou appareil n'est utilisé.**

Ce lot part de `1a8a5448` et traite le défaut trouvé dans le
[raccordement du garde](NORMALES_RACCORDEMENT_GARDE_LOCAL_2026-10-16.md).
Les anciennes campagnes ne sont pas modifiées ou relancées. Three.js, les sources
produit et les budgets de mesure restent inchangés.

## Préparer le profil, puis vérifier son application réelle

Le contrat est extrait par analyse syntaxique des déclarations de
`CURRENT_SETTINGS_VERSION`, `PRESETS.balanced` et `STORAGE_KEYS.SETTINGS` dans les
sources actuelles. Seules les valeurs littérales nécessaires sont admises ; aucune
évaluation du code ou valeur de repli silencieuse. Les sources sont épinglées par SHA.

Le profil local utilise `suntrail_settings`, version `5.10.0`, preset Équilibré,
Swisstopo, 2D et zoom 14 aux coordonnées suisses prescrites. Il ne dépend pas du
profil entrant. L'original est conservé comme une chaîne opaque, sans migration
ni normalisation, et n'est jamais interprété pour reconstruire la restauration.

Au démarrage, `appInit` appelle `loadSettings()`, puis réapplique le preset.
Le contrôle compare donc **30 champs de l'état réellement chargé**, et pas
seulement le JSON demandé : résolution, portée, ombres/résolution d'ombre,
limite de DPR, couches, densités, limites de construction/zoom, délais,
brouillard, preset/source/mode, zoom et coordonnées initiales. Une valeur
manquante ou différente produit un refus, sans tolérance numérique ajoutée.

Le preset Équilibré standard active notamment végétation, POI, bâtiments,
hydrologie et météo. Inscrire leurs valeurs à `false` dans le JSON ne les
désactive pas après `applyPreset('balanced')`. Le nouveau contrat attend les
valeurs du vrai preset et ne prétend pas conserver l'ancien souhait contradictoire
« Équilibré avec ces couches désactivées ». Cela définit ce banc local ; aucun
nouveau scénario natif n'est implicitement autorisé.

La date solaire, l'exagération de relief non persistée dans ce format, la pose
rendue, les dimensions/DPR réels, le cache et les données terrain restent des
conditions distinctes à définir et vérifier dans un éventuel protocole futur.
Le contrôle du profil ne les remplace pas.

## Préservation et échec

Les helpers de stockage ne peuvent écrire que `suntrail_settings`. Ils ne vident
jamais localStorage et ne modifient pas le statut Pro ou les autres données.

1. Lire la valeur initiale exacte, y compris `null`, chaîne vide ou JSON illisible.
2. Vérifier qu'elle n'a pas changé avant de préparer le profil ; écrire puis relire.
3. En cas d'échec d'écriture, tenter le retour à l'original seulement si la valeur
   courante est l'original ou la valeur préparée connue. Une autre valeur provoque
   un refus de l'écraser. Une erreur de rollback reste une erreur explicite.
4. Pour restaurer après l'essai, quitter le document applicatif, lire la valeur
   courante comme témoin et vérifier ce témoin avant de restaurer l'original.
5. Vérifier la chaîne originale, puis fermer le contexte de test.

Dans le navigateur, la préparation s'effectue depuis une page neutre appartenant
au serveur local, avant d'ouvrir l'application. Aucun script d'initialisation
persistant ne peut réappliquer le profil après restauration. Le document de
l'application est déchargé avant la restauration : son timer de sauvegarde
ne doit plus être actif dans ce contexte. Le contrôle relit encore la valeur
après 350 ms et un rechargement de la page neutre.

Ces comparaisons détectent les conflits observés ; elles ne constituent pas un
verrou transactionnel entre plusieurs onglets/processus. Le banc possède son
contexte navigateur isolé. Un futur conducteur appareil doit garantir son propre
exclusivisme et conserver les sauvegardes privées de fichiers déjà requises.
La preuve acquise ici est une **égalité de chaîne DOM pour une clé**, pas une
restauration d'octets de fichiers Android ou de toute la base WebView.

## Vérifications acquises

| Contrôle                                 | Résultat                                                                                                                                                                                                                                        |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helpers et gardes Node                   | **16 tests passent** : valeurs absente/vide/invalide/ancienne/formatée Unicode, conflits, refus d'écriture, rollback partiel ou échoué, refus d'écraser une valeur inconnue, restauration ignorée, clés interdites et admission de chaque champ |
| Vrais modules du produit                 | **2 tests passent** avec `loadSettings` et `applyPreset` ; correspondance du contrat au vrai preset, démonstration de l'inefficacité des clés séparées et refus d'une attente de couche incompatible                                            |
| Vraies applications minifiées existantes | **6 contextes passent** : référence/candidat × original absent/invalide/formaté ; 30 champs admis, aucune erreur de page, restauration exacte après fermeture du document applicatif                                                            |
| Échec contrôlé après admission           | Dans les deux cas « original invalide », une modification effective de `RANGE` est refusée ; la restauration exacte suit dans le `finally`                                                                                                      |
| Autres clés protégées                    | Marqueur étranger Unicode, ancien `LAST_ZOOM` et statut Pro synthétique restent identiques                                                                                                                                                      |

Les compilations Web du lot précédent sont vérifiées par empreintes et réutilisées
sans reconstruire leurs fichiers, copier un pack ou créer d'APK. Le navigateur
utilise des profils synthétiques ne contenant aucune donnée utilisateur et bloque
le réseau externe. Le terrain final, l'offline avec pack, les PSS/FPS et l'énergie
ne sont pas mesurés.

Deux erreurs de banc sont conservées : l'extracteur initial parcourait des presets
inutiles non littéraux ; il cible maintenant uniquement Équilibré. Un premier
lancement d'intégration s'est arrêté avant tout test parce qu'une URL transformée
Vite n'était pas une URL de fichier pour Node ; le chemin de fixture a été corrigé.
Les helpers et les résultats qualifiés sont archivés séparément de ces arrêts.

## État et suite

**Le défaut de préparation des réglages est corrigé et qualifié localement.**
Le helper est réutilisable pour un futur conducteur, mais les anciens lanceurs
natifs restent intacts et consommés : ce lot ne les raccorde ni ne les autorise.
Les originaux privés et les restaurations historiques ne sont pas réécrits.

Cette étape clôt la correction du profil. Avant tout nouvel essai A53, il reste
à définir une admission cohérente du coût et des effets de préparation : contrôle
complet/empreinte, retour mémoire, horloges physiques et collecte PSS/présentations.
La prochaine décision porte sur ce protocole de mesure, plutôt que sur une autre
variante de capture ou un APK. Le refus historique à 5,6 ms contre 5 ms demeure
un refus ; aucun résultat mémoire/fluidité global n'est acquis par ce lot.

[Archive des preuves](experiments/normal-settings-local-2026-10-16/manifest.json).
Syntaxe, lint et conservation sémantique après formatage sont vérifiés. Les cinq
espaces Git et les travaux étrangers sont préservés. Aucune suite produit globale
inchangée relancée, aucun accès téléphone, installation, push ou publication.
