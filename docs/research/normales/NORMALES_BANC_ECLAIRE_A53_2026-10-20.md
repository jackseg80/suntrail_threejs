# Référence du banc éclairé sur A53 — 20 octobre 2026

La référence corrigée de SunTrail Banc charge ses quatre tuiles et affiche le
terrain sur l'A53. La sonde d'éclairage passe désormais sur cet appareil. Ce
contrôle initial ne mesure pas la vitesse et ne clôture pas la comparaison.

## Mise à jour autorisée

Accord humain : « Oui, mets à jour et contrôle la référence ». L'APK entrant
était la première référence connue du Banc. Une seule mise à jour en place et
un seul lancement ont été effectués, sans réinitialisation, suppression de
cache, relance ou installation du candidat. APK installé vérifié : SHA-256
`c1cc11ce1c6081f4393c32a8a18f75bc6b61af2a7d7ea2a147c457163775e6e0`.

A53 SM-A536B, SDK36, WebView155.0.8059.43 ; appareil déverrouillé et aucun service
de suivi/REC/guidage détecté avant l'action. Identifiant applicatif et date de
première installation du Banc conservés. Les quatre autres installations
SunTrail gardent leurs identités et versions entre les lectures avant et après.
Leurs données n'ont pas été ciblées ; leur intégrité octet par octet n'a pas été
mesurée. Aucun changement de réglages utilisateur commandé.

## Rendu confirmé

- Plateforme Android native, contexte WebGL2 non perdu, état `rendered`/`ready`,
  génération1, variante référence. Quatre chargements et réponses ; témoins des
  rasters et normales conformes au profil réel Suisse épinglé.
- Sonde DFG_LUT16×16 avec sampler actif et allocation vivante, puis exactement
  une texture et zéro géométrie après libération de la sonde. Les quatre tuiles
  partagent cette même ressource ; treize textures et une géométrie au total.
- Quatre appels de dessin et 9216 triangles. Lecture du framebuffer sans erreur
  GPU : 54505 pixels différents du fond, sur un canvas640×480 entièrement opaque.
  Compteur de rendu14 inchangé avant et après cette lecture ; aucun redessin demandé.
- Le PNG extrait du canvas et la capture Android ont été inspectés visuellement :
  la carte et son relief sont présents. L'activité au premier plan a été confirmée
  comme étant le Banc avant de prendre la capture Android.
- La première capture obtenue par le protocole WebView montrait seulement le fond
  et « Terrain de test prêt ». Les compteurs seuls ne suffisaient donc pas.
  Cette capture est conservée avec les deux preuves visuelles suivantes ; la
  cause exacte de sa différence de contenu n'a pas été démontrée.

Le SHA-256 du framebuffer natif est
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.
Il constitue une observation de référence sur ce GPU ; aucune identité pixel
avec SwiftShader ou avec un candidat natif non testé n'est revendiquée.

Les journaux limités à l'identité du Banc ne contiennent pas d'exception Java
fatale. Les deux redirections de diagnostic créées par cet essai ont été retirées.
Aucune fenêtre de performance ouverte ; aucun geste ou témoignage humain testé.

## Point à régler avant une reprise comparative

Après ce premier chargement, les stockages localStorage/sessionStorage et
IndexedDB interrogés sont vides, mais deux caches propres à l'origine du Banc
existent : `suntrail-offline-zones` vide et `suntrail-tiles-v30` contenant exactement
les quatre images couleur des fixtures. Ils ont été conservés intégralement.

Le pilote actuel exige une origine vide avant démarrage. Par lecture de sa
condition d'entrée, une nouvelle entrée avec ces caches serait refusée. Aucune
relance n'a été faite pour provoquer ce refus. La reprise native et la
comparabilité des départs ne sont donc pas encore qualifiées.

Prochaine action locale : traiter cette interaction entre les caches propres au
banc et son admission, sans effacer les caches du téléphone ni accepter des
données inconnues. Examiner `fixed-bootstrap.ts`, `data-source.ts`, les imports
du worker et `src/modules/tileLoader.ts` dans une nouvelle copie expérimentale.
Conserver les profils, contrôles de contenu et critères de mesure stricts.
Une fois cette préparation validée, préparer les APK avant tout nouvel essai.

Three.js reste le moteur retenu. Isolation native complète, répétabilité des
départs, coût de capture≤5ms et comparaison CPU/PSS/énergie restent ouverts.
La cause précise de l'ancien contrôle non éclairé à zéro texture reste une
hypothèse ; le succès du nouveau contrôle est, lui, observé sur A53.

## Preuves et clôture

Source et APK restent inchangés pendant ce contrôle. Les six cycles Web,
26 gardes et 2015 tests précédents ne sont pas rejoués. Les nouveaux scripts
de lecture et de clôture sont contrôlés séparément ; le contrôle global produit
conserve ses sept problèmes préexistants de formatage.

Dossier `outputs/progressive-terrain/normal-isolated-bench-lighting-reference-a53-2026-10-20/` :
autorisation, préflight, mise à jour, identité installée, lancement,
`webview-diagnostic.json`, `pixels-diagnostic.json`, `native-screen.png`,
`canvas-readback.png`, `terrain-webview.png`, postflight et quality.
Archive `experiments/isolated-bench-lighting-reference-a53-2026-10-20/manifest.json`.
L'essai est clos. Ne pas rejouer les lanceurs consommés. Le Banc reste affiché ;
l'A53 peut être débranché pour la préparation locale suivante.
