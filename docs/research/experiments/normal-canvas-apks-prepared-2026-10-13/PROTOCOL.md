# Pilote Diagnostic avec lecteur canvas — préparation locale

1. Autorisation distincte pour ces deux APK. Vérifier A53/déverrouillage,
   thermique normal, absence de guidage/REC. Sauvegarder l'entrant et ses données/
   réglages actuels ; réutiliser un APK de récupération seulement si SHA exact.
2. Référence puis candidat, uniquement Diagnostic. Baseline restaurée avant
   chaque variante. Travaux privés calmes puis trois captures complètes stables,
   au moins une seconde dans chaque série ; même délai partagé de 60 s.
3. Capture brute synchrone du téléphone limitée à 5 ms. Tri/validation canonique
   sur PC, coûts distincts de lecture distante, taille JSON et tri. Charge reçue
   bornée à 4 Mio. La lecture distante ne mesure pas seule la sérialisation native.
4. Transition 3D et cadrage soumis, stabilité puis couverture au moins 95 %,
   contrôle hors fenêtre au plus 1 500 ms. Enregistrer résidence/coûts 3D puis
   couverture avant toute empreinte. Échec d'enregistrement : arrêt immédiat.
5. Contenu complet : ImageBitmap, canvas HTML ou OffscreenCanvas explicitement
   pris en charge ; textures de données par octets bruts. Pixels mutables conservés
   comme témoins, au plus 4 Mio au total ; relecture finale synchrone. Propriétaires,
   dimensions, pixels, layout, alias et types identiques entre variantes exigés.
   Anciennes limites 160 entrées/4 Mio par ressource/384 Mio hachés/30 s conservées.
   Le type exact refusé au pilote précédent est encore inconnu ; un type non supporté
   indique désormais son tag dans l'erreur. Toute garde échouée arrête le pilote.
6. Seulement après admission : trace fraîche de 70 s et fenêtre page de 30 s par
   variante, sans RAF forcé. Ancres document/boot/hrtime, hypothèses 2 ms/100 ppm,
   suspension/pertes vérifiées. Les callbacks Three ne comptent pas les présentations
   Android. Comparer cache/contenu/couverture aux bornes ; arrêter si départs différents.
7. Finally indépendant : horloge, caméra, connexion, trace, puis restauration
   exacte de l'entrant et des fichiers sauvegardés. Trois APK/UID/versions, réglages,
   données sauvegardées, redirections, cinq espaces et Diagnostic arrêté vérifiés.
   Production et Progressive préservés ; aucune promesse sur cookies/caches non sauvés.

Nouveau flag `--authorized-normal-canvas-content-pilot`. `pilot/run-1` doit être
inexistant. Aucune relance favorable, seuil modifié, purge, GC ou intégration de
RG/gardes. L'objectif reste l'admission de la méthode, pas une preuve PSS/FPS finale.
