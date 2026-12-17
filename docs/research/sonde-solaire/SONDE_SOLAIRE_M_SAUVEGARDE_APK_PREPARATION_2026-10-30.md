# Sonde solaire M — récupération de l'APK entrant

Le 30 octobre 2026, la récupération de l'ancien APK A installé sur l'A53 est
préparée localement. **Elle n'a pas encore été exécutée et aucun nouvel accord
appareil n'est créé dans ce lot.** L'objectif est de disposer d'une restauration
exacte avant les futures mises à jour A/M ; ce n'est pas un test de performance.

## Opération proposée

Un essai unique, limité à **deux minutes**, vérifie les identités des applications,
copie vers un dossier neuf du PC le seul APK de SunTrail Diagnostic, puis contrôle
taille, empreinte, signature et reconstruction exacte de la sauvegarde compacte.
Un nouveau relevé vérifie les identités après copie. Arrêt au premier échec,
sans réessai automatique. Les fichiers partiels sont conservés en cas de refus.

L'APK attendu est l'ancienne référence A :

- taille : **655 634 858 octets** ;
- SHA-256 : `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331` ;
- certificat Diagnostic : `b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.

Aucune application n'est ouverte, aucun APK installé, aucune préférence lue ou
modifiée et aucun fichier écrit sur le téléphone. Seul le fichier d'installation
est récupéré : **les données de l'application ne sont pas sauvegardées par cette
opération**. Le lecteur borné et les contrôles d'identité déjà admis sont réutilisés.
La copie possède sa propre limite de 60 secondes, dans le plafond global.

## Conservation compacte

Le fichier copié est conservé sans modification de ses octets signés. La recette
réutilise les 620 200 343 octets du pack Suisse de l'ancien M déjà présent sur le
PC ; les deux segments restants font **35 434 515 octets, soit environ 34 Mio**.
Aucune recompilation, recompression de l'APK ou nouvelle signature.

Une reconstruction complète sur le PC doit reproduire exactement l'empreinte
de l'ancien A. Le fichier de reconstruction est ensuite retiré. La capture
complète temporaire n'est retirée qu'après signature valide, reconstruction
exacte et identités appareil inchangées. Les suppressions concernent uniquement
ces fichiers neufs nommés, dans le dossier possédé par l'essai. Aucun nettoyage
récursif. Si un contrôle échoue, la capture reste disponible pour analyse.

La phase temporaire peut nécessiter environ 1,3 Go supplémentaires ; le contrôle
exige **au moins 2 Gio libres** sur le disque de travail. La conservation finale
dépend de l'ancien M : son fichier source doit rester présent et son empreinte
est vérifiée avant chaque reconstruction.

## Validation et autorisation

**21 tests locaux réussis** : quinze tests JavaScript et six tests Python sur de
petits fichiers synthétiques. Ils couvrent les interruptions, les limites de
sortie, l'arrêt sans réessai, la signature refusée, les empreintes incorrectes,
la reconstruction, les changements d'identité et l'interdiction de retirer la
capture avant tous les contrôles. Ces tests n'utilisent ni ADB ni un APK A réel.
Ils ne prouvent donc pas que la sauvegarde appareil est déjà obtenue.

Le plan fige les sources, outils, données d'identité déjà lues et artefacts de
référence. L'accord futur doit viser cette copie, ce plan, l'A53 et un identifiant
d'essai neuf. L'accord du contrôle d'identité précédent est consommé et rejeté
explicitement pour cette nouvelle opération. Le contrôleur ne crée aucun accord
à la place de l'utilisateur.

Le succès de la sauvegarde ne donnera pas d'autorisation d'installation et ne
qualifiera pas la restauration des données/réglages. Ce coordinateur et les
quinze paires A/M restent des étapes distinctes. M reste désactivé par défaut.

Capsule : `outputs/progressive-terrain/solar-incoming-recovery-local-2026-10-30/`.
Plan `recovery-plan.json`, contrôleur `run-recovery.mjs`, compactage
`freeze_apk.py`. Les [preuves compactes](experiments/solar-incoming-recovery-local-2026-10-30/manifest.json)
conservent les scripts et résultats locaux ; aucun APK, pack, accord réel ou
relevé privé appareil n'est ajouté à Git. Sources produit et cinq espaces Git
préservés, sans publication.

Exécution autorisée ensuite : la [sauvegarde A53](SONDE_SOLAIRE_M_SAUVEGARDE_APK_A53_2026-10-30.md)
réussit en 56 secondes. L'ancien A est maintenant reconstructible exactement
depuis sa recette compacte ; aucun APK complet supplémentaire n'est conservé.
