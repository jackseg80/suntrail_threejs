# Restitution A53 — vérification arrêtée avant accès au téléphone

**Clôture ultérieure du point de restitution :** la troisième tentative, avec
accord distinct après rétablissement de l'USB, réussit sur deux processus neufs.
Voir le [bilan de réussite](VERIFICATION_RESTITUTION_PREFERENCES_A53_REUSSIE_2026-10-31.md).
Les refus historiques décrits ci-dessous restent inchangés.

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

## Deuxième tentative après reconnexion annoncée

Un nouvel accord explicite autorise `prefs-a53-20261031-two`. Même refus dès
la première lecture de l'identifiant de démarrage : périphérique introuvable,
aucune réponse du téléphone, aucun démarrage de Diagnostic ni lecture de
préférence. Tentative close immédiatement ; son refus est conservé séparément.

Une lecture distincte et unique de l'inventaire **local du PC** (`adb devices -l`)
donne ensuite une liste vide en 45 ms. Aucun appareil Android n'est vu par ADB,
ce n'est donc pas seulement un autre identifiant dans cette liste. Ce relevé
n'envoie aucune nouvelle commande au shell du téléphone, ne redémarre pas le
serveur ADB et ne relance pas le contrôle. La cause USB exacte reste inconnue.

La prochaine étape consiste à rétablir la connexion de débogage USB (câble de
données, port USB, téléphone éveillé/déverrouillé et acceptation de la demande
USB si elle apparaît), puis confirmer une nouvelle tentative distincte. Le
code, les seuils et les résultats solaires ne changent pas. Aucune troisième
tentative automatique. La restitution reste non vérifiée.

Preuves brutes de la seconde tentative : dossier frère
`runs/prefs-a53-20261031-two`. Archive :
`docs/research/experiments/solar-preferences-verification-a53-2026-10-31-second`.
