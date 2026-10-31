# Restitution A53 — vérification arrêtée avant accès au téléphone

Le 31 octobre 2026, l'unique vérification autorisée est close sur le premier
refus : ADB indique que l'A53 attendu est introuvable. La première commande
visait seulement la lecture de l'identifiant de démarrage Android ; aucune
réponse du téléphone n'est reçue. Aucun second essai ni autre lecture native.

**Diagnostic n'a pas été ouvert, aucun démarrage de preuve n'a eu lieu et les
quinze préférences n'ont pas été lues.** Aucune installation, écriture explicite
de préférence, modification du réglage USB ou mesure de performance.
Le processus local de la commande est fermé. Aucune connexion de transfert
n'a été créée. Le reçu interne `wake-restored` correspond ici à une fermeture
sans changement préalable ; ce n'est pas une nouvelle lecture du réglage USB.

L'absence du périphérique dans cette tentative ne démontre pas sa cause :
câble, connexion USB ou autre état n'ont pas été diagnostiqués. Aucun correctif
du contrôleur n'est justifié par cette seule observation. La préparation figée
et ses seize tests restent valides, avec sa preuve locale sur deux démarrages.

La [série solaire précédente](SONDE_SOLAIRE_M_GRINDELWALD_GARDE_A53_2026-10-31.md)
reste à quatre paires acceptées sur cinq et sa restitution des préférences
reste **non vérifiée**. L'APK entrant réinstallé, la première écriture attestée
et les refus d'origine sont conservés ; ce contrôle n'en modifie pas le bilan.
Les trois APK PC complets et le snapshot personnel sont conservés.

## Suite préparée

Le même plan de [vérification seule](VERIFICATION_RESTITUTION_PREFERENCES_A53_PREPAREE_2026-10-31.md)
est réutilisable, sans modification de code : deux processus neufs de Diagnostic,
deux lectures stables des quinze préférences par démarrage, cinq minutes maximum
avec nettoyage, arrêt au premier refus et aucun réessai automatique. Il reste
interdit d'installer, réparer implicitement, changer le réglage USB ou lancer
une mesure. Les sauvegardes normales de l'application peuvent s'exécuter au
démarrage. L'agent ouvre lui-même Diagnostic.

Un nouvel accord explicite est requis : le précédent couvrait une tentative
unique désormais close. Rebrancher l'A53, accepter une éventuelle demande USB,
le laisser réveillé et déverrouillé, sans guidage ni enregistrement. Une nouvelle
tentative distincte ne peut ni effacer ni reclasser le présent refus.

Preuves brutes privées :
`outputs/progressive-terrain/solar-preferences-verification-local-2026-10-31/runs/prefs-a53-20261031-one`.
Rapport et archive compacte :
`docs/research/experiments/solar-preferences-verification-a53-2026-10-31`.
Aucune valeur personnelle ni consentement réel n'est versionné. Aucune publication.
