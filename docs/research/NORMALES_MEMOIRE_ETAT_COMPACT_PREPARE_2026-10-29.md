# Mémoire Banc — raccordement de l'état compact, 29 octobre 2026

Le raccordement mémoire utilisait directement le volumineux rapport texte
Samsung. Il ne réutilisait pas l'adaptateur compact déjà présent dans les
contrôles natifs précédents. Le nouveau lot branche ce lecteur existant, sans
modifier son décodeur ni le reste de l'acquisition mémoire. Aucun accès A53 ici.

## Preuve réutilisée et correction

La commande compacte `dumpsys power --proto`, transportée en base64 avec
propagation des erreurs, a réussi dans le précédent essai A53 MAIN/LAUNCHER
du29 octobre :2492 octets transportés,1819 octets binaires,126,17 ms. Le
verdict global de cet ancien essai reste refusé pour le compteur de trace ;
seule la réussite de cette commande est réutilisée.

Le lecteur inchangé du25 octobre vérifie les champs de premier niveau : éveil,
démarrage terminé, système prêt et absence de changement d'état. Il refuse
champs requis absents, doublons, binaire tronqué ou transport non canonique.
Plafonds existants :98304 octets de transport et65536 octets binaires ; aucune
augmentation du plafond texte pour masquer l'arrêt précédent. Le contrôle de
déverrouillage reste distinct et inchangé.

Une comparaison exacte du code vérifie que seul ce raccordement de la phase
power change dans le conducteur mémoire. Lectures PSS, propriétaires, UID,
services, température, APK, délais et arrêt au premier refus restent identiques.
Le contrat et le dossier de tentative sont distincts de l'essai v1 clos.

## Validation

29 tests locaux passent : les24 tests de l'acquisition mémoire sont repris,
avec cinq contrôles du raccordement, dont la réponse compacte réelle conservée,
le refus du préfixe texte tronqué et les états système non prêt/en transition.
La réponse du contrôle power dans le scénario simulé est désormais celle
effectivement enregistrée sur l'A53. Les autres rapports mémoire/services restent
des données Diagnostic transformées et les identités `/proc` synthétiques.
Ces tests ne deviennent pas une exécution native du nouveau lot.

Les sources v1, l'arrêt sur dépassement de sortie et les autres verdicts natifs
sont conservés par empreinte. Les huit tests du lecteur PSS sont réutilisés.
Produit et cinq espaces préservés ; aucun APK, build, push ou publication.

## Prochaine exécution proposée

Contrat `banc-memory-reader-compatibility-v2-power-proto` : un seul contrôle de
compatibilité mémoire de la référence installée, ouverture exacte de Banc,
90 secondes et34 commandes maximum, identités/services/température/APK avant
et après, arrêt au premier refus sans réessai. Aucune installation, remise à
zéro, fermeture forcée, trace, redirection, dessin commandé ou réglage modifié.
Banc est laissé ouvert et peut initialiser ses caches lors de son démarrage.

Un succès ne serait pas encore une comparaison référence/candidat, une mesure
de pic ou une preuve de fluidité. Les limites détaillées du
[protocole mémoire](NORMALES_ACQUISITION_MEMOIRE_PREPAREE_2026-10-29.md) restent
applicables. L'accord de l'essai v1 est consommé ; un nouvel accord explicite
est nécessaire avant cette exécution. Aucun accord créé dans le lot local.

Preuves : [manifest](experiments/memory-power-proto-local-2026-10-29/manifest.json).
