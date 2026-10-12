# Normales — admission de la méthode de mesure sur A53, 12 octobre 2026

**Le pilote de méthode passe pour référence et candidat : même cadrage rendu,
même population visible de 60 tuiles physiques, couverture complète avant/après.
La comparaison de RAM/fluidité n'a pas encore été effectuée. Three.js reste
le moteur et le candidat demeure isolé.**

L'utilisateur a autorisé ce pilote distinct : deux passages de 30 secondes avec
les APK Diagnostic existants, sauvegarde de l'état actuel et restauration exacte.
Les APK ne sont pas reconstruits. La copie de l'APK entrant est réutilisée après
vérification de son empreinte actuelle ; les réglages/données sont sauvegardés
à nouveau à chaque tentative. Aucun pack ni projet n'est dupliqué.

## Résultat admis — native-v3

| Contrôle                                                      | Référence                                  | Candidat                                                    |
| ------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------- |
| Population physique comparée en fin de passage                | 60 tuiles                                  | Les mêmes 60, empreintes d'élévation et métadonnées exactes |
| Pose, origine, projection et inverse de vue réellement soumis | Identiques                                 | Identiques                                                  |
| Couverture avant / après                                      | 414 720 / 414 720 pixels aux deux lectures | Identique, 100 % aux deux lectures                          |
| Coût du masque avant / après, hors fenêtre                    | 63,7 / 76,8 ms                             | 166,9 / 70,1 ms                                             |
| Coût maximal du bridge des normales                           | 1,9 ms                                     | 1,5 ms                                                      |
| Soumissions rejetées pour cadrage incorrect                   | Zéro                                       | Zéro                                                        |
| Exceptions JavaScript de page                                 | Aucune                                     | Aucune                                                      |
| Normales vivantes observées                                   | 60 textures ImageBitmap                    | 60 DataTexture RG, zéro bitmap                              |

Le masque est bien exécuté à la résolution native du buffer de dessin 432×960.
Son maximum observé de 166,9 ms respecte le plafond de préparation de 1 500 ms,
strictement hors mesure de fluidité/PSS. Le bridge reste sous 5 ms. Les différences
de coût du masque ne mesurent pas une différence de vitesse du moteur : elles
incluent notamment la préparation de shaders de contrôle dans des processus
différents. Aucun chronométrage comparatif de rendu n'est admis à partir de cela.

Profil réellement observé, identique avant/après et entre variantes : `balanced`,
swisstopo, résolution 64, range 5, relief **2**, ombres actives, DPR 1,2, date
solaire `2026-06-21T12:00:00Z`. Le preset applique le relief 2 malgré la valeur 1
proposée dans les réglages entrants du banc ; le rapport retient le profil réel.
Pose prescrite `[0,19000,9000]`, cible `[0,1500,0]`, origine `{8557,5786,14}`.

Le contrôle de cadrage s'effectue à `Scene.onBeforeRender` sur la scène et caméra
attendues, puis au retour de la soumission. Il protège aussi les 16 composantes
de la matrice inverse de vue. Seule la dernière pose effectivement soumise est
conservée avec des compteurs bornés, aucune liste de ressources ou de frames.
Un cadrage incorrect ou un callback absent reste rejeté. La caméra courante
entre deux rendus est conservée comme diagnostic distinct : elle diffère après
le passage référence, alors que les soumissions vérifiées restent exactes.

## Arrêts conservés et corrections du banc

- Première tentative : le contrôle composé du départ 3D n'aboutit pas dans son
  délai de 30 s ; candidat non installé. Cet ancien contrôle n'enregistrait pas
  les trois valeurs responsables, donc aucune cause moteur n'est déduite.
- `native-v2` : préparation explicite 2D puis bouton 3D, avec journal des valeurs
  et un seul délai total de 30 s. La référence atteint 100 % de couverture avant
  et après, mais la lecture de la caméra après le passage ne correspond pas à la
  pose prescrite. La paire est refusée, candidat non installé.
- Le code de `scene.ts` appelle `controls.update()` avant de décider si un rendu
  est nécessaire. Une pose intermédiaire peut donc évoluer sans être soumise.
  Le nouveau contrôle vise l'instant effectif de rendu, sans désactiver cette
  physique et sans transformer la lecture intermédiaire en preuve de cadrage.
  Onze tests locaux passent : 1 000 soumissions, corruption de pose, mauvais
  callback, callback manquant, 16 composantes d'inverse corrompues et restauration.
  Quatre tests du départ 3D protègent notamment le délai partagé et l'absence de
  bascule accidentelle d'une vue déjà en 3D.
- `native-v3` : les deux passages passent, sans baisse de seuil ni changement
  d'APK. Les deux arrêts restent des preuves négatives du banc, sans résultat
  comparatif de performance.

## Limite mémoire maintenant identifiée

La population visible est appariée, mais le préchargement inactif diffère :
**105 entrées de cache** pour la référence avant/après, contre **84 puis 104**
pour le candidat. Les clés inactives ne sont pas capturées par le bridge actuel.
Les compteurs de textures et les estimations de bytes ne corrigent pas cette
différence de résidence. Ils ne servent pas à calculer un gain RAM.

Le candidat expose **30 Mio de buffers JS RG** pour ses normales vivantes.
L'absence de tels buffers JS en référence ne signifie pas absence de mémoire
native des ImageBitmap. Les allocations du pilote GPU, la PSS et les pics ne sont
pas mesurés. La population complète de rasters est fingerprintée en fin de passage,
pas à chaque frame. Cette admission vise la méthode et les entrées finales ; elle
ne constitue pas une campagne répétée à états mémoire de départ identiques.

Les compteurs de soumissions ne sont pas des frames Android présentées. Aucune
trace Perfetto, correspondance d'horloges de mouvement, PSS, énergie, navigation
libre ou rétention après cinq cycles n'est mesurée ici.

## Restauration et suite

À **13:15:19 heure suisse**, les contrôles finaux passent : APK/UID/versions/
premières installations des trois applications, données sauvegardées et réglages
fichier par fichier, redirections ADB et cinq workspaces préservés. Diagnostic est
arrêté. Toutes les tentatives disposent de leur propre preuve de restauration.
L'entrant reste SHA-256
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Aucun effacement de données, changement produit, push ou publication.

Prochaine action locale : préparer un contrôle de résidence incluant le cache
inactif et les préchargements, puis qualifier les horloges de la vraie fenêtre
et la présentation Android avant les paires répétées et la PSS. Ce suivi relève
des étapes 1/4/7 du plan initial. L'admission visible est acquise ; aucune adoption
globale du candidat n'est autorisée ou démontrée.

Preuves : `outputs/progressive-terrain/normal-measurement-local-2026-10-12/`,
avec `native-v3` comme version admise. L'[archive légère des preuves](experiments/normal-method-a53-2026-10-12/manifest.json)
conserve les sources, résultats et arrêts avec leurs empreintes. APK et sauvegardes
privées restent hors Git.
