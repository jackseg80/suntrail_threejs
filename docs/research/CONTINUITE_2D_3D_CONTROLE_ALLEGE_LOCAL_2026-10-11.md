# Continuité 2D→3D précoce : contrôle allégé, 11 octobre 2026

La référence actuelle reste retenue ; le prototype de continuité n'est pas intégré et aucun changement de moteur n'est proposé. Ce lot allège seulement l'instrumentation qui a interrompu l'essai A53 précédent. Aucun téléphone n'a été utilisé, aucun APK ou pack n'a été construit ou copié.

## Problème et modification

La [tentative A53 précédente](CONTINUITE_2D_3D_PRECOCE_A53_RESULTATS_2026-10-10.md) a été arrêtée avant la 3D après un contrôle de 65,8 ms, au-delà de son budget de 5 ms. La cause interne n'était pas enregistrée et ne peut pas être déduite de cette valeur.

Le contrôle précédent lisait la géométrie du bouton à chaque vérification après disponibilité de l'interface, y compris sans image opaque dans la grille. Lorsque la grille était partielle, il pouvait recopier l'intégralité des événements et ressources des diagnostics à chaque frame. `getTileDiagnosticSnapshot()` dans `src/modules/tileDiagnostics.ts` confirme cette copie ; cela ne prouve pas qu'elle explique les 65,8 ms de l'essai.

Le nouveau contrôle filtre d'abord les propriétés vivantes des tuiles : présence d'images 2D réelles opaques, chargements restants, absence de fondu. Pour le candidat, un premier filtre vérifie également grille, images opaques, profil et pose. Les états déjà incompatibles évitent ainsi la copie des diagnostics et la lecture de géométrie.

Les copies détaillées sont espacées d'au moins **100 ms** lorsque le départ partiel pourrait convenir. Toutes les phases sont néanmoins relues et vérifiées avant une admission. La géométrie et l'absence d'obstacle devant le bouton sont vérifiées uniquement après cette validation complète. Le clic reste atomique dans la tâche JavaScript qui a vérifié l'état, par le bouton normal existant.

Cette cadence modifie l'échantillonnage de l'admission : **une fenêtre naturelle de correspondance trop courte peut être manquée**. Les charges du produit ne sont ni retenues ni ralenties volontairement. Une fenêtre manquée entraîne un arrêt sans comparaison, et non une admission plus permissive.

Les limites de **5 ms par vérification** et **20 secondes d'attente maximale** sont conservées. Les critères finaux restent identiques : images réellement opaques, au moins une préparation non encore envoyée au worker, grille/phases/profil identiques entre versions, pose finie identique à 0,001 m près, aucun fondu/repli/échec/génération conservée et interface native visible disponible. Pas de purge, préchargement, retard imposé ou relance automatique.

Les reçus ajoutent des compteurs de copies détaillées, lectures de géométrie, rejets préliminaires et attentes de cadence, ainsi que les durées murales par étape. Ces mesures incluent une éventuelle préemption ; elles ne mesurent pas exclusivement du CPU. `lastStageOfSlowestCheck` indique la dernière étape atteinte par le contrôle le plus long, et ne désigne pas nécessairement sa cause. L'installation ponctuelle de l'observateur et le clic ne sont pas inclus dans le budget de la vérification d'admission, comme dans le protocole précédent ; l'observateur conserve son propre contrôle de durée.

## Preuves locales

- **22 tests Node réussis**, dont les 16 critères précédents et six nouveaux contrôles : appels évités au démarrage, copies limitées pendant l'attente, rejet préliminaire du candidat, réévaluation d'un changement de phase sans changement des champs de la tuile, dépassement du budget détaillé et respect d'un bouton couvert.
- Sur 20 vérifications déterministes sans image opaque : **20 lectures de géométrie auparavant, 0 maintenant**. Sur 20 vérifications avec worker déjà envoyé et préparation absente : **20 copies auparavant, 3 maintenant**, sans clic dans les deux cas. Il s'agit de nombres d'opérations de la fixture, pas d'un gain de vitesse du moteur.
- **8 contrôles Chromium réussis**, dont les cinq critères précédents, les appels DOM évités au démarrage, l'attente sous `requestAnimationFrame` avec changement ultérieur de phase et le respect d'un véritable élément HTML recouvrant le bouton. La fixture du démarrage a observé 12 lectures auparavant contre 0 maintenant ; celle de l'attente a observé 3 copies sur 18 vérifications. Les tuiles et le drapeau natif restent synthétiques : aucun gain ou coût A53 n'est qualifié.
- Syntaxe de neuf scripts vérifiée, 25 dépendances figées, sources et trois APK précédents revérifiés, protocole antérieur et preuves consommées préservés, cinq espaces Git préservés. Le lot exécutable représente environ 100 Ko, sans fichier APK ou PMTiles.

Aucun code produit n'est modifié. Les qualifications produit précédentes restent réutilisées sous contrôle des empreintes ; les sept écarts historiques de formatage n'ont pas été corrigés ici ni présentés comme un contrôle global vert. Les tests ciblés concernent uniquement cette nouvelle instrumentation.

## Reprise

Répertoire exécutable : `outputs/progressive-terrain/loading-early-mode-light-local-2026-10-11/`, avec `qualification-prepared.json`, `qualification-local.json`, `local-tests.json` et `browser-checks.json`. [Archive de revue](experiments/early-mode-light-2026-10-11) : sources, tests, reçus et manifeste. Les imports relatifs des copies archivées supposent l'arborescence outputs d'origine ; exécuter les outils depuis celle-ci.

La campagne `native-v1-early-mode` du 10 octobre reste clôturée. La préparation présente ne constitue pas une autorisation appareil. Après une **nouvelle autorisation explicite** uniquement, A53 branché et déverrouillé :

```powershell
node outputs/progressive-terrain/loading-early-mode-light-local-2026-10-11/native-run.mjs native-v1-early-light --authorized-early-light-comparison
```

Deux passages naturels de 30 secondes, référence puis candidat, restent prévus. Ils réutilisent les APK vérifiés et le coordinateur de restauration exact : APK entrant, réglages bruts persistants sur deux redémarrages, production/Progressive, forwards, luminosité et cinq espaces Git, avec Diagnostic arrêté à la fin. Relevé PSS avant le premier transfert de capture, puis final ; aucune mesure de pic RAM, FPS, énergie ou couverture de pixels n'est revendiquée. En cas de dépassement de budget ou d'absence de départ identique, arrêter et publier une tentative non comparable, sans changer le seuil.
