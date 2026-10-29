# Lancement corrigé et contrôle d'horloge franchis — collecte A53 refusée le 29 octobre 2026

L'essai unique du lanceur corrigé est **clos et refusé pour la mesure de performance**. Deux points progressent : Banc s'ouvre avec la commande MAIN/LAUNCHER et atteint le rendu ; le diagnostic nominal des huit ancres sauvegardées passe sous le plafond de 100 ms, à **79 699 940 ns**. Le compteur global de données écartées augmente toutefois de 3 à 4 pendant la phase comprenant le rendu et les ancres. Aucune trace n'est lue ; aucun gain de fluidité, de mémoire ou choix de moteur n'est admis.

Le plan `reference-banc-main-launcher-checkpoints60-v4`, SHA-256 `dd42088b17c1822ecc78ea7494d0a149da8b00cd3a321d8063b76761bf7d3a44`, est exécuté une seule fois après l'accord « Oui, lance ; A53 prêt ». L'essai dure **66,67 secondes**, sous son budget de 150 secondes. Aucun APK, réglage ou fichier téléphone modifié, aucune relance. Le [lanceur corrigé localement](NORMALES_LANCEUR_BANC_MAIN_CORRIGE_2026-10-29.md) envoie une seule ouverture du composant exact avec MAIN et LAUNCHER. Le premier plan, l'identité de référence et l'image initiale sont vérifiés ; la préparation du terrain aboutit.

La fenêtre de rendu déclarée de 60 secondes est terminée sans faute interne, avec huit ancres, dont quatre lectures navigateur portant leur provenance précise. La garde légère maximale est de 2,30 ms. Les 7 186 soumissions enregistrées ne sont pas un nombre d'images présentées ni des FPS. Le transfert détaillé des soumissions, le contrôle d'image final et le contrôle final d'identité ne sont pas exécutés, le refus survenant avant ces étapes.

Les nouveaux relevés situent mieux la hausse du compteur :

| Relevé | Rejets globaux | État observé |
|---|---:|---|
| Session différée, avant démarrage | 3 | Tampon vide, aucun vidage demandé |
| Sources prêtes, avant le rendu | 3 | Session active, 32 768 octets écrits |
| Rendu et ancres terminés | 4 | Session encore active ; arrêt sur ce contrôle |

La plage temporelle compatible avec le changement couvre **60 570,57 ms**, en incluant les incertitudes des deux requêtes. Elle englobe le rendu, les ancres et la fermeture du lecteur d'horloge ; elle ne prouve pas que le rejet s'est produit à l'intérieur des seuls dessins chronométrés. Le producteur et le tampon concernés ne sont pas identifiés. Les compteurs de perte surveillés dans le tampon de la session restent à zéro ; 2 859 008 octets y sont écrits pour une capacité de 8 388 608 octets. Cela ne démontre pas que le rejet global avant insertion dans un tampon est sans effet.

Au dernier relevé, sept vidages sont demandés et acquittés, aucun n'échoue. Le résultat de vidage final vaut encore zéro, la session étant active au moment du refus : **le vidage final après arrêt n'est pas vérifié**. Le pilote applique son contrat sans l'assouplir, libère les tampons et s'arrête avant leur lecture. Aucun fichier de trace n'est disponible ; aucun contrôle du domaine BOOTTIME de la trace, aucune analyse FrameTimeline ni aucune couverture de présentations n'est admis.

Le diagnostic d'horloge est exécuté ensuite **uniquement sur les fichiers PC**. Les sous-fenêtres navigateur sont contenues dans leurs opérations complètes, avec les contrôles d'identité conservés ; leurs largeurs vont de 6,91 à 8,99 ms, contre 26,09 à 29,88 ms pour les gardes complètes. Le helper d'alignement inchangé, avec les hypothèses nominales de précision de 2 ms et de dérive de 100 ppm, retourne 79,70 ms d'incertitude. Ce succès conditionnel ne constitue ni une calibration physique, ni une vérification du domaine de la trace absente, ni une comparaison causale de vitesse avec l'ancien essai. Le verdict natif demeure refusé.

Le nettoyage est confirmé : module temporaire retiré, lecteur d'horloge arrêté avec absence observée, connexions et redirections possédées fermées, FreeBuffers acquitté puis absence de la session nommée observée sur la même connexion. Cette dernière observation n'est pas indépendante. Zéro requête pendante, aucune défaillance de transport, aucun nettoyage en attente. Le journal est complet : 253 enregistrements, 1 405 958 octets. Produit, anciens résultats et cinq espaces de travail préservés.

Les preuves sont dans `outputs/progressive-terrain/normal-main-launcher-a53-2026-10-29` : `audit.json`, `diagnostic.json`, `clock-diagnostic.json` et `HANDOFF.md`. Les données brutes restent sous le dossier natif de la préparation ; l'archive versionnée ne duplique aucun APK ou journal Android volumineux.

Le [plan d'origine](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md) vise l'apparition rapide d'une carte complète et d'un relief réel, la réduction de mémoire et l'absence de régression ; il demande de dimensionner l'instrumentation et d'arrêter une piste dont le coût ne correspond pas au bénéfice mesuré. Le banc actuel isole une scène de référence ; ce n'est pas une qualification globale de l'application. Les corrections caméra et zoom 2D déjà intégrées restent distinctes ; les candidats de normales/mémoire ne sont ni retenus ni rejetés par ce refus de collecte.

**Bilan d'utilité : ne pas rejouer le même pilote et ne pas préparer immédiatement une nouvelle variante appareil.** L'ouverture est franchie et l'alignement nominal est exploitable sous ses hypothèses ; l'obstacle restant est l'intégrité de la collecte et son attribution. Une prochaine action devrait répondre à une question nouvelle — attribution du rejet ou acquisition indépendante — avec un périmètre et des critères écrits avant tout nouvel essai. Le bilan global reste ouvert ; Three.js reste le moteur et aucune tolérance n'est relâchée pour obtenir un résultat favorable.
