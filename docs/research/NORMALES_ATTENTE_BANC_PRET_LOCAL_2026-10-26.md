# Attente de fin de chargement de Banc corrigée localement — 26 octobre 2026

Le conducteur attend maintenant la fin du chargement de Banc **avant
l’installation du module temporaire et le premier contrôle d’image**. Il ne
demande plus de snapshot lorsque le terrain est encore en préparation. Aucun
APK, code produit ou moteur n’est modifié ; aucun accès au téléphone dans ce lot.

## Correction

Après liaison au document et à son contexte unique, une expression fixe lit
seulement l’état de démarrage, l’URL, l’origine temporelle, la visibilité et les
informations de plateforme/profil. Elle n’appelle pas `benchLab.snapshot`, ne
crée pas de terrain, ne lance pas de dessin et ne change pas l’état de Banc.
Les deux couches de contrôle n’admettent cette expression exacte qu’après la
liaison du document ; toute expression modifiée est refusée.

L’attente accepte les états transitoires `checking` et `unavailable`. Elle
réussit seulement sur `rendered`, variante référence et profil vérifié. Un état
`refused`, inconnu, un autre profil, un changement de document/contexte ou une
annulation la clôt immédiatement. Délai total de dix secondes, au plus quarante
lectures de 250 ms et pauses de 250 ms ; aucune pause si Banc est déjà prêt.
Les observations et leur coût restent publiés, hors capture et hors rendu mesuré.

Le budget de la préparation passe explicitement de 15 à 26 secondes pour
inclure cette attente et les contrôles existants. **Le budget global reste
150 secondes avec cinq secondes de réserve.** Les seuils du contrôle d’image,
de lecture légère, d’horloges, de capture et de rendu restent inchangés.
Si le temps restant ne permet pas la capture, le conducteur refuse avant son
démarrage. Il ne relâche aucune garde d’admission pour obtenir un résultat.

## Validation

**66 tests passent** : 23 contrôles de la nouvelle attente, 25 régressions du
conducteur et 18 de son transport. Dix-sept scénarios du conducteur comportent
trois succès simulés et quatorze refus attendus. Ils vérifient notamment le
démarrage retardé, l’échec annoncé, l’absence durable de disponibilité, le
changement d’origine temporelle/contexte et la fermeture avant toute capture.
Les anciens refus de propriétaire, image, transfert et horloges restent conservés.

Un démarrage réel du banc Web dans Chromium est volontairement retenu sur le
chargement du profil. Le profil n’est libéré qu’après deux observations de
`checking`. Le programme réel termine ensuite la préparation du terrain ; le
lanceur observe `rendered` et valide l’image de référence
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Quatre lectures de disponibilité, dont trois en préparation, précèdent cette
validation. Module retiré, session, contexte et navigateur fermés.

Ce test utilise une plateforme Android simulée dans un navigateur local.
La première fixture figeait à tort l’objet de plateforme avant l’initialisation
réelle de Capacitor ; Banc l’a refusée et le conducteur s’est arrêté proprement.
Cette preuve et son script sont conservés. La fixture corrigée laisse Capacitor
initialiser ses plugins et emploie une plateforme de test déclarée. Le second
essai local passe ; aucun de ces deux essais n’est une mesure de performance A53.
Aucune nouvelle minute de rendu chronométrée n’est répétée ici.

## État et suite

Le nouveau plan `reference-banc-ready-trace60-pilot-v2` est scellé sur ses sources
et outils, sans fichier d’autorisation. Le module de rendu injecté conserve son
empreinte `82e7b583be42fa96af69d283fd9f1f0b17b14b6f0afe54d4161f141ebeec182f` ;
le golden natif reste distinct du golden Chromium. L’ancien refus A53 et ses
fichiers privés sont conservés à l’identique. L’accord de l’essai précédent est
consommé et le nouveau plan ne permet aucune relance implicite.

Il reste à autoriser puis exécuter un premier pilote corrigé de référence sur
l’A53 : ouverture automatique de Banc, attente explicite de disponibilité,
rendu 60 secondes et trace finie de 70 secondes, arrêt au premier refus.
La précision des horloges et la couverture réelle de la trace restent à établir
avant toute comparaison du candidat. Aucun gain de performances n’est conclu.

Cinq espaces de travail et modifications étrangères préservés ; produit inchangé
depuis `246576253c74b5b60306a1b41424551107e232d4`. Tests produit antérieurs
réutilisés par identité, sept défauts historiques de formatage non corrigés.
Commit local sans push ; archive légère sans APK, pack ou donnée native brute.
[Manifeste](experiments/banc-readiness-local-2026-10-26/manifest.json).
