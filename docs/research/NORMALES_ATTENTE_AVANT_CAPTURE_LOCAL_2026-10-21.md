# Contrôle d'image — attente avant transfert, 21 octobre 2026

Une variante du contrôle d'image passe **17 tests et cinq scénarios Chromium/CDP**
en local. Elle conserve les mêmes pixels complets et le plafond actif cumulé
de 5 ms. **Aucun nouvel essai A53, APK ou changement produit dans ce lot.**

Base : `b80fc7c666738a1bf4044cbe17e2d7e3ef6b4d44`. La capture A53 précédente
reste refusée à 29,8 ms de travail actif, dont 16,2 ms dans le bloc de
soumission WebGL. Son journal ne sépare pas les appels de ce bloc ; il ne
prouve pas une cause précise ni un coût GPU isolé. Aucun réessai à chaud de
cette tentative n'est effectué et aucun seuil n'est augmenté.

## Différence examinée

La variante attend la fin des commandes graphiques déjà soumises **avant**
les requêtes d'état et la copie vers un tampon de pixels, puis attend une
seconde clôture avant de rapatrier ce tampon. Les deux attentes sont sondées
avec un délai GPU nul et différées par temporisation. Aucun dessin
préparatoire supplémentaire, réduction d'image, sous-échantillonnage ou
tolérance de pixels n'est ajouté.

La première clôture vise à éviter qu'un travail graphique antérieur fasse
bloquer la soumission du transfert ou une requête d'état. C'est une hypothèse,
pas l'explication démontrée du refus A53. L'approche utilise les mécanismes de
[synchronisation WebGL2](https://registry.khronos.org/webgl/specs/2.0/) et de
[lecture différée décrits par MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).
Ces références ne garantissent aucun plafond de coût d'implémentation Android.

La capture porte toujours sur 640 × 480 × 4 octets et son SHA-256 doit rester
exact. Le budget actif comprend initialisation, allocation, deux clôtures,
sondages, requêtes d'état, transfert, copie et libération des seuls objets
détenus par le contrôle. Le cumul des phases doit rester sous 5 ms, même si
chacune est individuellement plus courte. Les attentes différées et le hachage
restent publiés séparément. L'instantané d'état garde son propre plafond de
5 ms ; le pilote garde son délai global partagé de 60 secondes et son arrêt
au premier refus.

Le contrôle refuse aussi toute modification du numéro d'image pendant ses
attentes, perte de visibilité, contexte perdu ou état GPU erroné. En cas
d'échec d'une libération, les autres objets détenus sont encore proposés à la
libération ; l'essai reste refusé. Aucun objet étranger n'est supprimé.

## Vérifications et résultats locaux

Les 17 tests couvrent pixels complets, ordre des deux attentes, plafond
cumulé, délai commun aux attentes, absence de transfert avant première clôture,
visibilité, numéro d'image, allocations/copie/libération refusées et contexte
perdu. Ce sont des modèles d'ordre et de gardes, pas un modèle de coût Android.

Les cinq scénarios utilisent un vrai Chromium, WebGL et HTTP/WebSocket CDP,
avec toutes les opérations ADB simulées : succès complet, cache modifié,
empreinte d'image attendue incorrecte, Android exigé dans Chromium Web et banc
déjà échantillonné. Les quatre refus n'ouvrent aucune nouvelle fenêtre de
dessin. Le marqueur du cache modifié est conservé.

Le succès complet conserve les trois images exactes et les fenêtres de
60/120 dessins du collecteur existant. Les trois coûts actifs sont d'environ
2,5, 0,9 et 1,8 ms, avec des attentes avant/après transfert d'environ
16–18 ms chacune. Aucun dessin n'est effectué pendant ces attentes ; les
numéros d'image contrôlés sont 14, 74 et 194. Le passage distant dure environ
3,08 secondes. Ces valeurs sont issues du GPU logiciel Chromium et ne
constituent ni une amélioration A53 ni une comparaison de performance
entre les variantes de normales.

Seul le module de capture est remplacé dans l'observateur construit. Le
collecteur, ses gardes, le lecteur d'origine, le profil, les empreintes, les
API du banc et les APK sont conservés. Sources originales exécutées, sources
formatées, graphe de construction et équivalence des observateurs avant/après
formatage sont contrôlés et archivés. Les contrôles produit inchangés sont
réutilisés : 2 015 tests antérieurs, types et lint ; les sept défauts de
formatage préexistants restent ouverts, sans nouveau succès global annoncé.

## Suite

Le protocole de référence peut être proposé avec ce seul observateur
différent : même APK déjà installé, une minute globale, trois contrôles
d'image et fenêtres 60/120, aucun lancement, installation ou réglage changé,
arrêt au premier refus. Aucun accord ou fichier de tentative native n'est
créé dans ce lot. Le dernier banc refusé n'est pas réutilisé automatiquement.

La prochaine lecture d'identité devra établir un banc prêt, neuf pour ce
pilote et sans fenêtre antérieure ; une disponibilité incorrecte arrête
l'essai. Même un succès qualifierait d'abord la méthode native. Il ne
démontrerait pas la fluidité du candidat, la mémoire totale, les mouvements
de carte ou un changement de moteur. Three.js reste retenu.

Preuves : `outputs/progressive-terrain/normal-bench-prefence-local-2026-10-21/`.
Archive : `experiments/bench-prefence-local-2026-10-21/manifest.json`.
