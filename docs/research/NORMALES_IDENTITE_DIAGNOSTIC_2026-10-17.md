# Identité du document Diagnostic — 17 octobre 2026

Le raccordement en lecture seule est validé localement. Sur l'A53, son unique
essai s'arrête à la garde de 64 messages, avant le premier appel JavaScript.
Le processus Diagnostic est toujours actif et la connexion temporaire est retirée.
Ce résultat ne qualifie ni la référence installée ni une mesure de performance.

## Périmètre et méthode

HEAD entrant : `9986fe0e8c219d21d52c4edc2b2f8874d0bbf3ec`. Aucun changement
dans `src/`, Android ou les dépendances. Les seuls GET WebView admis sont
`/json/version` et `/json/list` ; `/json/protocol` demeure exclu après l'incident
natif documenté dans le rapport de compatibilité.

Le bail lie le package exact `com.suntrail.threejs.diagnostic`, UID, PID,
instant de création du processus et socket, puis la cible, le document principal,
son chargeur et son contexte JavaScript par identifiant unique. La page doit être
`https://localhost/app.html`. Les préconditions appareil sont vérifiées avant et,
en cas de lecture réussie, après les deux lectures. Une navigation ou un contexte
détruit invalide le bail ; aucune reconnexion automatique n'est admise.

La liste fixe des commandes autorise seulement `Page.getFrameTree`,
`Runtime.enable` et une expression `Runtime.evaluate` immuable. Cette expression
lit la présence et la source de la fonction `snapshot`, sa révision et la valeur
brute de `suntrail_settings`. Elle n'appelle jamais cette fonction. Les sources
et réglages ne sont pas écrits dans les preuves : SHA-256 des unités UTF-16LE,
présence et version bornée seulement. Deux chaînes contenant des substituts UTF-16
isolés distincts gardent des empreintes distinctes.

Les deux lectures doivent conserver exactement les mêmes empreintes et identités.
Un changement utilisateur est refusé, sans tentative d'écrasement. Aucun réglage
n'étant écrit, aucune restauration de réglages n'est nécessaire. Cette comparaison
ne prouve pas l'absence d'un changement temporaire entre les deux instants.

Le canal possède une seule connexion et au plus huit commandes, des délais par
requête, des messages de 128 Kio au maximum, 64 messages au total et 512 Kio de
flux accepté au maximum. Les délais côté hôte ne prouvent pas l'interruption d'un
JavaScript distant. Réponses malformées, binaires, non sollicitées, ambiguïtés et
dépassements ferment uniquement ce canal. Le bail retire uniquement le port qu'il
a alloué, compare la table des connexions avant/après et conserve toutes les
erreurs, y compris celles du nettoyage.

## Preuves locales

Un passage sur Chromium `151.0.7922.34`, page synthétique locale possédée, vérifie :

- deux lectures stables du document et des empreintes ;
- détection d'un changement de réglages, conservé sans écrasement ;
- invalidation après rechargement ;
- aucune commande de trace et aucun appel au snapshot dans le lecteur fixe ;
- fermeture du contexte, du navigateur et du serveur possédés.

Le bridge synthétique ne constitue pas une référence SunTrail. Son compteur est
contrôlé à zéro sur la page finale ; la fonction du lecteur est aussi testée avec
un snapshot qui échoue s'il est appelé. Les sources exactes du passage sont
conservées avant formatage et avant durcissement de l'observabilité.

Dix-sept tests Node finaux passent : lecteur et protocole borné, identités,
changements de réglages, échecs cumulés de nettoyage, démarrage d'un suivi pendant
la lecture, UTF-16, et fermeture permanente des entrées réelles consommées.
Deux échecs d'assertions de tests sont conservés : le premier attendait trois
erreurs alors que le contrôle de la table des connexions en ajoutait une quatrième ;
le second cherchait le premier `flag:` dans une définition de fonction au lieu du
point d'exécution de la réservation. Les protections n'ont pas été assouplies.

## Unique essai A53 et arrêt

Le 17 octobre à 19:14 UTC environ, l'A53 `SM-A536B` est reconnu, déverrouillé,
sans guidage/enregistrement actif et avec statut thermique zéro. Le package et
sa page sont identifiés avant ouverture du canal.

Seulement deux commandes sont envoyées : `Page.getFrameTree` puis `Runtime.enable`.
Le lecteur accepte 64 messages, soit 24 751 octets, puis refuse le suivant avec
`Readonly wire budget exceeded`. **Aucun `Runtime.evaluate` n'est envoyé** : ni
réglages, ni bridge, ni source du snapshot ne sont lus. Aucune trace, marque,
installation, navigation ou modification de réglages n'a lieu.

La preuve initiale conserve taille et empreinte des messages, sans leur contenu.
Elle ne conserve pas leurs noms d'événements : attribuer ce flux précisément à
l'historique console serait une hypothèse. Après l'arrêt, le code ajoute en local
les seuls noms d'événements et les compteurs de refus, toujours sans paramètres
privés et sans relever les limites. Cette observation additionnelle est testée
en simulation ; elle n'a pas été rejouée sur l'A53 ou le navigateur réel.

Le port alloué `tcp:2085` est supprimé et la table des connexions retrouve son
empreinte initiale. À `2026-10-17T19:15:36.053Z`, un contrôle distinct, sans
nouvelle connexion WebView, confirme PID `19691`, UID `10469`, startTicks
`69994783`, aucun port restant et les préconditions appareil toujours satisfaites.
Le même PID est observé ; l'essai interrompu n'a pas archivé sa valeur initiale
de startTicks dans un résultat sémantique. Aucun redémarrage n'est demandé.

Les trois entrées réelles (banc local, essai A53, contrôle de nettoyage) sont
fermées par une garde explicite avant toute réservation. Ne pas retirer les
verrous, relancer ces entrées, augmenter les plafonds pour faire passer cet essai
ou effacer l'historique de l'application.

## Décision et suite

Le refus natif est conservé. `referenceIdentityQualified`, `nativeCaptureReady`
et `performanceQualified` restent faux. Le refus historique de 5,6 ms face au
plafond strict de 5 ms reste inchangé. Aucune décision de moteur ou promotion
produit ne découle de ce lot.

Prochaine question : concevoir localement un raccordement qui gère explicitement
les notifications de connexion, avec limites, identité et arrêt vérifiables,
avant une nouvelle collecte distincte. Ensuite seulement vérifier l'identité de
la vraie référence installée, assembler les contrôles de profil/restauration et
qualifier une capture native unique. L'horloge CPU WebView et le coût du snapshot
restent inconnus. Aucun nouveau test de performance ne doit partir de ces CLI.

Les cinq espaces Git et les sources qualifiées antérieures sont contrôlés par
la revue. Les suites produit inchangées sont réutilisées, sans nouvelle
déclaration de validation globale ; les sept défauts de format historiques restent
hors de ce lot. Pas de push ni de nouvelle copie d'APK ou pack.

Preuves : [revue et sources archivées](experiments/diagnostic-binding-local-2026-10-17/manifest.json).
Sorties de travail : `outputs/progressive-terrain/normal-diagnostic-binding-local-2026-10-17/`.
