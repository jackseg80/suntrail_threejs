# Mémoire — acquisition Banc préparée localement, 29 octobre 2026

Le raccordement du lecteur mémoire à une acquisition ADB bornée est préparé et
vérifié par 24 tests locaux. Aucun accès téléphone dans ce lot, aucun APK créé
ou installé, aucun produit modifié. Ce premier contrôle doit admettre la lecture
sur Banc ; il ne compare pas encore le candidat à la référence.

## Contrôle concret préparé

Contrat `banc-memory-reader-compatibility-v1`, A53 `R5CT309CGAV`, 90 secondes
maximum, 34 commandes maximum, quatre renderers maximum, cinq secondes par
commande au plus et 16 Mio de réponses cumulées. Une réserve de fermeture de
1,5 seconde reste hors des lectures. Un seul essai, arrêt au premier refus et
aucun réessai automatique.

Avant ouverture, vérifier appareil/SDK/utilisateur, écran réveillé et déverrouillé,
puis chemin et empreinte de l'APK installé. La seule référence admise est l'APK
Banc déjà utilisé, SHA-256
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
Le lancement reprend MAIN/LAUNCHER et le composant exact déjà corrigés ; aucune
mise à jour, remise à zéro ou fermeture forcée. Banc sera laissé ouvert.

Identifier le processus principal, les services WebView liés exclusivement à
Banc et les renderers correspondants. Lire les identités de processus avant
et après les rapports : boot, PID, UID, début de vie et absence de traceur. Chaque
lecture d'identité contient deux relevés concordants ; chaque rapport mémoire
doit nommer exactement le processus attendu. La source vérifiée du dernier essai
fixe l'UID de référence de Banc à 10276.

La température et les liaisons de services sont également contrôlées avant/après,
ainsi que le chemin et l'empreinte de l'APK. Un renderer absent, étranger, remplacé,
redémarré ou une alerte thermique refuse l'essai. Les réponses et leurs bornes
temporelles sont sauvegardées uniquement sur PC. Les commandes n'écrivent aucun
fichier sur le téléphone ; l'ouverture normale de Banc peut initialiser ses caches.
L'intégrité octet par octet de toutes ses données n'est pas revendiquée.

Il n'y a ni dessin commandé, sonde solaire, trace Perfetto, module injecté,
redirection réseau ou modification de réglage. L'application peut naturellement
dessiner pendant son démarrage ; aucun tel dessin ne devient une fenêtre de vitesse.
Les autres SunTrail ne sont pas ciblés.

## Validation locale

Les rapports PSS et liaisons de services reprennent un ancien relevé Diagnostic
A53, transformé sur PC vers une identité Banc simulée. Les identités `/proc`
sont synthétiques. Cette simulation ne qualifie pas leur disponibilité native.
Le scénario admis comporte 22 commandes ; aucun outil ADB n'est exécuté par les
tests. Les huit tests du lecteur du lot précédent restent valides par empreinte.

Les 24 tests couvrent notamment identité d'APK erronée, verrouillage/veille,
lancement refusé, client étranger, température, UID et redémarrage des processus,
PSS du mauvais PID, dépassement de taille/délai, erreur de lecture, fermeture,
authentification du plan et interdiction d'ajouter installation/dessin/réessai.
Les enveloppes de processus doivent être ASCII, base64 canonique, complètes,
sans reste et avec deux vies de processus identiques. Les espacements usuels
du résultat de hachage sont acceptés, sans relâcher l'égalité du hash ou du chemin.

Le programme natif refuse un lancement sans fichier d'accord explicite. Cet
accord est lié à l'empreinte exacte du plan et à un dossier de tentative neuf.
Le lot ne crée aucun accord et n'exécute aucune commande sur l'A53.

## Portée d'un futur succès

Un succès admettrait uniquement la lecture des processus nommés de Banc. Les
rapports mémoire sont successifs ; leur somme n'est pas une mesure simultanée
ni la preuve d'un graphe complet de tous les processus Android/GPU. Aucun pic,
cache comparable, image/terrain prêt, cinq cycles, gain mémoire ou fluidité ne
serait qualifié par ce seul contrôle.

Après cette admission, préparer les phases et paires de comparaison, en gardant
les mêmes contenus/caches/images, la dispersion et la rétention après cinq cycles.
Un maximum échantillonné restera distinct d'un pic absolu. Le problème antérieur
de capture de présentations Android reste séparé et ses refus sont conservés.

Produit et cinq espaces Git conservés. Suites produit inchangées réutilisées,
sans déclaration de contrôle global vert : sept défauts historiques de format
restent signalés. Commit local seulement, aucun push.

Preuves compactes : [manifest](experiments/memory-acquisition-local-2026-10-29/manifest.json).
La prochaine action nécessite un accord distinct pour cette seule acquisition.
