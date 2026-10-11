# Relais — RG8 raccordement local, 11 octobre 2026

Objectif : étape 7 du plan mémoire/rendu, sans changer de moteur. Le format RG8
physique est déjà qualifié ; ce lot raccorde le vrai worker/gestionnaire/Tile
dans sept sources virtuelles, sans modifier src/ ou node_modules/.

État vérifié : TypeScript programme complet sans diagnostic ; 75 tests ciblés
passent ; vrai worker Chromium : 21 paires, 181 assertions, octets relief/couleur
et R/G identiques, mode 2D et repli non compact, parents, annulation HTTP locale.
Deux chauffes + cinq paires alternées 256²/512² ; pas d'accélération globale.
RG 512² = 512 Kio, RGBA temporaire 1 Mio encore présent. PSS/FPS/énergie non mesurés.

Une réponse est partagée entre consommateurs : ne jamais vider/détacher son RG
lors d'une annulation. Fusion des normales atomique ; bitmap mixte écarté non
fermé explicitement faute de propriétaire final démontré. Nettoyage tardif et
bitmap/bitmap hérités inchangés. Protection de libération/restauration distincte.

Preuves : source-manifest.json, typecheck.json, tests-v1 à v5.json (conserver
échecs), worker-v1/ (scripts exacts et mesures), review/quality/manifest, rapport
docs/research/NORMALES_RG8_RACCORDEMENT_LOCAL_2026-10-11.md et bilan du plan.
Base 9836dbee. Commit du lot validé autorisé ; aucun push ou appareil.

Prochaine action : banc local du flux worker → gestionnaire → Tile → cache →
upload/restauration, réponses coalescées, cinq cycles, suivi des allocations et
coût de mesure borné, en séparant RG et protection de suppression. Préparer un
APK Diagnostic seulement après qualification pertinente. Aucun A53 requis.
Ne pas relancer les campagnes closes ni fusionner M pour compenser leurs limites.
Conserver les sept fichiers étrangers et les cinq espaces Git.

Reproduction : les scripts attendent les sources originales aux empreintes du
source-manifest. run.mjs exige un nouvel identifiant worker-vN, ne réutilise pas
un essai consommé. prepare.mjs refuse d'écraser candidate/. Le contrôle TypeScript
et les reçus de revue se créent une seule fois ; préserver les originaux pour
une reprise. Pas de copie complète de l'application, APK ou pack dans ce lot.
