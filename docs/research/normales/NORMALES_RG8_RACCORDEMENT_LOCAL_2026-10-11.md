# Normales RG8 — raccordement local au vrai worker et aux tuiles

État du 11 octobre 2026, base `9836dbee8d58874552c584281af44db8063676eb`.
Décision : **REAL_WORKER_RG8_LOCAL_PASS_NO_PROMOTION**.

Le candidat isolé raccorde les normales à deux canaux aux contrats du vrai
TileWorker, du gestionnaire de workers, des fusions de réponses et de Tile.
Il conserve le calcul existant des normales ; seule leur représentation
compacte et leur transport changent. Le code produit et les dépendances
installées ne sont pas modifiés. Aucun appareil, APK, push ou publication.

## Résultats vérifiés

- **75 tests passent** : 63 tests existants et 12 tests supplémentaires.
  Construction de la DataTexture sans copie du buffer transféré, cache, réponse
  partagée, annulation d'un consommateur, annulation du dernier consommateur,
  fusions mixtes RG/bitmap, repli bitmap et rejet d'un payload RG mal formé.
- Le programme TypeScript complet avec les sept sources virtuelles passe,
  sans diagnostic. Les tests utilisent les vrais Tile/WorkerManager/fusions
  et des doubles pour les autres dépendances ; ils ne prouvent pas un rendu
  complet de l'application.
- **21 paires et 181 assertions** passent dans Chromium avec le vrai
  `src/workers/tileWorker.ts` surchargé par le candidat. Le témoin emploie le
  même worker avec le drapeau RG désactivé, donc les mêmes timers diagnostiques.
  Les octets des normales R/G, du relief et des couleurs restent identiques.
  Cas 5×3, 17×11, parent 32² de z12 à z14 (bord et quadrant intérieur), 256²
  et 512². Le mode non compact conserve les quatre canaux bitmap ; le mode 2D
  ne produit aucune normale. Chaque DataTexture reprend le buffer reçu.
- Une vraie lecture HTTP locale retardée est annulée : aucune réponse de la
  tâche annulée ; le worker traite ensuite une nouvelle paire correctement.
  Les autres lectures utilisent des blobs hors ligne. Aucun accès externe
  ni erreur navigateur pendant le banc.

La qualification physique RG8, les rendus filtrés et la restauration du
contexte sont réutilisés du prototype précédent, sans les attribuer à ce banc :
voir [prototype physique](NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md).

## Coût de représentation mesuré localement

Deux paires de chauffe puis cinq paires mesurées par taille, ordre alterné
référence/candidat. Médianes en millisecondes, valeurs brutes conservées.

| Taille | Calcul normales témoin / RG | Représentation témoin / RG | Worker total témoin / RG | Aller-retour témoin / RG |
| ------ | --------------------------- | -------------------------- | ------------------------ | ------------------------ |
| 256²   | 3,20 / 3,20                 | 0,10 / 0,20                | 4,50 / 4,40              | 4,50 / 4,70              |
| 512²   | 12,80 / 13,00               | 0,50 / 0,40                | 16,80 / 17,20            | 17,20 / 17,70            |

La représentation témoin comprend création du canvas, ImageData et transfert
vers ImageBitmap ; celle du candidat comprend allocation et copie R/G. Les
résolutions d'horloge et le bruit limitent l'interprétation des petits écarts.
Ce banc n'établit **aucune accélération globale du chargement**. Il n'isole pas
la durée CPU exclusive, le coût GPU ou le coût natif Android et ne mesure ni
frames présentées, ni énergie, ni PSS.

À 512², le tableau RG transféré et retenu vaut **512 Kio** et les texels RG8
demandent nominalement 512 Kio contre 1 Mio pour RGBA8, selon le banc physique
précédent. Le calcul alloue encore temporairement **1 Mio de RGBA**, puis le
packing ajoute 512 Kio RG : **1,5 Mio de tableaux** peuvent coexister. Cette
comptabilité ne comprend pas les bitmaps, les canvas, le relief, les textures
de couleur, les copies du pilote ou les autres allocations. Ce n'est donc pas
une baisse démontrée du pic ou du total mémoire de l'application.

## Propriétaires et limites

Le gestionnaire peut partager la même promesse et le même résultat entre deux
tuiles. Une tuile annulée ne détache ni ne vide le buffer RG qu'un autre
consommateur peut encore utiliser. La création des textures produit des vues
sur le même ArrayBuffer ; disposer une texture laisse la source du pair intacte.
Les contrats de rétention/libération du cache restent inchangés.

La fusion choisit une représentation de normales entière, prioritairement
celle de la première réponse, puis celle du repli. Elle n'assemble pas un
bitmap d'une réponse avec un tableau RG d'une autre. Un bitmap écarté dans une
fusion mixte n'est **pas fermé explicitement**, faute de preuve qu'il n'a plus
de propriétaire parmi les réponses partagées. Le nettoyage des deux bitmaps
hérité du chemin bitmap/bitmap reste inchangé. Les réponses tardives déjà
abandonnées et leur nettoyage explicite restent une limite du code existant.

Le défaut de libération après restauration du contexte n'est pas corrigé par
le format RG. La protection expérimentale précédente reste un axe distinct,
non appliqué ici et non installé dans les dépendances. WebGL2/format RG est
qualifié dans le banc précédent ; aucune détection de capacité nouvelle n'est
introduite dans ce lot. Aucun test A53 ou S23 effectué.

## Conservation et suite

Les résultats bruts et essais de test non concluants sont conservés. `tests-v1`
est arrêté par EPERM avant exécution ; `tests-v2` échoue à résoudre le module
virtuel du banc ; `tests-v3` a 72/73 tests réussis, sa seule erreur étant
`expect.anything()` utilisé pour deux arguments valant légitimement `null`.
`tests-v4` passe 73/73 après correction de l'assertion ; `tests-v5` passe 75/75
après ajout des gardes du vrai gestionnaire et utilisation du paramètre
constructeur readonly. Les anciennes sources de ces trois premiers essais
Vitest n'ont pas été copiées séparément ; leurs reçus bruts restent disponibles.
Le banc navigateur `worker-v1` possède une copie exacte de ses scripts exécutés.

La suite justifiée est un banc local du **flux complet worker → gestionnaire →
Tile → cache → upload/restauration**, avec réponses coalescées, cinq cycles et
pics/rétention des allocations attribuables. Il devra séparer le format RG de
la protection de libération et borner le coût de mesure. Ce résultat décidera
s'il est pertinent de préparer un APK Diagnostic comparatif. Aucun remplacement
de moteur ni intégration produit décidés. Le pool GPU et les regroupements
d'envois restent conditionnels à une duplication réellement observée.

Preuves : [archive légère](experiments/normal-rg8-wiring-2026-10-11/manifest.json),
[revue](experiments/normal-rg8-wiring-2026-10-11/review.json),
[résultats du vrai worker](experiments/normal-rg8-wiring-2026-10-11/worker-v1/results.json),
[mesures résumées](experiments/normal-rg8-wiring-2026-10-11/worker-v1/qualification.json).
Les sept fichiers étrangers, les cinq espaces Git et `src/` sont préservés.
Les vérifications ciblées passent ; cela ne déclare pas les sept défauts de
formatage historiques du produit résolus.
