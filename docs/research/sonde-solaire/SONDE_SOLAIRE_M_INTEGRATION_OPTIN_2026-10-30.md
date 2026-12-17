# Sonde solaire M — intégration locale opt-in, 30 octobre 2026

**M est maintenant intégré dans le dépôt principal, désactivé par défaut.** Le
build conserve A tant que `VITE_SOLAR_TERRAIN_ENVELOPE=1` n'est pas fourni
explicitement. Aucune installation, activation générale ou publication dans
ce lot ; les applications déjà installées sur les téléphones ne changent pas.

## Changement intégré

Le calcul de la sonde solaire ponctuelle prépare une enveloppe conservative
des tuiles qu'il peut consulter : dernière tuile utilisée, tuiles actives et
références de l'index, y compris les grandes tuiles. À l'extérieur de cette
enveloppe, le relief reste inconnu ; à l'intérieur, le sélecteur et l'interpolation
de référence font autorité. Les limites opaques, personnalisées ou non finies
font déléguer au comportement de référence.

L'enveloppe est recréée à chaque invocation synchrone. Elle ne traverse aucun
`await`, n'est pas renvoyée au reste de l'application et ne crée ni registre
persistant ni copie de raster. Les dix autres fonctions d'analyse, dont les
samplers et rayons de référence, sont inchangées. La sonde est toujours appelée
avant la recherche asynchrone du nom du lieu dans l'interface.

Cinq fichiers runtime/configuration sont identiques, après normalisation des
fins de ligne, à M déjà qualifié le 8 octobre. Les deux fichiers de tests sont
repris, avec deux cas ajoutés à la suite d'intégration : changement d'origine
pour un même point physique, et disparition puis retour des données d'altitude.
L'analyse d'un parcours, le picking, le drapage et les ombres rendues conservent
leurs chemins actuels. Aucun texte utilisateur modifié.

## Vérifications actuelles

| Contrôle | Résultat |
| --- | --- |
| Compatibilité avec la source actuelle | Les trois fichiers existants sont identiques à leur base attendue ; quatre nouveaux fichiers sans conflit |
| Contrats d'intégration | Sources runtime M reprises exactement, dix fonctions de référence inchangées, portée et synchronisme vérifiés |
| Suite complète, A par défaut | **2 033 tests, 174 fichiers : réussis** |
| Suite complète, M explicitement activé | **2 033 tests, 174 fichiers : réussis** |
| TypeScript et lint du produit | Réussis |
| Builds JavaScript/PWA A et M | Réussis, flags résolus respectivement `0` et `1`, chunks différents |
| Budgets JavaScript inchangés | Respectés dans les deux builds ; précache mesuré sans les assets publics : environ 1,60 Mio |
| Format global | Toujours les sept fichiers historiques déjà signalés ; aucun défaut supplémentaire |

Les premiers lancements des deux suites complètes ont été faits simultanément :
un test d'enregistrement a dépassé cinq secondes dans chacune ; la suite A a
aussi signalé trois erreurs de fermeture de worker. Ces résultats sont conservés.
Les suites ont ensuite été exécutées séparément, avec quatre workers et les
mêmes délais de tests : toutes deux passent. Ce constat est compatible avec
une contention locale, sans établir à lui seul une cause exclusive. Aucun code
d'enregistrement n'a été modifié pour obtenir le succès.

Le premier build a été arrêté avant émission par un contrôle trop strict : Vite
résout `publicDir: false` sous la forme d'une chaîne vide. Le contrôle accepte
maintenant les deux représentations désactivées ; le refus initial est conservé.

Pour économiser le disque, les deux builds utilisent la configuration de
production avec copie du dossier public désactivée : ses 17 fichiers représentent
environ 665 Mio, dont les packs pays. Chaque sortie JavaScript/PWA fait environ
3,08 Mo. Les packs ne sont ni recopiés ni modifiés. Ces builds vérifient la
compilation et les budgets JS ; ils ne sont pas des APK, une recette hors ligne
complète ou une preuve du budget de précache d'une release avec tous ses assets.

## Résultats réutilisés et limites

Le gain solaire historique d'environ 90 % concerne cinq paires A53 comparables
et un lot précis de trois sondes. La paire Zurich à population différente reste
exclue. Les sources runtime exactes et les nouveaux tests permettent de garder
ces preuves comme historique de M ; aucune nouvelle mesure A53 n'a eu lieu
aujourd'hui et aucun gain de FPS, RAM ou autonomie n'est déduit.

L'activation générale reste séparée de cette intégration opt-in. Le protocole
élargi historique A/M et les contrôles fonctionnels ultérieurs doivent être
rapprochés avant de préparer le prochain complément appareil : ne pas refaire
les lectures déjà valides, ni employer le pilote RG pour M. Toute réduction ou
modification d'un critère de qualification doit être explicite.

Le rapprochement des preuves des 8–9 octobre est effectué : la paire native de
60 secondes préparée en commun à Grindelwald est fonctionnellement admise
(80 rasters avant, 86 après dans les deux variantes), avec restauration vérifiée.
La paire précédente, à population différente, garde son exclusion des temps.
Ni l'une ni l'autre ne remplit la campagne répétée de performance ou les autres
scènes du protocole élargi. La nouvelle intégration locale ne transforme pas
les soumissions de rendu en FPS ni les mesures RG en résultats M.

Il reste donc à préparer les artefacts actuels et le complément A/M documenté :
les répétitions/scènes prévues, les interactions solaires pendant l'usage,
gestes et hors ligne, puis les contrôles mémoire applicables et le S23 selon
leur portée. Le lecteur déjà admis pourra être réutilisé seulement après
adaptation explicite de son identité/périmètre ; le runner RG ne convient pas
à M. Aucun nouveau contrôle générique identique du lecteur ou de RG direct
n'est requis par ce lot. Le détail est figé dans `qualification-gaps.json`.

Les cinq espaces Git, les sept changements étrangers et les preuves des essais
précédents sont préservés. Aucun push, tag, APK, upload ou déploiement.
Capsule : `outputs/progressive-terrain/solar-envelope-main-optin-local-2026-10-30/`.
Voir [preuves compactes](experiments/solar-envelope-main-optin-local-2026-10-30/manifest.json).

Complément local du même jour : les [artefacts Diagnostic actuels A/M](SONDE_SOLAIRE_M_ARTEFACTS_ACTUELS_2026-10-30.md)
sont signés et reconstructibles exactement avec stockage compact. Le contrôle
de préparation du terrain refuse encore la stabilisation de A dans son délai ;
aucune nouvelle qualification fonctionnelle A/M ni campagne appareil admise.

État ultérieur du 30 octobre : le [contrôle local avec GPU](SONDE_SOLAIRE_M_CONTROLE_LOCAL_GPU_2026-10-30.md)
réussit sans assouplir les critères. L'A53 est ensuite identifié en lecture seule
et son [APK entrant A est récupéré et vérifié](SONDE_SOLAIRE_M_SAUVEGARDE_APK_A53_2026-10-30.md),
avec conservation compacte. Aucun essai A/M natif actuel ni installation dans
ces étapes ; coordinateur, réglages et complément de qualification restent ouverts.
