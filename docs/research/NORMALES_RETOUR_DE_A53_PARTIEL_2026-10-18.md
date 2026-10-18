# A53 : retour synthétique DE vérifié, espace externe non testé

Le 18 octobre 2026, après l'accord « Oui, lance l'essai DE/externe », le conducteur
préparé au commit `2799e32d9ffd346231a9986fc816ea80ff71d707` est lancé une seule
fois. Il termine en environ sept secondes, sous le plafond de 120 secondes, puis
s'arrête à la première erreur, sans réessai. Aucun code du conducteur n'est changé.

Le retour de quatre fichiers synthétiques dans un nouveau dossier DE est vérifié.
Les 11 entrées (quatre fichiers et sept dossiers) retrouvent contenu, modes,
UID/GID, contexte SELinux et dates exacts. Les archives de l'original A, du stage
restauré et du live final A ont la même taille de 19 968 octets et la même empreinte
SHA-256 `74d546d0697b84984ec8db612b5379ad988eff70c0a369d4e0092ced6d09808c`.
L'état B distinct est stable avant/après déplacement. Le reçu DE est écrit sur le
disque avant le contrôle suivant et reste dans le résultat global échoué.

Seize commandes de fichiers DE sont observées : 11 mutations et cinq lectures
d'archive. Trente-deux lectures de métadonnées sont conservées : 17 au premier
contrôle, puis 15 au second. Le premier contrôle résout les propriétaires des
candidats observés et ne désigne aucun auteur Diagnostic. Le second s'arrête lors
de la comparaison des processus, avant toute commande de fichier externe. Aucun
second identifiant de démarrage n'est lu : le refus intervient sur le premier
terme du contrôle « appartenance des processus ou démarrage changé ».

Les candidats du début des deux contrôles sont conservés localement. La liste
brute après le second contrôle n'est pas conservée ; ses événements contiennent
son empreinte et sa taille. On ne peut donc pas attribuer le changement à un
processus précis après coup. Les noms des applications étrangères sont exclus de
la copie publique des preuves. Le verrouillage global des auteurs n'est pas acquis.

Les dossiers `live`, `quarantine-a` et `quarantine-b` de ce test DE restent sous
`.suntrail-restore-probe-964ad907c716562b3671625252e4f9c8` dans l'espace DE du
Diagnostic. Aucun fichier CE ou externe n'est écrit dans ce nouvel essai. Aucun
APK installé, aucune suppression, aucun arrêt d'application ni modification des
réglages ou données utilisateur. La réservation de cet essai est consommée et ne
doit jamais être effacée pour le relancer.

Six tests locaux passent sur les preuves : retour DE, altérations d'archive et de
reçu, erreur globale conservée, refus de commandes hors périmètre, erreurs de
métadonnées et absence de rejeu natif. Les sept sources du conducteur et des
parseurs sont recopiées avec leurs empreintes préparées ; les preuves natives
originales restent inchangées. Le produit et les dépendances sont inchangés ; les
contrôles globaux antérieurs sont réutilisés, avec les sept défauts de formatage
historiques toujours signalés. Les cinq espaces Git et les deux APK conservés
sont vérifiés. Commit local seulement, sans push ni publication.

Le bilan synthétique couvre désormais CE (essai précédent) et DE (cet essai),
dans leurs versions testées. L'espace externe reste ouvert. Cela ne valide pas
une restauration de données réelles, la cohérence de bases actives ou les mesures
CPU/mémoire/fluidité. Aucun nouveau gain de performance n'est revendiqué. La suite
est une analyse locale de la portée du contrôle des processus avant de proposer
un éventuel essai externe distinct ; aucune répétition automatique de cet essai.

Preuves : [résultat natif inchangé](experiments/android-remaining-run-2026-10-18/captured-run/result.json.gz),
[reçu DE](experiments/android-remaining-run-2026-10-18/captured-run/completed-de.json.gz),
[analyse](experiments/android-remaining-run-2026-10-18/assessment.json.gz),
[revue](experiments/android-remaining-run-2026-10-18/review.json.gz).
