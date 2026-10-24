# Pilote de lecture Android assemblÃ© localement â€” 24 octobre 2026

Le pilote est dÃ©sormais assemblÃ© avec les contrÃ´les Android existants, le lecteur
et le canal Ã  Ã©vÃ©nements. **15 tests et deux scÃ©narios locaux de bout en bout
passent. Aucun ADB, tÃ©lÃ©phone, APK ou code produit utilisÃ©/modifiÃ© dans ce lot.**
Les commandes Android restent simulÃ©es ; le navigateur et les connexions HTTP/CDP/
WebSocket sont rÃ©els et locaux. Aucun gain de performance A53 n'est ajoutÃ©.

## Essai appareil prÃ©parÃ©

Un seul pilote sur l'A53 `R5CT309CGAV`, dans la rÃ©fÃ©rence dÃ©jÃ  installÃ©e de SunTrail
Banc (`com.suntrail.threejs.benchmark`), dÃ©jÃ  ouverte et au premier plan. L'APK doit
correspondre Ã  l'empreinte de rÃ©fÃ©rence
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde` ; sa prÃ©sence
actuelle n'est pas affirmÃ©e et sera vÃ©rifiÃ©e, sans installation de remplacement.

Le pilote vÃ©rifie les prÃ©requis existants : modÃ¨le/SDK/utilisateur, Ã©tat rÃ©veillÃ©
et dÃ©verrouillÃ©, absence des services de guidage/enregistrement de production,
batterie, APK, PID unique et Banc au premier plan. Il lit le boot Android,
inventorie les redirections de dÃ©bogage, crÃ©e sa redirection vers le PID vÃ©rifiÃ©
et confirme qu'elle est neuve et lui appartient. La sÃ©lection exige une seule
page exacte `https://localhost/app.html?mode=test` et la correspondance entre
identifiant de cible et endpoint. Le reÃ§u canonique du prÃ©contrÃ´le est liÃ© au
lecteur par SHA-256 ; une simple URL ou une dÃ©claration de hash ne suffit pas.

AprÃ¨s l'ouverture du document et son sondage initial, il effectue **quatre lectures
d'horloge**. Il ne lance aucune fenÃªtre de dessins, aucun lecteur DEX, aucune
installation, navigation, recharge, remise Ã  zÃ©ro, Ã©criture de fichier tÃ©lÃ©phone
ou modification de rÃ©glage. Les autres applications SunTrail ne sont pas ciblÃ©es.
Le postcontrÃ´le recoupe APK/PID/premier plan et boot. Une invalidation du contexte
bloque aussi la commande Android suivante, mÃªme pendant le postcontrÃ´le.

## Budgets et nettoyage

Le budget global est de 60 secondes Ã  partir du prÃ©contrÃ´le, avec trois secondes
rÃ©servÃ©es au nettoyage. La connexion exige en plus une marge de six secondes
avant son ouverture, pour laisser aboutir annulation et fermeture. Les plafonds
propres au canal et au lecteur restent inchangÃ©s : ouverture socket 2 s, document
1 s, lectures 250 ms, fermeture socket 1 s. La marge de six secondes ne relÃ¨ve
aucun de ces plafonds.

L'arrÃªt intervient au premier refus, sans rÃ©essai ni lecture de postcontrÃ´le pour
chercher un meilleur rÃ©sultat. Seul le nettoyage possÃ©dÃ© reste autorisÃ© : fermeture
du socket, vÃ©rification que la redirection appartient encore au pilote, suppression
de cette seule redirection et contrÃ´le de son absence. Les redirections prÃ©existantes
sont conservÃ©es. Une crÃ©ation non confirmÃ©e ou une propriÃ©tÃ© devenue ambiguÃ«
interdit la suppression et reste signalÃ©e comme telle. Un Ã©chec de nettoyage ou
un dÃ©passement global empÃªche le succÃ¨s ; aucune rÃ©cupÃ©ration automatique n'est
prÃ©vue. Les dÃ©lais restent des gardes observÃ©es, pas une garantie temps rÃ©el contre
un blocage arbitraire du systÃ¨me hÃ´te.

## ContrÃ´les locaux

Les 15 tests couvrent le succÃ¨s, les refus de prÃ©contrÃ´le, les PID multiples,
le boot invalide ou changÃ©, les cibles ambiguÃ«s, les redirections inconnues ou
prÃ©existantes, l'arrÃªt pendant les lectures ou le postcontrÃ´le, le budget de
connexion, la fermeture d'une session obtenue trop tard, les erreurs et changements
de propriÃ©tÃ© pendant le nettoyage, ainsi que l'autorisation exacte du lanceur.
Les opÃ©rations Android sont injectÃ©es dans le code de prÃ©contrÃ´le rÃ©utilisÃ©,
sans appeler ADB.

Les deux scÃ©narios avec vrai Chromium font passer le pilote entier. Le scÃ©nario
simulant les indicateurs Android rÃ©ussit quatre lectures et son postcontrÃ´le ;
la page Web ordinaire est refusÃ©e avant toute lecture et sans postcontrÃ´le.
Dans les deux cas, le socket ferme proprement, la redirection simulÃ©e du pilote
est retirÃ©e et la redirection Ã©trangÃ¨re simulÃ©e reste intacte. Le contenu des pages
ne change pas et aucune requÃªte extÃ©rieure n'est effectuÃ©e. Le budget global de
ces scÃ©narios utilise une vraie horloge hÃ´te ; les tests de dÃ©passement utilisent
aussi des horloges contrÃ´lÃ©es.

Ces tests ne qualifient ni les commandes ADB rÃ©elles de ce nouvel assemblage, ni
la WebView Android, ni l'identitÃ© native actuelle. Les drapeaux de qualification
native, alignement physique, calibration et performance restent faux. Les quatre
lectures ne constituent pas un alignement JS/compositeur ni un benchmark FPS/PSS.

## ExÃ©cution future et conservation

Le lanceur refuse avant lecture du plan ou accÃ¨s appareil s'il n'est pas appelÃ©
avec son mode explicite. Ce mode exige ensuite un accord humain futur portant sur
le SHA-256 du plan scellÃ©, son pÃ©rimÃ¨tre et un identifiant de tentative neuf.
Les sources sont revÃ©rifiÃ©es ; un dossier de tentative existant n'est jamais
rÃ©utilisÃ©. Aucun fichier d'autorisation ni dossier d'exÃ©cution native n'a Ã©tÃ© crÃ©Ã©.
L'accord de ce lot couvre la prÃ©paration locale ; les anciens pilotes natifs clos
ne sont pas rejouÃ©s.

Le plan prÃªt Ã  examiner est archivÃ© avec ses empreintes, sources et preuves.
AprÃ¨s autorisation, la prochaine Ã©tape est ce court pilote de lectures sur l'A53,
avant toute fenÃªtre Android de dessins. Les domaines physiques, prÃ©cision/dÃ©rive,
calibration et comparaison A/B restent ensuite ouverts. Three.js est conservÃ©.

Formatage, Ã©quivalence compilÃ©e et lint du lot vÃ©rifiÃ©s. Les sources produit sont
inchangÃ©es : les contrÃ´les et 2 015 tests antÃ©rieurs sont rÃ©utilisÃ©s par identitÃ© ;
sept dÃ©fauts historiques de formatage restent ouverts. Les cinq espaces Git et
travaux Ã©trangers sont prÃ©servÃ©s. Commit local autorisÃ©, sans push ; aucun APK ni
pack terrain copiÃ©.

Preuves compactes :
[manifest du lot](experiments/native-clock-pilot-prepared-local-2026-10-24/manifest.json).
