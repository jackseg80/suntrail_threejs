# Reprise — témoins SHA compacts validés localement

- Objectif : vérification complète des canvas sans accumuler tous leurs pixels,
  après le pilote A53 arrêté sur 4 Mio de témoins. Base Git
  `17fb6cb3bc586dcbe41127fd864ed964b972ab8c`, Three.js conservé.
- Prototype : SHA-256 binaires de 32 octets, passe finale synchrone, marker
  sha256-32 requis. Même limite de témoins 4 Mio ; plafond de ressource 4 Mio,
  contenu 160 entrées/384 Mio incluant rehash/30 s, capture 5 ms/attente 60 s conservés.
- Hash installé @smithy/core 3.31.1 via checksum.Sha256Js, sources épinglées,
  licence Apache-2.0 copiée. Bundle browser 6 203 octets testé sans modification.
  Pas de nouvelle dépendance. Inclure SMITHY_LICENSE.txt aux futurs artefacts APK.
- Vérifié : trois cas SHA dont 500 vues et vecteurs natifs, 23 module/contenu et
  39 Chromium par variante, TypeScript/syntaxe/ESLint ; 40 mesures de premier appel.
- Coût PC : 16 canvas 59 ms contre ancien 49,9 ms ; 120 canvas complet 470,5 ms
  dont passe finale 222,4 ms, 3 840 octets de témoins. Pas d'accélération d'affichage
  ou mesure de RAM réelle. Corpus synthétique, capture clock déterministe.
- Aucun téléphone, APK, trace, intégration produit ou nouvelle autorisation native.
  Ancien normal-canvas-apks-prepared-2026-10-13/pilot/run-1 consommé/restauré.
- Fichiers : content.mjs, sync-sha.mjs, sync-browser.mjs, reader.mjs, assembly.mjs,
  review.json, benchmark.json, sha-bundle.json, SMITHY_LICENSE.txt.
- Prochaine action : pilote complet importe cette admission (pas l'ancienne),
  conserve la persistance 3D avant empreinte, nouveau protocole/flag et APK/licence,
  vérification minifiée/native avant demande distincte. Qualifier coût A53 et
  possible blocage du thread principal sans relâcher les critères/limites.
