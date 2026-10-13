# Pilote à témoins compacts — préparation locale

1. Autorisation distincte pour les deux APK ; A53 branché/déverrouillé, thermique
   normal et aucun guidage/REC. Sauvegarder APK entrant et données/réglages actuels.
2. Référence puis candidat Diagnostic, baseline restaurée avant chaque variante.
   Travaux privés calmes et trois captures complètes stables espacées sur au moins
   une seconde ; délai partagé 60 s, capture brute synchrone 5 ms. Charge JSON
   maximale 4 Mio ; lecture distante/tri sur PC et leurs coûts conservés séparément.
3. Transition 3D, cadrage imposé, stabilité et couverture au moins 95 %, contrôle
   hors fenêtre au plus 1500 ms. Persister résidence/coûts 3D puis couverture avant
   empreinte ; tout défaut de persistance arrête.
4. Contenu complet sur ImageBitmap, HTMLCanvasElement, OffscreenCanvas ou données
   typées. SHA-256 binaire 32 octets par image mutable distincte, maximum 4 Mio
   retenus. Relecture et hachage final synchrones ; octets cumulés comptés dans
   384 Mio. Budget 30 s, 160 entrées et 4 Mio par ressource. Les références,
   dimensions, pixels, layout, alias, classes et résidence restent vérifiés.
   Marqueur `sha256-32` exigé côté PC ; anciennes empreintes refusées.
5. Comparer les départs complets avant fenêtre du candidat. Seulement après
   admission : trace fraîche 70 s et fenêtre page 30 s par variante, sans RAF
   forcé. Ancres document/boot/hrtime, hypothèses non qualifiées 2 ms/100 ppm,
   suspensions/pertes contrôlées. Les callbacks Three ne prouvent pas les
   présentations Android. Contrôles aux bornes, arrêt dès échec.
6. Finally indépendant : horloge, caméra, connexion, trace, APK entrant et fichiers
   sauvegardés. Vérifier trois APK/UID/versions, données/réglages, redirections,
   cinq espaces Git et Diagnostic arrêté. Production/Progressive préservés ;
   aucune promesse sur cookies/caches hors sauvegarde.

Flag unique `--authorized-normal-compact-witness-pilot`. Dossier `pilot/run-1`
inexistant, aucune relance favorable, changement de seuil, purge, GC ou promotion.
Objectif : admission native de méthode ; PSS/FPS et décision globale encore ouverts.
