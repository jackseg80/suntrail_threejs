# Zermatt — capture du refus préparée localement

Le 1 novembre 2026, le diagnostic est préparé sans accès au téléphone, sans
installation et sans changement du produit. Il corrige le manque de preuve du
[refus Zermatt](SONDE_SOLAIRE_M_ZERMATT_REFROIDI_A53_2026-11-01.md) ; il ne corrige
pas encore la cause de l'instabilité native, toujours inconnue.

## Changement borné

Le nouveau port hérite du port qualifié. Pendant `run()` seulement, il fournit
une vue de la page qui intercepte le refus précis du contrôle existant
`waitPopulationStable`. Avant le nettoyage normal, une lecture copie le snapshot
que ce contrôle a déjà créé à son échec. L'erreur d'origine est ensuite propagée,
sans réessai ni admission d'une mesure échouée.

La capture conserve les derniers relevés de file et stabilité, les clés et
états des tuiles, la présence et la taille des rasters, la présence des meshes,
le profil imposé et le point prescrit. Elle exclut préférences, contenu des
rasters, texte du DOM, URL et objets arbitraires de l'application. Les futurs
relevés natifs resteront privés, hors Git.

Bornes : 96 relevés, 256 tuiles, 64 Kio de données copiées et une seconde
d'attente côté lanceur. Les troncatures sont déclarées ; les comptes sur un
échantillon ne sont pas présentés comme comptes complets. Origine et page exactes
requises. Budget déjà expiré : aucune nouvelle lecture. Lecture impossible,+trop grosse ou trop lente : statut explicite, refus initial toujours conservé.
L'échec de l'écriture du journal ne masque pas le refus initial.

Une expiration d'attente ne peut pas annuler une évaluation Playwright déjà
partie ; la fermeture existante de la page et du processus possédés reste la
responsabilité du `finally` de la série. Aucun nouveau lecteur ni fichier n'est
copié sur le téléphone. Quand le contrôle réussit, aucune lecture n'est ajoutée.

Les délais de stabilité (45 secondes, dont trois secondes identiques), la garde
thermique, le cadrage, le chargement, les trajets et les comparaisons ne changent
pas. La page réelle de session reste disponible telle quelle pour l'arrêt et
la restitution ; aucun remplacement n'est conservé dans la session.

## Vérifications locales

- **26 tests passent** : copie limitée et sans mutation, manque de snapshot,
  mauvaise origine, succès sans lecture ajoutée, refus conservé, délai et taille,
  budget expiré, journal impossible, arguments et résultat du port inchangés,
  observation avant le `finally`, restitution avec page originale, refus des
  appels concurrents et validation du nouveau plan.
- Le vrai contrôle de stabilité sérialisé est exécuté avec une horloge virtuelle
  sur une tuile synthétique en chargement : son refus produit un snapshot copié
  contenant bien les manques de raster et mesh.
- **Deux cas Chromium réels passent** sur une page synthétique locale isolée :
  stabilité réussie sans capture, puis chargement refusé avec capture. Le délai
  d'une seconde de cette fixture accélère uniquement le test local ; le plan
  natif garde ses 45 secondes. Ce n'est ni un essai Android ni un diagnostic
  du terrain réel de Zermatt.
- Entrée, sélection/installations, arrêt et restitution sont hérités inchangés.
  Le nouveau lanceur ne diffère du précédent que par le port observé, la
  restriction à Zermatt et le partage du registre des accords à usage unique.
  Les sources et outils sont liés par empreinte ; la preuve de restitution
  précédente est réutilisée sans prétendre à une qualification native de la
  nouvelle capture. Les 2 033 tests produit précédents restent pertinents,
  leurs sources et dépendances n'ayant pas changé.

## Tentative Zermatt suivante

Une unique tentative avec cette capture est ensuite autorisée, puis close après
le refus initial et la restitution complète. Elle identifie les deux clés
`swisstopo_8552_5831_14` et `swisstopo_8553_5831_14` au zoom 14. Les tuiles sont
marquées chargées et ont un mesh, mais leur taille raster est absente du snapshot;
la file globale est inactive. Les valeurs d'origine ne fournissent pas la cause
de cette incohérence. La mesure est refusée ; M n'est pas installé. Voir le
[rapport de cette tentative](SONDE_SOLAIRE_M_ZERMATT_CAPTURE_A53_2026-11-01.md).

## Plan prêt, lors de sa préparation

Capsule :
`outputs/progressive-terrain/solar-population-capture-local-2026-11-01`.
Plan : `plans/zermatt.json`, SHA-256
`96c8af7166ad52bb784ad90b9603f7b371e4aab9aa7b76e808fc5267e8e2f576`.

L'ancien plan reste intact. Le nouveau conserve cinq paires A/M, dix processus
neufs et trajets de 60 secondes, une pause fixe de 60 secondes par sélection,
55 minutes au total avec restauration de l'APK entrant, des quinze préférences
sur deux démarrages et de la valeur USB initiale. Les trois APK PC existants
sont réutilisés en lecture seule. Aucune compilation ou copie complète nouvelle.

**Aucun accord appareil n'est créé ni consommé par ce travail local.** L'accord
du premier essai Zermatt est explicitement rejeté. Un nouvel accord explicite
est nécessaire pour exécuter ce plan ; arrêt au premier refus, sans réessai.
La capture est prête localement mais pas encore vérifiée sur Android.

Le bilan produit reste inchangé : Grindelwald cinq paires, Zurich cinq,
Zermatt zéro ; M désactivé par défaut. Aucun nouveau gain ni qualification
générale n'est revendiqué. Les anciens résultats, refus et cinq espaces de
travail sont préservés. Lot local commité sans push ni publication.
