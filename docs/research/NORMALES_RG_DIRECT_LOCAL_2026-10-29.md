# Normales RG directes — essai local, 29 octobre 2026

Le nouveau candidat produit directement les deux canaux de normales. Le tableau
RGBA temporaire et la boucle qui le recopiait en RG sont supprimés du chemin
compact. L'essai reste isolé : aucune modification du produit, de ses dépendances
ou des sources/APK des campagnes A53 précédentes, aucun nouvel APK ni accès A53.

## Changement et allocation vérifiée

Le calcul historique des pentes est repris avec les mêmes lectures d'altitude,
le même ordre d'opérations et le même échantillonneur parent. La sortie emploie
`Uint8ClampedArray` sur deux canaux pour conserver l'arrondi et le clamp exacts.
Une vue `Uint8Array` réutilise ensuite le même buffer transférable, sans copie.
Le chemin non compact du worker conserve son calcul RGBA historique.

Comparaison avec **l'ancien candidat RG**, pour le calcul de la sortie des
normales uniquement, à 512 × 512 pixels :

| Tableaux alloués | Ancien candidat RG | Candidat RG direct |
| --- | ---: | ---: |
| Intermédiaire RGBA | 1 Mio | 0 |
| Sortie RG transférable | 0,5 Mio | 0,5 Mio |
| Total de cette étape | 1,5 Mio | 0,5 Mio |

Les constructeurs exécutés dans le test confirment **1 Mio d'allocation évitée
par tuile**, soit deux tiers des octets alloués par cette étape. Sur les
24 réponses de tuiles de l'expérience locale, cela représente 24 Mio cumulés
d'allocations évitées. Ce n'est pas une baisse de 24 Mio du PSS, ni une mesure
de pic mémoire, de vitesse, de GPU ou d'autonomie. La taille finale des normales
transférées reste inchangée.

## Vérifications réalisées

- Six tests ciblés : 384 combinaisons déterministes de dimensions, altitudes et
  échelles ; bords et pentes ; ordre des lectures parent ; valeurs non finies et
  échelles dégénérées ; arrondi 127,5 → 128 ; allocations et absence de copie.
- Deux assemblages web : référence inchangée et candidat, huit substitutions
  effectives. Le worker émis utilise le calcul RG direct ; l'ancien compacteur
  n'est plus émis. La vérification TypeScript du candidat réussit.
- Vingt-quatre réponses réelles du nouveau worker, sur les extraits physiques
  Suisse du banc, ont le SHA-256 RG attendu. Vingt-deux images sont exactes,
  après cinq retours chauds et cinq évictions par variante. Cache, images après
  retrait et quatre workers contrôlés ; aucune erreur de page ou requête externe.
- Syntaxe et lint de l'essai valides. `npm test` : **2 015 tests, 172 fichiers,
  tous réussis**. `npm run check` passe TypeScript puis retrouve les sept défauts
  de format historiques inchangés ; il s'arrête avant son étape ESLint. Le lint
  du produit est lancé séparément, son résultat est conservé dans la capsule.

La préparation a d'abord refusé une substitution de texte à cause des fins de
ligne Windows, avant création du nouveau module ; les copies ont été vérifiées
avant reprise locale. Un lancement TypeScript restreint a aussi été refusé avant
exécution ; la relance locale a réussi. Ces étapes n'ont jamais accédé au téléphone.

## Interprétation et suite

La [comparaison A53 précédente](NORMALES_MEMOIRE_CINQ_PAIRES_A53_PARTIEL_2026-10-29.md)
portait sur l'ancien candidat RG. Ses écarts après éviction et son caractère
incomplet restent valides ; ils ne deviennent pas les résultats de ce nouveau
candidat. Le diagnostic PC de libération des buffers reste une preuve locale,
sans explication définitive du surcoût Android.

Le nouveau calcul réduit une allocation identifiée ; son effet sur le PSS A53
reste à mesurer. La prochaine étape est de préparer localement l'APK candidat
avec ces bundles et un plan lié aux nouvelles empreintes. La référence mémoire
précédente peut être réutilisée après vérification ; pas de reconstruction Gradle
ou de copie de projet nécessaire. Aucun nouvel essai téléphone n'est autorisé
par ce lot. Aucun changement de protocole ou relâchement de garde implicite.

Le calcul isolé duplique temporairement le petit noyau historique pour préserver
le produit ; une éventuelle intégration devra éviter leur divergence. Les
durées internes de calcul/représentation ne sont pas comparables directement
aux anciennes sondes, puisque la copie RG a disparu.

Sources et preuves : `outputs/progressive-terrain/normal-direct-rg-local-2026-10-29/`.
Voir les [preuves compactes](experiments/normal-direct-rg-local-2026-10-29/manifest.json).
