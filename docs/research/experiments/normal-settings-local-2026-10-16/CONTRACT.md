# Préparation locale des réglages — 16 octobre 2026

- Base1a8a5448. Aucune modification produit, APK, appareil ou campagne consommée.
- Préparer seulement suntrail_settings, format/version tirés de state.ts et des
  constantes réelles. Profil local Équilibré standard/Swisstopo/2D/zoom14/Suisse,
  indépendant du profil entrant ; ne pas annoncer des couches désactivées que le
  preset réactiverait. Coordonnées et langue explicites ; pas de statut Pro modifié.
- Comparer les champs effectifs après le vrai démarrage : preset/source/2D/zoom,
  coordonnées initiales et champs du preset. Pas de tolérance ajustée après échec.
  Date solaire, relief hors réglages persistés, cadrage, cache et dimensions restent
  des conditions distinctes d'une éventuelle future expérience, non admise ici.
- Capturer la chaîne originale sans la parser ni la normaliser : absent, vide,
  JSON invalide ou autre version restent restaurables exactement à l'échelle DOM.
- Comparaison avant écriture ; échec sur état concurrent. Écriture bornée à une
  clé, vérification après écriture, tentative de retour arrière si l'écriture échoue.
  Erreurs de rollback explicites. Ne jamais vider localStorage ou modifier PRO.
- Installer depuis une page locale neutre avant d'ouvrir l'application. Aucun
  addInitScript persistant susceptible de réappliquer le profil après restauration.
- Après essai/erreur, quitter le document applicatif, relire la valeur courante,
  vérifier ce témoin avant de restaurer l'original. Ne pas restaurer avec un timer
  de sauvegarde de l'application encore actif ; contexte fermé à la fin.
- Épreuves locales de concurrence, refus/échec/rollback, données originales atypiques,
  vrai loadSettings/applyPreset et vrais builds minifiés précédents réutilisés.
- Preuves publiques limitées aux fixtures synthétiques, profils attendus et booléens.
  Toute future sauvegarde d'un téléphone reste privée et distinctement autorisée.
- Cela ne qualifie ni restauration de fichiers Android, ni PSS/FPS, neutralité,
  horloges, empreinte complète ou respect natif du budget5ms. Aucun nouveau pilote.
