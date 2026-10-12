# Essai natif à préparer — normales RG et durée de vie — 12 octobre 2026

Les APK sont destinés uniquement à `com.suntrail.threejs.diagnostic`.
Ce document ne constitue ni autorisation d'installation ni résultat appareil.
Three.js reste le moteur. L'objectif est de comparer la référence courante et
le candidat RG + garde de suppression + pool de samplers borné, pas de relancer
les campagnes closes de chargement précoce ou de partage CPU parent.

Avant installation, vérifier les empreintes, le certificat et l'identité des deux
APK, l'appareil A53, le déverrouillage, l'absence de guidage/REC, la température
et l'espace disponible. Sauvegarder exactement l'APK Diagnostic entrant et les
réglages/pose/état du pack ; vérifier qu'ils sont restaurables avant de remplacer
quoi que ce soit. L'autorisation doit couvrir ce nouvel assemblage. Ne pas effacer
les données ; préserver SunTrail production et Progressive. Au moindre arrêt,
restaurer le Diagnostic entrant et ses réglages, puis vérifier les empreintes.

Commencer par une paire fonctionnelle courte : 2D, passage 3D, pentes, zoom,
déplacement, inclinaison, retour chaud. Vérifier les normales/pixels réellement
rendus, l'absence de sauts caméra, les erreurs GL et les formats observables.
L'étiquette de variante ou un compte de tuiles ne suffit pas à qualifier le rendu.
Le bridge `__normalDiagnostic` n'existe qu'en `mode=test`. Son snapshot est manuel,
hors fenêtre de fluidité : 128 tuiles au maximum, 5 ms au maximum, valeurs scalaires
uniquement. Refuser un dépassement, conserver la preuve, ne pas augmenter le budget
et ne pas convertir cet arrêt en comparaison valide.

Si cette admission réussit, figer les poses et scènes dont la couverture effective
du pack est établie. Prévoir Grindelwald, Zurich et Zermatt selon leur pertinence
pour les normales 3D. Matterhorn original manque trois tuiles sur 34 : ce cas reste
distinct et ne peut servir de paire complète par substitution silencieuse.
Pour chaque scénario froid/chaud, effectuer cinq paires alternées A/B puis B/A,
avec les mêmes réglages, données, sources, tuiles et états de départ. Distinguer
aperçu et détail final ; établir la couverture des pixels visibles à 95 %, pas
seulement le nombre de tâches terminées. Mesurer gestes/transitions à part de la
préparation et des snapshots. Conserver toute paire refusée et son motif.

Attribuer la fluidité aux frames réellement présentées avec une trace Android
appropriée. Les RAF, soumissions CPU, compteurs Three, `gfxinfo` non attribué à la
surface ou seules durées JavaScript ne sont pas cette preuve. Mesurer séparément
les longues tâches et les temps worker, sans transformer un gain spécifique en
gain global. Comparer la PSS des processus attribués et ses pics, plus la rétention
après cinq cycles de navigation/éviction et après perte/restauration graphique.
La collecte CDP forcée, si utilisée, est une observation distincte, hors fenêtre
de performance ; elle ne représente ni un GC naturel ni la mémoire native bitmap.

Le bridge compte les textures/buffers normaux des tuiles vivantes et le cache.
Il ne constitue pas une comptabilité de toutes les allocations GPU, du driver,
des anciens shaders, des shadow render targets ou des buffers devenus inaccessibles.
Un total de buffers vivants nul ne suffit pas à prouver leur collecte : il faut
les observations de rétention indépendantes et les pics attribués.

Conserver les rendus de profondeur et ombres réelles : le banc local précédent
qualifie une passe directe de profondeur, pas tout le système d'ombres. Établir
les critères et le moyen de mesure avant la campagne prolongée ; arrêter si la
présentation, couverture ou correspondance de départ ne sont pas démontrables.
Ne pas rechercher une paire favorable à force de répétitions non prévues.

Décision : adopter seulement si exactitude, propriétaires, restauration et budgets
sont préservés et si le bénéfice natif est régulier sur les scénarios concernés.
La validation S23 reste propre à cet appareil. L'autonomie nécessite des sessions
comparables sans recharge ; aucun gain d'énergie n'est déduit du CPU ou de la RAM.
L'installation d'un APK de production, l'intégration au principal et toute
publication sont des étapes distinctes.

## Assemblage actualisé avec gardes de fermeture

Le candidat courant est celui de normal-rg8-android-guards-prepared-2026-10-12.
Vérifier cleanupGuardRevision=2 en mode=test et les empreintes de la nouvelle
qualification. La référence fafc1a52 est réutilisée sans copie. L'ancien candidat
sans gardes nouvelles ne doit pas être pris pour ce nouveau binaire.

Les gardes de framebuffer 2D, texture couleur, buffer et VAO sont vérifiées en
local, y compris sur le renderer minifié. Vérifier leur comportement sur appareil
après restauration et fermeture, sans généraliser à cube/MSAA/VSM. Ne pas mélanger
les erreurs des anciens handles avec la fluidité ou la PSS : ce sont des mesures
distinctes. Les témoins peuvent reproduire le défaut connu ; conserver les erreurs
et la différence, sans déclarer le témoin qualifié sur ce périmètre.

Instruction active du propriétaire : rester en local. Ce protocole n'autorise aucun
accès ADB, installation ou essai téléphone. Les préparations sont terminées ; ne pas
reconstruire les APK inchangés pour remplacer une preuve native manquante.
