# Capture résidente complète et tri sur PC — 13 octobre 2026

**Le prototype local est validé pour préparer un nouveau pilote. Three.js reste le moteur. Aucun gain de fluidité ou de mémoire sur téléphone n'est démontré par ce lot. Aucun nouvel APK, accès A53 ou essai natif.**

Base : `1c36c44c56dc6b5533fa5512b8bd98780aa985f2`. Qualification locale enregistrée le 13 octobre dans les preuves ci-dessous. Les deux pilotes A53 précédents restent clos ; le dernier a refusé un manifeste complet à 5,9 ms pour un plafond de 5 ms. Le prototype intermédiaire « moins d'allocations » n'avait pas établi de gain régulier.

## Changement et contrat

L'assemblage Diagnostic capture les mêmes métadonnées, sans trier cache, tuiles actives/en disparition, files privées et préchargements sur le téléphone. Chaque texture reçoit un identifiant temporaire valable pour cet appel. Les descripteurs restent séparés par liaison : une métadonnée qui change sur une texture partagée n'est pas masquée par une déduplication. Aucun propriétaire GPU/image/buffer ne quitte la capture ; aucun cache inter-appels, purge, réhydratation ou GC forcé.

La capture brute utilise le schéma 2. Sur le PC, le décodeur vérifie version, champs complets, types, limites, épingles et cohérence des identifiants, puis restitue exactement le schéma canonique 1 : ordre UTF-16, priorité des slots `elev/color/overlay/normal`, alias, LRU, octets CPU, profils, origine et travaux privés. Chaque descripteur restitué est indépendant. Les contrôles d'admission existants restent utilisés ; les différences de format/octet des normales compactes sont toujours traitées selon leur contrat antérieur.

Les empreintes de contenu restent calculées dans le Diagnostic, hors fenêtre de performance. Leur contrôle de stabilité compare désormais la capture brute complète. Il conserve tous les contrôles d'identité des propriétaires, d'octets, de layout, de paramètres et de partage des images/buffers. Il est **plus strict sur l'ordre brut** des collections : une permutation équivalente peut arrêter un pilote ; elle ne peut pas faire admettre des données différentes. Le tri des lignes nécessaire à l'empreinte de contenu reste inchangé dans cette préparation. Avant l'admission sur PC, ses deux états sont reconvertis au schéma canonique.

Le plafond de 5 ms s'applique désormais à la **capture synchrone brute sur téléphone** ; il ne faut pas présenter ce coût comme celui de l'ancien contrôle comprenant le tri. Les sept phases et les erreurs détaillées restent instrumentées. Sérialisation/transfert et tri sur PC sont séparés. L'adaptateur du collecteur inclut lecture distante et tri dans **le même délai global de 60 secondes**, puis impose les mêmes trois observations stables sur au moins une seconde. Un échec n'est pas relancé pour chercher une observation favorable.

## Vérifications

- 16 tests Node : 500 populations de cache, limites jusqu'à 512 entrées, ordre UTF-16, alias et LRU exacts, sortie complète, transport invalide, mutations, contenu et collecteur. Le collecteur rejette aussi un tri hôte dépassant son délai partagé.
- 23 tests par variante : 18 contrôles de contenu adaptés au transport brut et cinq contrôles des vrais modules cache/terrain/files/workers. Bridges absents hors `mode=test`, cache/LRU conservés. Référence et candidat RG/gardes passent ; TypeScript sans diagnostic, quatre modules observateurs par assemblage.
- Trois contrôles Chromium de contenu avec vrais `ImageBitmap` et `Three.Texture` : pixels RGBA exacts et admission complète, modification CPU à taille identique refusée, remplacement d'image refusé sans fermer l'image résidente.
- 60 mesures Node et 60 Chromium, cinq paires alternées par taille et portée, 100 appels répétés par version. Sorties canoniques SHA-256 identiques dans chaque paire. Formatage vérifié sans changement sémantique, syntaxe et ESLint passent.

Les sources produit et les cinq espaces Git sont conservés. Les sept fichiers étrangers du principal restent intacts. Les contrôles produit inchangés ne sont pas relancés, et aucun nouveau check global des 1 979 tests n'est revendiqué.

## Mesures locales et limites

Médianes du **premier appel complet**, en ms. L'ancien lecteur effectue aussi le tri ; le nouveau ne mesure ici que la capture. Le coût du tri/validation est volontairement montré séparément.

| Banc     | Cache / actives | Ancien contrôle | Nouvelle capture | Tri/validation séparés sur le PC |
| -------- | --------------- | --------------- | ---------------- | -------------------------------- |
| Node     | 65 / 45         | 0,600           | 0,482            | 0,852                            |
| Node     | 105 / 60        | 0,642           | 0,504            | 1,339                            |
| Node     | 160 / 60        | 0,682           | 0,533            | 1,401                            |
| Chromium | 65 / 45         | 0,500           | 0,400            | 0,700                            |
| Chromium | 105 / 60        | 0,500           | 0,400            | 0,700                            |
| Chromium | 160 / 60        | 0,600           | 0,500            | 1,000                            |

La capture complète du premier appel baisse d'environ 20–22 % dans Node et 17–20 % dans Chromium. Le travail total est déplacé et augmenté par la validation hôte ; ce n'est pas une accélération de bout en bout. Les médianes répétées Chromium sont souvent à égalité (pas d'environ 0,1 ms, zéros issus de la résolution d'horloge). Le p95 à 160 entrées passe de 0,3 à 0,2 ms dans ce banc ; aucun gain régulier général n'est déduit.

Les charges JSON complètes de ces fixtures sont de 22 798 à 61 698 octets. Leur taille est enregistrée, mais leur sérialisation et transfert natifs ne sont pas qualifiés. Node utilise des métadonnées d'images simulées ; Chromium utilise de vraies textures/bitmaps dans une scène synthétique, sans rendu de terrain. Chaque version Node utilise un nouveau processus ; Chromium un nouveau contexte dans le même processus. Aucun démarrage froid Android, présentation écran, RAM PSS, autonomie ou gain produit n'est mesuré.

Le lancement Chromium dans le bac à sable a trouvé un répertoire Playwright différent. Le banc a utilisé ensuite le navigateur déjà installé, sans téléchargement et avec toutes les requêtes externes bloquées. Ce problème de lancement ne correspond à aucun essai A53.

## Décision et reprise

Le prototype justifie la **préparation locale du prochain pilote**. Il reste à raccorder son lanceur, enregistrer séparément capture/transfert/tri, convertir aussi les états de l'empreinte avant l'admission et vérifier les artefacts minifiés/natifs avant de construire les deux APK. Les anciens APK ne portent pas ce nouveau contrat et ne doivent pas être réutilisés comme s'ils le portaient. Le délai global de 60 s et le plafond de capture de 5 ms restent fixes.

Une installation des nouveaux APK nécessitera l'autorisation distincte prévue par `CLAUDE.md`, une vérification actuelle de l'A53 et la sauvegarde/restauration exacte de l'entrant et des données/réglages concernés. Production et Progressive resteront préservés. Aucun changement de moteur ni adoption du candidat RG/gardes n'est décidé ici.

Sources et preuves : [qualification](experiments/normal-capture-local-2026-10-13/qualification.json.gz), [mesures Node](experiments/normal-capture-local-2026-10-13/benchmark.json.gz), [mesures Chromium](experiments/normal-capture-local-2026-10-13/browser.json.gz), [contenu Chromium](experiments/normal-capture-local-2026-10-13/browser-content.json.gz), [manifeste des archives](experiments/normal-capture-local-2026-10-13/manifest.json). Sources exécutables et assemblages virtuels conservés dans cette petite archive ; aucun APK, pack ou donnée privée du téléphone.
