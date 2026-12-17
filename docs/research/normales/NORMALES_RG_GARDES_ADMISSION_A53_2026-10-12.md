# Normales RG et gardes GPU — admission fonctionnelle A53 du 12 octobre 2026

**Le nouveau candidat passe l'admission fonctionnelle sur l'A53. Three.js reste
le moteur, sans intégration du candidat au produit. Aucun gain global de RAM,
de fluidité ou d'autonomie n'est encore qualifié.**

L'utilisateur a autorisé explicitement l'installation et l'essai des deux APK
Diagnostic, après sa précédente consigne de rester en local. La référence et le
candidat proviennent du lot préparé `4210ff2f`. Le candidat contient les normales
RG, les samplers bornés et les gardes GPU, avec `cleanupGuardRevision=2`.

## Résultats acquis

| Contrôle                                                | Référence                                          | Candidat                          |
| ------------------------------------------------------- | -------------------------------------------------- | --------------------------------- |
| Affichage 2D, passage 3D et retour chaud                | Passe                                              | Passe                             |
| Déplacement par geste Android                           | Passe                                              | Passe                             |
| Zoom par toucher multiple injecté avec CDP              | Passe                                              | Passe                             |
| Perte réelle puis restauration du contexte WebGL        | Passe, sans rechargement de page                   | Passe, sans rechargement de page  |
| Reprise des dessins après restauration et nouveau geste | Passe                                              | Passe                             |
| Textures normales des tuiles 3D observées               | ImageBitmap                                        | DataTexture RG, format Three 1030 |
| Liaison à un shader compilé sur une tuile visible       | 49 observations                                    | 50 observations                   |
| Erreurs dans les suppressions GL instrumentées          | Au moins 128 erreurs 1282 ; journal plafonné à 128 | Zéro erreur observée              |
| Exceptions JavaScript de page                           | Aucune                                             | Aucune                            |

Les 55 tuiles physiques communes ont des empreintes d'élévation identiques.
Les buffers RG observés ont exactement `largeur × hauteur × 2` octets, soit
512 Kio pour une texture 512². Ce contrat est vérifié sur l'appareil et lié aux
shaders utilisés. Il ne mesure pas l'allocation physique du pilote GPU ni toute
la mémoire de l'application. Le stockage CPU RG est une allocation distincte ;
le coût natif des ImageBitmap de référence n'est pas comptabilisé ici.

Le maximum des lectures du bridge est de **4,3 ms**, sous le plafond de 5 ms ;
la borne de 128 tuiles a été respectée. Les observations, empreintes et captures
sont hors d'une fenêtre de mesure de fluidité. Les suppressions GL sont
instrumentées par lecture d'erreur avant/après l'appel : les 128 entrées de
référence ont `before=0, after=1282`. Le journal plafonné ne fournit pas un total
exhaustif. Le résultat concerne les chemins effectivement parcourus après perte
de contexte et gestes ; il ne qualifie pas tous les cas cube/MSAA/VSM ni toute
la fermeture du processus.

Les captures natives ont été inspectées : le terrain est rendu après
restauration. Le toast « contexte graphique perdu » reste visible quelques
secondes après la perte provoquée, conformément au comportement existant. Les
deux versions ont aussi des erreurs console de services externes bloqués, des
404 et des erreurs de configuration du service d'achat en Diagnostic. Le détail
est conservé ; « aucune exception de page » ne signifie pas « console vide ».

## Limites de comparaison

Cette admission est une paire fonctionnelle, sans appariement de performance.
La pose 2D initiale est identique, mais le premier instant 3D observe 32 tuiles
chargées en référence et 36 chez le candidat. Les gestes et la convergence
pendant le chargement conduisent ensuite à des poses distinctes : 88 contre
77 tuiles au retour chaud. Ces états ne servent donc pas à calculer un gain
mémoire, une accélération ou une égalité de pixels. La couverture de 95 % des
pixels visibles et les frames Android réellement présentées ne sont pas
mesurées. Aucun relevé PSS, pic mémoire, énergie ou rétention native après cinq
cycles n'a été réalisé dans cette admission.

## Arrêts et corrections du banc

La première tentative s'arrête **avant toute installation** : l'extraction de
l'archive via l'entrée standard ADB échoue (`tar: EOF: Illegal seek`). Les
répertoires précédents sont conservés par renommage. Les archives locales sont
valides ; le transfert de fichiers réguliers, leur empreinte sur le téléphone
et leur extraction permettent de rétablir tous les fichiers exactement.
`transfer-recovery.json` en conserve la preuve. Aucun effacement des données.

La deuxième tentative s'arrête après la restauration graphique de la référence :
le banc compare à tort le compteur de dessins à celui d'avant la perte de
contexte. Three remet ce compteur à zéro : 784 avant, 34 après, avec les deux
événements réels et la même origine temporelle. La correction vérifie une valeur
positive puis une progression **dans le contexte restauré**, après un nouveau
geste. La troisième tentative passe pour les deux versions. Les deux arrêts
restent conservés et ne sont pas des comparaisons valides de performance.

Deux adaptations de préparation sans mutation du téléphone ont également été
nécessaires : production est installée en six APK, tandis que Diagnostic est
monolithique ; Android expose ici `appId` plutôt que `userId`. Les empreintes des
six parties de production sont préservées. Les scripts du banc ont passé les
contrôles ciblés de syntaxe, ESLint et formatage. Les sources avant formatage sont
conservées et leur équivalence sémantique est vérifiée pour les scripts runtime.

## Restauration et preuves

L'APK entrant n'était ni la référence ni le nouveau candidat. Sa sauvegarde
unique fait 655 634 858 octets, SHA-256
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Les réglages et petites données représentent seulement 259 072 octets d'archives.
Les autres APK préparés ont été réutilisés sans copie ni reconstruction.

À **10:49:30 heure suisse**, tous les contrôles finaux passent : APK, UID,
version et première installation des trois applications préservés, toutes les
parties de production identiques, réglages et petites bases restaurés fichier
par fichier, redirections ADB inchangées, cinq workspaces et leurs travaux
étrangers identiques. Diagnostic est arrêté. Aucun `data clear`, push ou envoi
de release. L'utilisateur peut débrancher le téléphone après cette admission.

Preuves brutes :
`outputs/progressive-terrain/normal-rg8-a53-admission-2026-10-12/`.
Le passage admis est `attempt-3`. Les APK, archives privées et images natives
restent dans `outputs`, hors Git ; l'archive de recherche conserve les scripts,
mesures JSON compressées, erreurs et empreintes des images. Aucun contenu des
réglages privés n'est versé dans l'archive de recherche.

## Prochaine décision

Le candidat est admissible à une campagne de mesure contrôlée, pas encore à
l'adoption. Préparer des poses 3D fixes après chargement complet et établir la
couverture visible avant une comparaison alternée. Mesurer séparément les frames
présentées, la PSS et ses pics, puis la rétention après navigation/restauration.
Conserver les seuils et arrêter si les états ne sont pas comparables. Cette
campagne prolongée et une éventuelle intégration restent des étapes distinctes.
