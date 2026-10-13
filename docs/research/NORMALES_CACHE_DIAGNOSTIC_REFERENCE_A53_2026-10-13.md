# Cache — diagnostic de référence 2D terminé sur A53, 13 octobre 2026

**Le diagnostic autorisé se termine : trois captures complètes stables du même
cache, 65 entrées et 45 tuiles actives, coût synchrone 5,0 puis 1,5 et 1,0 ms.
La première capture est exactement au plafond de 5 ms. APK entrant et fichiers
sauvegardés restaurés, six contrôles vrais. Aucun gain de vitesse ou de RAM établi.**

Base Git `a129560146a15b0651fdaf37ea8b1b9d5ffa9cc7` ;
[APK unique vérifié](NORMALES_CACHE_APK_REFERENCE_PREPARE_2026-10-13.md) et
[lanceur ciblé](NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md).
Installation et diagnostic précisément autorisés par le propriétaire.
Three.js reste le moteur ; normales RG/gardes isolées, piste Map non sélectionnée.

## Observations acquises

A53 SM-A536B / R5CT309CGAV, déverrouillé, thermique 0, batterie 24,2 °C au
préflight (24,0 °C au contrôle préalable), sans guidage/REC. Sauvegardes actuelles
vérifiées : réglages 27136 octets, petites données 231936 octets. APK entrant
réutilisé après égalité du SHA installé
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.

| Observation complète | Cache / actives | Capture brute téléphone | Canonicalisation sur PC |
| -------------------- | --------------: | ----------------------: | ----------------------: |
| 1                    |         65 / 45 |                  5,0 ms |                0,917 ms |
| 2                    |         65 / 45 |                  1,5 ms |                0,347 ms |
| 3                    |         65 / 45 |                  1,0 ms |                0,245 ms |

Vingt lectures légères des travaux privés, maximum 1,6 ms ; collecte totale
11757 ms, sous le délai partagé 60 s. Trois observations complètes stables
sur au moins une seconde ; cache/LRU/alias/profil et files de travaux admis selon
les critères existants. Chaque brut est relu, recanonisé et rapproché des reçus
réellement utilisés. Tailles JSON et durées de lecture distante sont conservées
séparément ; elles ne mesurent pas seules la sérialisation native.

La garde refuse les captures **strictement supérieures à 5 ms**. L'observation
5,0 ms est donc admise, mais sans marge mesurée au plafond. Les valeurs sont celles
de `performance.now`, pas une borne statistique ni un comptage des présentations.
Les lectures/canonicalisations hôte font partie de la collecte, pas du coût
synchrone brut affiché dans cette table.

## Ce que le diagnostic ne démontre pas

Le dépassement de l'ancien pilote n'est pas reproduit ici. Son nombre d'entrées
reste inconnu ; les 65 entrées actuelles ne peuvent pas lui être attribuées.
Le complément retenu ne change que l'erreur **après** dépassement ; le chemin
réussi conserve le manifeste et les lectures d'origine. Cette réussite ne prouve
donc pas qu'il accélère le contrôle. Démarrage, JIT, charge ou GC peuvent être des
hypothèses, aucune n'est identifiée par cet essai.

Aucune erreur de budget pendant ce diagnostic : les nouveaux compteurs d'erreur
ne sont pas sollicités nativement. Leur raccordement a été vérifié avec horloge
synthétique dans l'application minifiée et via tests simulés ; aucune preuve
native d'un message de dépassement avec compteurs ici.

Référence seule en 2D : aucun candidat, passage 3D, empreinte SHA compacte,
couverture 3D, trace, fenêtre, PSS ou FPS. Le résultat `completed:true` signifie
ce diagnostic achevé/restauré ; méthode globale et décision mémoire restent
ouvertes. Aucune hausse du seuil, purge, GC forcé ou relance favorable. Cette
campagne est consommée et ne doit pas être rejouée.

## Restauration et preuves

Restauration vérifiée le **13 octobre à 15:09:30 Suisse**
(`2026-10-13T13:09:30.890Z`). Six vérifications vraies : APK/UID/versions des
trois applications, fichiers de réglages, fichiers des données sauvegardés,
redirections ADB, cinq espaces Git et Diagnostic arrêté. Production et Progressive
préservés ; aucune donnée effacée. Cookies/caches hors sauvegarde non revendiqués.

Sources du lanceur et de l'APK encore identiques aux empreintes qualifiées,
liaison exacte revue/observateur/APK. Sources produit et sept fichiers étrangers
préservés. Preuves publiques archivées sans nouveaux gros binaires ni fichiers
privés. Aucun push/publication ; pas de nouveau benchmark local.

## Suite

L'admission 2D de ce passage permet de préparer en local le prochain contrôle
de référence **3D et contenu compact**, en réutilisant l'APK actuel : c'est la
partie que les arrêts précédents empêchaient d'atteindre. Conserver le plafond
5 ms, les informations d'échec et les gardes de contenu ; la première capture
à la limite interdit de revendiquer un coût natif fiable dans tous les contextes.

Ne pas construire une nouvelle paire de performances ni promouvoir RG/gardes
avant qualification de cette étape. Un prochain passage appareil devra avoir
un lanceur/parcours propre, autorisé distinctement, avec restauration. Téléphone
inutile pour sa préparation locale.

[Revue](experiments/normal-cache-reference-diagnostic-a53-2026-10-13/review.json.gz),
[captures complètes](experiments/normal-cache-reference-diagnostic-a53-2026-10-13/reference-2d-residence.json.gz),
[résultat](experiments/normal-cache-reference-diagnostic-a53-2026-10-13/pilot-result.json.gz),
[restauration](experiments/normal-cache-reference-diagnostic-a53-2026-10-13/restoration.json.gz),
[relais](experiments/normal-cache-reference-diagnostic-a53-2026-10-13/HANDOFF.md).
