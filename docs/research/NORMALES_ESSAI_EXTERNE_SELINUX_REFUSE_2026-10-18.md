# A53 externe : arrêt au contrôle SELinux, aucune restauration tentée

Le 18 octobre 2026, après l'accord « Oui, lance l'essai externe », le conducteur
du commit `6f145fbff20fd9da015d941ada61297ca50f9e6b` est lancé une seule fois.
L'essai dure environ trois secondes, sous le plafond de 120 secondes. Il s'arrête
à la première erreur et sa réservation est consommée. Aucun réessai.

Le premier contrôle des processus passe : deux candidats isolés sont rattachés
à d'autres applications, aucun candidat direct Diagnostic n'est observé et les
deux listes correspondent. Les nouvelles synthèses avant/après sont bien
persistées avec noms hachés ; 17 lectures de métadonnées sont enregistrées. Ce
constat concerne cet instant observé, sans preuve de verrouillage global.

Quatre commandes de fichiers sont ensuite observées dans l'unique nouveau
dossier externe du Diagnostic : création de la racine, création de `live`, envoi
du contenu synthétique A, puis lecture de l'archive de `live`. Le validateur
refuse cette première archive avec l'erreur « SELinux label absent or outside
observed root policy ». Le résultat reste `complete: false`, phase `archive:live`,
aucun reçu et aucune restauration tentée. Les commandes B, les déplacements et
les quarantaines ne sont pas exécutés. Les trois commandes de mutation ont une
sortie vide et un statut local nul ; cela ne qualifie pas les métadonnées ou le
contenu final de chaque fichier.

L'événement de l'archive conserve 19 968 octets de sortie et l'empreinte SHA-256
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`.
Le flux brut n'a pas été persisté : l'échec d'inventaire précède la sauvegarde de
la baseline. Le parseur exact refuse soit une étiquette PAX SELinux absente, soit
une étiquette différente de sa politique externe observée. Sans les octets du
flux, ni l'entrée exacte refusée ni son étiquette ne peuvent être déterminées.
Aucune reconstruction à partir de l'empreinte ou supposition d'étiquette n'est
présentée comme preuve.

Les fichiers d'essai restent sous
`.suntrail-restore-probe-bd76a21cf275045095dd3ccc3d3aae36/live` dans l'espace
externe du Diagnostic. Leur contenu complet et leurs métadonnées ne sont pas
qualifiés. Aucun accès aux espaces CE/DE dans le catalogue de fichiers, aucun
APK, suppression, arrêt d'application, changement des données/réglages utilisateur
ou répétition. Les preuves natives originales restent inchangées.

Cinq tests locaux vérifient le point d'arrêt, les limites de preuve, le refus
d'une déclaration de succès/reçu inventée, les commandes hors périmètre, les
erreurs de transport et les journaux de processus. Les huit sources exécutées
(six conducteur/support, deux parseurs) sont recopiées à leurs empreintes
préparées ; les noms des applications étrangères restent exclus des copies
publiques. Les 18 tests de préparation restent valides et sont réutilisés.
Le produit et les dépendances sont inchangés ; contrôles produit précédents
réutilisés, sept défauts de formatage historiques maintenus. Cinq espaces Git et
deux APK conservés vérifiés. Commit local seulement, sans push ou publication.

CE et DE restent vérifiés sur leurs fichiers synthétiques et versions testées.
L'externe reste non qualifié. La suite locale utile est de préparer la conservation
bornée d'une archive synthétique refusée avant son inventaire, pour pouvoir
examiner une éventuelle nouvelle observation. Ce lot ne raccorde pas cette
conservation et ne prépare aucune répétition native. Le contrôle SELinux reste
strict. La restauration de données réelles, le verrouillage global et les mesures
CPU/mémoire/fluidité ne sont pas qualifiés ; aucun gain de performance nouveau.

Preuves : [résultat natif](experiments/android-external-run-2026-10-18/captured-run/result.json.gz),
[archive refusée — événement seulement](experiments/android-external-run-2026-10-18/captured-run/operation-04.json.gz),
[comparaison des processus](experiments/android-external-run-2026-10-18/captured-run/check-1/membership-comparison.json.gz),
[analyse](experiments/android-external-run-2026-10-18/assessment.json.gz),
[revue](experiments/android-external-run-2026-10-18/review.json.gz).
