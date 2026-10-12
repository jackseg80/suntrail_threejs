# Relais local — ombres et restauration — 12 octobre 2026

Instruction utilisateur active : rester en local. Aucun accès téléphone ou ADB.
Objectif : compléter la qualification du candidat RG/pool pour les vraies ombres PCF.

Vérifié : shadows-v5, 16 cycles, 1 013 assertions, 11 paires exactes. Les ombres
affectent 149 pixels/cycle. Après cinq restaurations, témoins RG/pool original et
RG/pool borné produisent 85 erreurs de fin de scène, toutes sur anciens handles.
Le pool original conserve 2,5 Mio de buffers RG ; le pool borné zéro. Le nouveau
candidat conserve ce zéro et produit zéro erreur GL de suppression. Le cycle
ordinaire confirme la libération des handles valides, sans perte de contexte.

Attribution : 45 suppressions de buffers, 30 de VAO, cinq de framebuffer et cinq
de texture couleur. Le patch shadow-only du v4 supprime uniquement dix erreurs.
patch.mjs final ajoute quatre gardes aux sites uniques de Three, au-dessus de la
garde normale existante. Dépendances et src du produit inchangés. Pas de purge
anticipée des anciens écouteurs ; cube/MSAA/VSM/WebGL1 et performance mobile ouverts.

Sources/preuves : fixture.mjs canonique, patch.mjs, run.mjs, shadows-v5/qualification.json
et résultats des quatre axes. Les snapshots exacts sont dans shadows-v1 à v5.
prepare.mjs conserve la recette initiale ; le driver consomme la fixture canonique
actuelle et refuse d'écraser une tentative existante. Lire le rapport avant reprise.

Les APK fafc1a52 sont conservés sans modification : ils ne contiennent pas les
nouvelles gardes. Leur signature/préparation reste vérifiée, la fermeture complète
après restauration n'y est pas qualifiée. Ne pas réutiliser leur ancienne prochaine
action native comme si ce défaut avait été corrigé dans les binaires.

Prochaine action : assemblage Diagnostic local avec le nouveau patch, provenance
et protocole actualisés, en réutilisant la coque native et le pack sans copie du
dépôt ni Gradle. Aucun test A53 tant que l'utilisateur demande de rester en local.
PSS, frames présentées, scènes réelles couvertes et énergie restent non qualifiés.
Commit après contrôles ; pas de push.
