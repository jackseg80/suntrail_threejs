# Relais — pool de samplers terrain borné — 11 octobre 2026

Objectif : terminer l'étape locale 7 avant toute construction ou installation Android.
Le nouveau candidat raccorde les quatre samplers personnalisés au vrai materialPool,
par des slots partagés par matériau, sans liste de shaders ni générations conservées.
La référence produit et les dépendances restent inchangées.

État vérifié : pool-v3, dix cycles, 326 assertions par axe. Après cinq restaurations,
la référence RG conserve 2 621 440 octets via les anciens uniformes ; le candidat zéro.
Cinq paires de terrain, cinq de profondeur et deux de 2D sont identiques octet pour octet.
400 cartes d'uniformes créées dans une sonde dédiée sont collectées (200 par axe).
47 tests finaux passent, dont réutilisation sans recompilation. Typecheck-v4 : programme candidat complet de huit sources et tests du pool,
aucun diagnostic. Les premières tentatives et leurs limites sont conservées.

Fichiers : prepare.mjs, candidate/src/modules/materialPool.ts, pool.test.ts,
pool-v3/qualification.json, source-manifest.json ; le rapport détaille le protocole.
Les copies exactes consommées restent dans pool-v1/v2/v3. Le formatage ultérieur est
vérifié par équivalence canonique, sans modifier ces copies ni leurs résultats.

Points ouverts : ombres complètes, textures natives bitmap, mémoire Android et fluidité
non qualifiées. La passe de profondeur directe teste les shaders de profondeur du vrai
Tile et copie temporairement la map couleur comme WebGLShadowMap ; elle ne teste pas
les render targets d'ombres ni toutes leurs références internes.

Prochaine action : préparer un assemblage Diagnostic RG + garde de suppression + pool
borné, avec contrôle de son contenu et protocole A53 répétable. Aucune installation
ni promotion sans l'autorisation correspondant à ce nouvel APK. Aucun besoin du téléphone
pour la préparation locale. Conserver un seul lot d'APK entrant/restauration/candidat,
ne pas recopier le dépôt ou les packs pays et contrôler le disque avant construction.

Commit de ce lot à compléter après les contrôles finaux, sans push.
