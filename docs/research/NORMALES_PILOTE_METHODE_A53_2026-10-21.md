# Pilote de méthode A53 — refus au précontrôle, 21 octobre 2026

**L'essai autorisé s'est arrêté avant toute mesure : SunTrail Banc n'a pas été
confirmé au premier plan.** Aucun contrôle de pixels, fenêtre de dessin,
connexion CDP ou redirection de débogage n'a été ouvert. Aucun APK installé,
réglage changé, effacement ou lecture du téléphone après ce refus.

Base : `0d736a5b330212bc31a4710ced73c0598b6161e8`. Accord direct :
« Oui, lance ; l’A53 est prêt », pour le pilote de méthode sur la seule
référence existante, une minute maximum, arrêt au premier refus, sans
installation ni changement de réglage. Le texte de l'accord, le plan scellé
et l'identifiant unique de tentative sont conservés.

Le lanceur vérifié a été exécuté une fois. Le résultat porte le refus
`Banc is not foreground`, après environ 1,81 seconde. Le contrôle des activités
Android exigeait au moins une activité reprise, appartenant dans chaque champ
retenu à `com.suntrail.threejs.benchmark`. Le journal ne conserve pas ces lignes
sur échec ; il ne permet donc pas de nommer l'application affichée ni de
distinguer un autre premier plan d'une absence d'activité reprise reconnue.
Ce refus de disponibilité ne constitue pas une observation de performance.

La séquence n'a pas atteint la création de la redirection, ni la sélection de
WebView, ni la lecture du cache. Elle n'a pas été relancée. Les deux seuls
fichiers de la tentative sont le début d'essai et le résultat de refus. Leurs
octets sont conservés dans le dossier d'origine et dans les preuves de ce lot.
Aucune nouvelle vérification de l'appareil ou tentative de récupération n'a
suivi. Les quatre autres SunTrail n'ont reçu aucune action.

Les observateurs, le collecteur, les APK et les sources produit restent ceux
du lot local validé. Les contrôles de code inchangé ne sont pas rejoués et
aucun nouveau succès global n'est annoncé. Les limites de qualité préexistantes
restent conservées. Three.js reste retenu ; aucune comparaison référence/
candidat, qualification du coût Android ou conclusion de fluidité ne vient de
cette tentative.

Pour reprendre : le propriétaire doit afficher l'application **SunTrail Banc**
sur « Terrain de test prêt » et confirmer un nouvel essai court dans le même
périmètre. Ne pas réexécuter la tentative close, installer, ouvrir ou
réinitialiser automatiquement une application pour contourner ce refus.
Les mesures de vitesse et de mémoire du candidat restent ouvertes.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-method-a53-2026-10-21/`.
Archive : `experiments/isolated-bench-method-a53-2026-10-21/manifest.json`.
