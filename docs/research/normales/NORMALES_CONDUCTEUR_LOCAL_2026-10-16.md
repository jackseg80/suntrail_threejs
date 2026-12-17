# Conducteur de référence local — 16 octobre 2026

L'enchaînement local des réglages, admissions de terrain, horloges, fenêtre et analyse est assemblé et testé. Deux parcours distincts existent : fluidité de référence et PSS de référence. **Ce conducteur ne possède pas d'entrée d'exécution native. Aucun gain sur téléphone n'est établi et aucune nouvelle campagne A53 n'est lancée.**

## Portée et preuves

Le conducteur réutilise les helpers qualifiés, avec 16 dépendances Node et 11 dépendances Python vérifiées par SHA-256, ainsi que l'exécutable Python. Il ne lance ni l'ancien pilote consommé, ni ADB, ni un processeur de trace. Les lecteurs navigateur réel et Android préparés précédemment restent à raccorder dans une future entrée native distincte.

La qualification actuelle emploie un stockage privé synthétique, des instantanés terrain de fixture, un propriétaire de rendu simulé et une horloge Node virtuelle partagée. Une fenêtre avance de 30 secondes virtuelles. Les ancres BOOTTIME sont simulées. L'analyseur hors ligne réel traite des lignes de requête **générées à partir des enveloppes synthétiques**, sans lire une trace. Sa fourchette [2, 3] vérifie l'assemblage comptable ; elle n'est pas une mesure de FPS. Le parcours PSS utilise le collecteur préparé avec son transport de fixture et six rondes synthétiques ; il ne démarre ni trace, ni fenêtre navigateur, ni analyse de présentations.

Les 12 tests ciblés passent. Cinq exécutions persistantes couvrent les deux parcours positifs, le refus à 5,6 ms, une valeur de réglages devenue inconnue et un dépassement de délai coopératif. Les preuves sont dans [l'archive](experiments/normal-driver-local-2026-10-16/manifest.json), avec empreintes des fichiers bruts et stockés.

## Arrêts et restauration

- Le profil effectif contrôle les 30 champs du contrat. Les instantanés doivent aussi correspondre au preset, à la source, à la résolution, à la portée, aux ombres, au zoom et au mode du profil préparé.
- Le seuil de capture reste strictement de 5 ms ; le cas à 5,6 ms s'arrête en 2D avant la préparation 3D, la trace ou toute mesure. Les cohortes de résidence partagent toujours le budget de 60 secondes.
- Quatre ancres précèdent et quatre suivent la fenêtre, dans un même domaine d'horloge hôte. Des marges de 20 ms entourent les marqueurs. Le premier essai local avait omis ces marges et a été refusé par l'alignement ; sa preuve est conservée. Aucun seuil n'a été relâché.
- La trace simulée est arrêtée avant les contrôles lourds après fenêtre. La nouvelle configuration de capture native reste à qualifier.
- Chaque phase a un délai borné et reçoit un signal d'annulation. Ces délais locaux ne prouvent ni un coût physique natif ni l'interruption d'une opération synchrone bloquante.
- Après annulation, le conducteur attend les opérations encore en cours, puis confirme le déchargement avant de restaurer exactement la chaîne d'origine. Une opération qui ignore l'annulation, un déchargement échoué ou une valeur inconnue entraînent un refus de restauration aveugle. Les ressources propres sont tout de même fermées et les erreurs cumulées sont conservées.

Le journal exclusif est borné à 160 entrées, 4 Mio par document et 16 Mio au total, avec flush/fsync. Les sous-lectures d'horloge conservent leurs bornes internes en cas d'échec ; elles ne remplacent pas une ancre externe complète. Les erreurs de phase et de persistance sont conservées ensemble. Un fichier `outcome-provisional` isolé ne suffit pas à prouver la réussite du retour au demandeur. Les réglages d'origine réels restent hors journal : seuls leur présence et leur empreinte y figureraient.

## Contrôles et suite

Les 2 015 tests produit passent dans 172 fichiers. TypeScript passe. Le contrôle général reste interrompu par les sept défauts de formatage déjà connus ; la preuve ESLint antérieure est réutilisée après vérification des sources inchangées. Les nouveaux helpers passent syntaxe, ESLint et formatage à code exécutable équivalent ; le bridge Python passe la compilation syntaxique. Les cinq espaces de travail et leurs modifications étrangères sont contrôlés avant et après commit.

La prochaine étape est de définir puis raccorder l'entrée native de référence, avec identité de cible/document, capture réelle et sauvegarde/restauration appareil. Elle doit résoudre l'admission du coût initial : le dernier pilote A53 reste fermé sur 5,6 ms, au-dessus du plafond de 5 ms. Les bornes physiques d'horloge, le coût de l'instrumentation, l'attribution des processus et la couverture complète du pack restent ouverts. Une qualification locale sur fixtures ne les remplace pas. Comparaison du candidat, répétitions et décision mémoire/fluidité ne sont pas encore admises.

Three.js reste retenu. Aucun code produit, APK, pack, dépendance, installation, push ou publication n'est modifié par ce lot.
