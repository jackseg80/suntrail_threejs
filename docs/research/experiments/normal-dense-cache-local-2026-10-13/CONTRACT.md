# Contrat de transport complet, version 3 / cache-row-35-v1

- Scope : prototype local du cache et de sa reconstruction hôte, sans APK/
  installation ni changement de campagne fermée. Pas de fonction de cache de
  métadonnées, déduplication de bindings ou visite directe du BoundedCache.
- Capture synchrone entière, ordre d'itération/LRU et ordres des getters identiques
  au manifeste brut v2. Identifiants d'owners locaux à l'appel, jamais conservés.
- Cache : objet exact schema=3, layout=cache-row-35-v1, entries, pinnedKeys,
  contentFingerprinted=false. entries est une seule liste plate de primitives,
  divisée en rangées de35 cellules : clé, pin, octets CPU, quatre bindings8cellules.
- Binding : tag, largeur, hauteur, format, type, id, dataTexture, dataBytes.
  tag0 : absent, les sept cellules suivantes sontnull. tag1 : présent ; bits2/4
  indiquent format/typeundefined et imposent null dans la cellule du transport.
  bit8 indique un scalaire invalide et interdit l'admission hôte, même aprèsJSON.
  Les tags admis sont donc0,1,3,5,7, sans champs ignorés ou layout deviné.
- Scalairesformat/type : undefined/null/boolean/string/nombre fini, comme le
  décodeur v2. Une valeur unsupported est remplacée parnull avec bit8 ; aucune
  référence d'objet format/type ne sort du helper. Valeurs comptées invalides
  deviennent-1 et clés nonstringnull : refus hôte conservé après sérialisation.
- Maximum512 rangées,128pins, ids<2048, tableaux entièrement denses. Chaque
  binding est relu séparément. Même id avec des layouts/tagdifférents refusé,
  y compris la collisionundefined/null que JSON.signature v2 pouvait masquer.
- Hôte : vérifier forme/tag/payload/bornes puis reconstruire tous les objets v2
  et appeler les décodeurs historiques. Sortiecanonique schema1 inchangée.
  Snapshot brut extérieur schema3, les autreschamps restent ceux du v2.
- Gardes5ms bruts/60s collecte/4MiBtransport inchangées ; huit lectureshorloge,
  septphases, cacheEntryCount=v3.entries.length/35 après échec seulement.
  Pas d'admission partielle, tri native, chauffeourelance, champ supprimé.
- L'empreinte de contenu actuelle lit le schéma2 : conserver son format et ses
  captures dans cette étude, sans raccorder le v3 à un pilote natif. Un futur
  raccord doit gérer séparément ce point, tester ses mutations/budgets et
  empêcher les anciens lecteurs/scopes de consommer silencieusement le v3.
- Qualité requise : égalité brute reconstruite/canonique sur populations et
  captures sauvegardées, alias/LRU/pins/getters/mutations, rejets avant/aprèsJSON,
  bornes et budgets exacts. Gains de taille mesurés séparément des coûtsCPU.
  Aucun gain de rendu, mémoire ou coûtA53 déduit d'un format pluscompact.
