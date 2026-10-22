# A53 : métadonnées à12ms et proposition de contrôle séparé

État vérifié le 22 octobre 2026. HEAD entrant 6a7b619d59de475387fc1d9a4d8f30c38f0587dc.

Le diagnostic corrigé établit le motif du refus : snapshotMs=12, valeur finie et
positive, supérieure à la limite5ms du contrat actuel. Le blocage est donc mesuré
sur le relevé de métadonnées. Aucun dessin demandé, copie de pixels ou lecture
--latency. Ce résultat ne mesure pas le coût du moteur, du GPU ou du candidat.

## Résultat natif unique

Lors de la préparation, ADB est accessible avec l'autorisation locale adéquate ;
le relevé d'alimentation indique Dozing. L'utilisateur confirme ensuite avoir
réveillé/déverrouillé l'A53 et affiché Banc. Une seule tentative neuve est ouverte
avec le modèle de sérialisation validé au lot précédent. Aucun ancien dossier
consommé n'est rejoué.

Référence installée vérifiée par SHA-256 :
7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde.
Processus, couche propriétaire et contexte unique de la page Banc sont liés avant
évaluation. Résultat : refus à image-before/stage metadata, snapshotMs12,
fullControlMs16,299999952316284 ; activeMs et readPixelsMs nuls. RPC hôte89,2963ms,
passage complet4425,6402ms. Ces durées décrivent des périmètres distincts, pas un
coût de rendu de16,3ms ni du GPU de89,3ms.

L'erreur détaillée arrive maintenant sur le PC. La durée snapshot est connue,
mais sa répartition interne entre l'appel snapshot, ses calculs et les validations
ne l'est pas. Le code appelle notamment getTileCacheStats et construit des listes
courtes ; rien dans cette seule mesure ne démontre que le cache est responsable.
Aucun nouveau préchauffage ou réessai destiné à faire passer5ms.

Nettoyage réussi : client CDP fermé, seule redirection créée supprimée. Aucun
postflight applicatif après refus, installation, lancement/arrêt d'application,
reset, réglage ou écriture de fichier téléphone. Les métadonnées peuvent mettre à
jour leurs compteurs de diagnostic en mémoire. Les refus antérieurs restent clos.

## Proposition concrète, locale et non exécutée sur téléphone

Le contrat actuel est bloquant à5ms sur le relevé complet, même hors des dessins.
La proposition change explicitement cette règle ; elle ne requalifie pas le résultat
12ms et ne prétend pas optimiser le moteur.

| Élément                                       | Contrat actuel        | Proposition                                          |
| --------------------------------------------- | --------------------- | ---------------------------------------------------- |
| Relevé complet avant/après                    | plafond5ms            | hors fenêtre des dessins, plafond1000ms, coût publié |
| Contrôle léger document/horloge/propriétaires | contrôle de cohérence | budget strict5ms à chaque vérification               |
| Image complète                                | hors dessins,10s      | même plafond10s, relevé complet inclus               |
| Dessins                                       | 30maximum,5s          | inchangé                                             |
| Session/lecture Android                       | 60s et16Kio/250ms     | inchangé                                             |
| Admission des anciens refus                   | non                   | non                                                  |

Le relevé complet conserve requireReady, l'intégralité des signatures de ressources,
les témoins, les compteurs et les comparaisons finales. Il n'est pas remplacé par
une simple lecture de compteurs. Les relevés avant/après restent avant le début et
après la fin de la séquence chronométrée. La garde légère vérifie document visible,
URL/timeOrigin, références renderer/scène/caméra et méthodes d'origine, horloge
monotone, avec arrêt si sa propre durée dépasse5ms. La caméra, les fenêtres et les
ressources complètes sont encore comparées après les dessins. Aucun hook global
renderer/RAF n'est installé.

Le coût perturbateur de cette nouvelle observation reste à calibrer ; séparer le
relevé ne le rend pas neutre. L'indicateur de présentation et la correspondance
horloges/contenu restent à qualifier. Cette proposition vise uniquement un pilote
de progression de30dessins, pas une mesure de performance admissible ni une
campagne A/B de60s. Elle requiert l'acceptation explicite du changement de contrat
avant essai natif. Le modèle comporte une garde d'autorisation correspondante.

## Vérification locale

Onze tests passent sur le runtime proposé : sept cas de conservation/nettoyage et
de refus, relevés complets synthétiques de12ms placés hors des480ms de30dessins,
plafond1000ms et horloges invalides, maintien du budget5ms de la garde légère et
conservation de guardMs dans les erreurs. Les10tests initiaux sont conservés ;
l'ajout du cas de sérialisation justifie le dernier passage de11tests.

Sources proposées : full-metadata.mjs, visual-next.mjs, runtime-next.mjs,
failures-next.mjs ; runtime-next.js compilé sans modifier le runtime exécuté.
Modèle run-next-contract-template.txt analysé syntaxiquement, plan proposal-plan.json
non autorisé et non exécuté sur téléphone. Après mise en forme, le bundle est
reconstruit en mémoire et comparé à l'identique ; les sources testées sont préservées.

Les2 015tests produit et TS/lint déjà valides sont réutilisés après contrôle
d'identité des sources produit. Sept défauts de format historiques restent ouverts,
aucun check global produit vert. Cinq espaces, APK et pack entrants préservés.
Dumps globaux étrangers à Banc conservés seulement localement avec empreintes ;
reçus, résultat, sources et tests archivés sans APK/pack/binaire. Commit local,
aucun push.

## Suite

Faire accepter ou refuser cette modification précise du contrat de métadonnées.
Si acceptée, créer une tentative neuve avec le plan proposé et vérifier l'A53 ;
arrêt au premier refus, aucun réessai favorable. Si refusée, conserver le blocage
5ms et ne pas prétendre avoir testé la progression. Three.js reste retenu et le
bénéfice du candidat reste inconnu.

Preuves : outputs/progressive-terrain/normal-presentation-draw30-diagnostic-a53-2026-10-22/ ; archive compacte :
docs/research/experiments/presentation-draw30-diagnostic-a53-2026-10-22/manifest.json.
