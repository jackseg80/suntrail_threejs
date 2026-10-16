# Reprise — gardes de rendu qualifiés localement, 16 octobre 2026

- Base f686317f, travail local seulement, sans produit/APK/appareil.
- Candidat : trois scratchs privés pour les conversions standard lors des deux
  assertPose ; boucle sans tableaux de paires/callbacks. Custom toArray inchangé
  sans argument. Poses exposées restent fraîches, math caméra/clock inchangées.
- 29 tests passent ; 58composants×5corruptions pour chaque variante,
  2000soumissions composées différentielles, propriétaires/callbacks/restauration.
- Banc60contextes =2scénarios×6modes×5répétitions, minifié ; premierappel séparé,
  puis20chauffes explicites et5lots. Simulé10000callbacks/lot ; réelWebGL40/lot,
  16patchs160×128ANGLE/SwiftShader. Poses/pixels exacts, zéro erreur.
- Départ sandbox sans navigateur visible, zéro mesure : preuves root. Seul banc
  qualifié dans installed-browser/ ; aucun téléchargement/retry de temps.
- Candidatcomposé vs actuelcomposé : médiane deltas−0,082µs/−11,2 %callbacks4/5,
  −5,500µs/−14,9 %WebGL5/5. Une pairecallback+47,9 % conservée. Contrat satisfait
  pour préparationlocale seulement ; pas neutraliténative/RAM/FPS/tempsGPU.
- Ordres par rotation/inversion, pas alternance A/B stricte (2avant/3inverse).
- Prochaineaction : raccordementisolé au véritable assemblage diagnostic,
  qualification fonctionnelle conservant interfaces/contrôles ; pas nouvelAPK.
  Le refus5,6ms/5ms du manifeste reste clos, empreinte et retourmémoire nonadmis,
  horloges physiques/PSS/présentations nonqualifiés. Aucun nouveauconsentementnatf.
- Three.js conservé ; RG/gardes non promu. Campagnesfermées/produit inchangés.
