# Pilote de lecture Android assemblé localement — 24 octobre 2026

Le pilote est désormais assemblé avec les contrôles Android existants, le lecteur
et le canal à événements. **15 tests et deux scénarios locaux de bout en bout
passent. Aucun ADB, téléphone, APK ou code produit utilisé/modifié dans ce lot.**
Les commandes Android restent simulées ; le navigateur et les connexions HTTP/CDP/
WebSocket sont réels et locaux. Aucun gain de performance A53 n'est ajouté.

## Essai appareil préparé

Un seul pilote sur l'A53 `R5CT309CGAV`, dans la référence déjà installée de SunTrail
Banc (`com.suntrail.threejs.benchmark`), déjà ouverte et au premier plan. L'APK doit
correspondre à l'empreinte de référence
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde` ; sa présence
actuelle n'est pas affirmée et sera vérifiée, sans installation de remplacement.

Le pilote vérifie les prérequis existants : modèle/SDK/utilisateur, état réveillé
et déverrouillé, absence des services de guidage/enregistrement de production,
batterie, APK, PID unique et Banc au premier plan. Il lit le boot Android,
inventorie les redirections de débogage, crée sa redirection vers le PID vérifié
et confirme qu'elle est neuve et lui appartient. La sélection exige une seule
page exacte `https://localhost/app.html?mode=test` et la correspondance entre
identifiant de cible et endpoint. Le reçu canonique du précontrôle est lié au
lecteur par SHA-256 ; une simple URL ou une déclaration de hash ne suffit pas.

Après l'ouverture du document et son sondage initial, il effectue **quatre lectures
d'horloge**. Il ne lance aucune fenêtre de dessins, aucun lecteur DEX, aucune
installation, navigation, recharge, remise à zéro, écriture de fichier téléphone
ou modification de réglage. Les autres applications SunTrail ne sont pas ciblées.
Le postcontrôle recoupe APK/PID/premier plan et boot. Une invalidation du contexte
bloque aussi la commande Android suivante, même pendant le postcontrôle.

## Budgets et nettoyage

Le budget global est de 60 secondes à partir du précontrôle, avec trois secondes
réservées au nettoyage. La connexion exige en plus une marge de six secondes
avant son ouverture, pour laisser aboutir annulation et fermeture. Les plafonds
propres au canal et au lecteur restent inchangés : ouverture socket 2 s, document
1 s, lectures 250 ms, fermeture socket 1 s. La marge de six secondes ne relève
aucun de ces plafonds.

L'arrêt intervient au premier refus, sans réessai ni lecture de postcontrôle pour
chercher un meilleur résultat. Seul le nettoyage possédé reste autorisé : fermeture
du socket, vérification que la redirection appartient encore au pilote, suppression
de cette seule redirection et contrôle de son absence. Les redirections préexistantes
sont conservées. Une création non confirmée ou une propriété devenue ambiguë
interdit la suppression et reste signalée comme telle. Un échec de nettoyage ou
un dépassement global empêche le succès ; aucune récupération automatique n'est
prévue. Les délais restent des gardes observées, pas une garantie temps réel contre
un blocage arbitraire du système hôte.

## Contrôles locaux

Les 15 tests couvrent le succès, les refus de précontrôle, les PID multiples,
le boot invalide ou changé, les cibles ambiguës, les redirections inconnues ou
préexistantes, l'arrêt pendant les lectures ou le postcontrôle, le budget de
connexion, la fermeture d'une session obtenue trop tard, les erreurs et changements
de propriété pendant le nettoyage, ainsi que l'autorisation exacte du lanceur.
Les opérations Android sont injectées dans le code de précontrôle réutilisé,
sans appeler ADB.

Les deux scénarios avec vrai Chromium font passer le pilote entier. Le scénario
simulant les indicateurs Android réussit quatre lectures et son postcontrôle ;
la page Web ordinaire est refusée avant toute lecture et sans postcontrôle.
Dans les deux cas, le socket ferme proprement, la redirection simulée du pilote
est retirée et la redirection étrangère simulée reste intacte. Le contenu des pages
ne change pas et aucune requête extérieure n'est effectuée. Le budget global de
ces scénarios utilise une vraie horloge hôte ; les tests de dépassement utilisent
aussi des horloges contrôlées.

Ces tests ne qualifient ni les commandes ADB réelles de ce nouvel assemblage, ni
la WebView Android, ni l'identité native actuelle. Les drapeaux de qualification
native, alignement physique, calibration et performance restent faux. Les quatre
lectures ne constituent pas un alignement JS/compositeur ni un benchmark FPS/PSS.

## Exécution future et conservation

Le lanceur refuse avant lecture du plan ou accès appareil s'il n'est pas appelé
avec son mode explicite. Ce mode exige ensuite un accord humain futur portant sur
le SHA-256 du plan scellé, son périmètre et un identifiant de tentative neuf.
Les sources sont revérifiées ; un dossier de tentative existant n'est jamais
réutilisé. Aucun fichier d'autorisation ni dossier d'exécution native n'a été créé.
L'accord de ce lot couvre la préparation locale ; les anciens pilotes natifs clos
ne sont pas rejoués.

Le plan prêt à examiner est archivé avec ses empreintes, sources et preuves.
Après autorisation, la prochaine étape est ce court pilote de lectures sur l'A53,
avant toute fenêtre Android de dessins. Les domaines physiques, précision/dérive,
calibration et comparaison A/B restent ensuite ouverts. Three.js est conservé.

Formatage, équivalence compilée et lint du lot vérifiés. Les sources produit sont
inchangées : les contrôles et 2 015 tests antérieurs sont réutilisés par identité ;
sept défauts historiques de formatage restent ouverts. Les cinq espaces Git et
travaux étrangers sont préservés. Commit local autorisé, sans push ; aucun APK ni
pack terrain copié.

Preuves compactes :
[manifest du lot](experiments/native-clock-pilot-prepared-local-2026-10-24/manifest.json).
