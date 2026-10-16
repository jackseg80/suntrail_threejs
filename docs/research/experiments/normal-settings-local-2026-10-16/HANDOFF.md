# Reprise — réglages locaux corrigés, 16 octobre 2026

- Base1a8a5448. Produit, anciens lanceurs, campagnes et budgets inchangés.
- profile-contract.json extrait par AST : clé suntrail_settings/version5.10.0/
  PRESETS.balanced ; sourceSHA. Profil2D/Swisstopo/zoom14/coordSwiss/langfr explicites.
- Profil effectif30champs stricts : dimensions/preset/couches/ombres/etc.
  Équilibré active les couches standard ; le JSON ne peut les désactiver à sa place.
- profile.mjs plan pur ; storage.mjs fonctions autonomes page.evaluate, écriture
  uneclé, témoin avant écriture/restauration, rollback connu uniquement, pas clear/PRO.
  profile-client.mjs lit seulement les30champs du vrai état prêt et refuse écarts.
- 16Node+2tests vraisloadSettings/applyPreset passent. Deux erreurs de banc conservées
  (AST trop large, import.meta.url Vite pourfs). Syntaxe/lint/formatsemantique.
- 6contexts vraisWebcompilés réutilisés :2variantes×absent/invalide/Unicodeformaté.
  Toutrestauré, 2échecsvolontairesRANGE refusés puisrestaurés, marqueurs/PRO inchangés.
  Préparerdepuisdocumentneutre, unloadappavantrestauration, pasaddInitScript,
  témoincourant vérifié puisrelecture350ms+reloadneutre. EqualitychaîneDOM,
  PAS fichiersAndroid/WebViewcomplets/verrouinteronglets/neutralitémémoire.
- Builds et sources vérifiés SHA, pas rebuild/APK/pack/appareil/perf.
- Correctionprofil close. Suite : décision protocole admission coûts/effetsprépa
  (empreinte/retourmémoire/horlogesmatérielles/PSS/présentations), pas autrecapture
  niAPKaveugle. Les anciens pilotes consommés ne sont pas raccordés/réactivés.
- Refus5,6ms/5ms conservé, nativeExecutionReady:false ; pas gainPSS/FPS/autonomie.
