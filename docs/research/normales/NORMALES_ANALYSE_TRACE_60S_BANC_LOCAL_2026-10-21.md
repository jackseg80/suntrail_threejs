# Normales — analyse de traces Banc/60 secondes raccordée localement, 21 octobre

Le nouvel analyseur hors ligne raccorde les helpers temporels de **60 secondes**
au comptage des présentations de **SunTrail Banc**. **21 tests passent**, ainsi
que cinq requêtes dans le vrai lecteur de traces. Aucun accès téléphone, APK,
code produit, calibration native ou gain candidat dans ce lot.

Base : `d0e45139ec366e673c01f267f654603fcfe6a7c4`. Les anciens analyseurs,
helpers et résultats restent inchangés. Three.js est conservé.

## Raccordement et provenance

Le nouvel `analyze.py` reprend le conducteur hors ligne du 16 octobre dans un
dossier distinct. Il exige le contrat `bench-trace60-v1`, le package
`com.suntrail.threejs.benchmark` et sa `BenchActivity`. Ses requêtes recherchent
toutes les instances de ce package avant d'exiger une instance unique ; elles
ne filtrent pas par un PID choisi qui masquerait une autre instance.

Les trois helpers du [lot 60 secondes](NORMALES_HORLOGES_60S_BANC_LOCAL_2026-10-21.md)
sont vérifiés par SHA-256 avant import : alignement, comptage des enveloppes,
comptage des tokens. Le lecteur de trace local conserve son empreinte fixée.
Aucun lancement de processus ou accès appareil ne se produit à l'import de
l'analyseur ; seule une invocation explicite exécute le lecteur local.

Chaîne : requête et empreintes → alignement des ancres → pertes/erreurs →
horloges appariées et bornes de trace → instance de processus → frames/liens
compositeur → comptage des enveloppes → nouvelle vérification des entrées →
résultat dans un dossier neuf.

La requête et la trace sont hachées avant et après. Les requêtes SQL, CSV et
journaux du lecteur sont conservés. Tout refus garde sa phase et ses fichiers ;
aucun résultat d'analyse n'est produit dans ce cas. Un dossier existant est
refusé sans être écrasé. Le premier échec arrête les requêtes suivantes.

## Contrôles conservés

- Fenêtre nominale au plus 60 000 ms, budget des ancres de 70 s et incertitude
  au plus 100 ms ; les précisions et dérives fournies restent des hypothèses.
- La trace doit couvrir toute l'enveloppe possible. Les snapshots MONOTONIC/
  BOOTTIME sont appariés, encadrants et sans variation d'offset observée.
- Processus unique, PID/UID/couche cohérents et durée de vie compatible avec
  l'enveloppe. Une durée de vie absente est déclarée non entièrement observée.
- Jointure externe vers SurfaceFlinger : les liens manquants restent visibles
  puis sont refusés. Tokens dupliqués, liens ambigus, frames non terminées,
  dérives d'identité et pertes ne donnent pas un comptage favorable partiel.
- Trace au plus 128 Mio ; au plus 20 000 lignes de frames, requête plafonnée à
  20 001 pour détecter le dépassement ; CSV au plus 8 Mio et requête au plus 30 s.
  La taille du CSV est contrôlée après écriture, pas par un plafond d'écriture
  en continu. Aucun délai global de campagne native n'est ajouté ici.

L'origine APK/révision/campagne est obligatoire mais déclarée. Elle n'est pas
attestée indépendamment par la seule présence d'une trace ou d'un processus.
Les noms de couches réels du Banc devront encore être observés et qualifiés.

## Preuves locales

Les seize tests d'orchestration antérieurs sont adaptés à une fenêtre nominale
de 60 s et à l'identité Banc. Ils couvrent la chaîne complète, l'adaptateur
fichiers avec lecteur simulé, les requêtes exécutées dans SQLite, les horloges,
les pertes, limites, identités, sorties exclusives et empreintes incorrectes.
L'oracle indépendant vérifie les bornes de comptage/débit sur **81 fenêtres**.

Cinq tests supplémentaires vérifient le nouveau contrat, les sources 60 s
effectivement chargées, le refus d'une identité Diagnostic ou d'une fenêtre trop
longue avant requête, l'ancien analyseur resté Diagnostic, la modification d'une
entrée après lecture et le délai dépassé avec un seul appel et refus conservé.

L'exemple enregistré est entièrement synthétique : huit ancres, six lignes de
frames dont une abandonnée et deux tokens associés à la même présentation.
L'analyse retourne des bornes de **deux à trois présentations admissibles**,
distinctes des cent soumissions déclarées. Ce n'est pas une observation A53.

Les cinq requêtes passent aussi dans le vrai lecteur fixé par empreinte, sur
la trace Diagnostic historique déjà conservée : zéro ligne d'erreur, une borne,
quatre lignes d'horloge, **zéro processus et zéro frame Banc**. Aucun renommage
Diagnostic → Banc, sélection de fenêtre, analyse de performance ou réhabilitation
d'ancien résultat. Les empreintes de la trace et du lecteur sont identiques
avant et après. Ce contrôle prouve uniquement la compatibilité SQL et CSV.

## Limites et suite

Les sorties conservent `nativeExecutionReady`, `nativeAlignmentQualified`,
`methodAdmitted`, `performanceQualified` et `memoryComparisonAdmitted` à faux.
Le débit reste conditionnel au contrat d'horloge ; les p95 des enveloppes sont
descriptifs, pas les bornes du p95 réel. Aucun temps GPU ou gain de FPS déduit.

La suite locale est le conducteur de collecte propre au Banc : identités,
ancres, bornes et durée de trace compatibles avec 60 s, délais communs et
conservation des refus. Il devra utiliser ce nouvel analyseur sans reprendre
les lanceurs natifs consommés. Les bornes physiques et l'attribution devront
être qualifiées avant d'admettre une mesure ; le coût de la trace nécessite
un indicateur commun indépendant de cette même trace.

Le [protocole A/B/C](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md) reste
applicable. La neutralité de préparation, la calibration, le PSS attribué et
la comparaison du candidat restent ouverts. Aucun nouveau pilote appareil
n'est préparé comme exécutable ou autorisé par ce lot.

Les modules passent la syntaxe Python ; les scripts de conservation passent
syntaxe, ESLint et formatage à code exécutable équivalent. Sources produit et
dépendances inchangées : les 2 015 tests, types et lint précédents sont réutilisés.
Les sept défauts historiques de formatage subsistent. Cinq espaces de travail
préservés, aucun push.

Preuves : `outputs/progressive-terrain/normal-bench-trace60-local-2026-10-21/`.
Archive compacte sans copie de trace native, lecteur, APK, pack ou clé :
`experiments/bench-trace60-local-2026-10-21/manifest.json`.
