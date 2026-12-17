# Gestion d'une capture tracée — qualification locale du 17 octobre 2026

Le conducteur de session conserve un appel unique, borne la collecte et distingue un
démarrage confirmé d'un démarrage refusé ou dont l'accusé est perdu. La qualification
locale passe dans Chromium 151. Elle ne constitue pas encore un conducteur Android prêt
à exécuter ni une mesure du CPU du snapshot SunTrail.

## Contrat du conducteur

Le module accepte uniquement les modes simulation et navigateur de test possédé. Aucun
mode natif, accès ADB ou appel aux routes HTTP de découverte. Les paramètres de trace sont
fixes : backend Chrome, flux JSON sans compression, buffer 4 Mio, pas de screenshots,
d'échantillonnage ou de trace système. La session hôte est bornée à 10 secondes, chaque
commande à 1 seconde, l'attente de fin à 5 secondes, le flux à 4 Mio, 80 lectures de 64 Kio.
Les plafonds peuvent être réduits pour tester les refus, jamais augmentés.

Un accusé de démarrage valide est requis avant d'appeler le snapshot original encadré par
ses deux marques. Un refus ou un accusé perdu n'autorise aucun ordre d'arrêt : seul le
client appartenant au contrôle est détaché. Après démarrage confirmé, un appel en échec
déclenche au plus un arrêt de sa trace ; l'arrivée asynchrone de la fin est attendue dans
le budget de nettoyage, puis son flux est fermé. Erreurs principales et de nettoyage
sont conservées ensemble. Le timeout hôte ne prouve pas l'interruption d'un JavaScript distant.

Le résultat reste inconnu si le statut de perte manque, si le format diffère, si une fin
est dupliquée ou si les limites de temps/octets/lectures sont dépassées. Les données
partielles bornées sont conservées. Un timestamp absent ou un temps affiché à zéro ne
prouve pas un coût CPU nul. Le refus du snapshot à 5,6 ms demeure un refus, sans répétition.

## Vérification sur navigateur réel

Un navigateur neuf possède trois pages `about:blank`, sans réseau externe ni service worker.
Leur bridge est une fixture synthétique avec compteur, **pas le snapshot du terrain SunTrail**.
Le wrapper des deux marques déjà vérifié est réutilisé sans modifier sa logique ou son horloge.
L'adaptateur lie l'évaluation au contexte unique du frame principal et refuse un changement
de contexte ou de document. Son interface est limitée aux commandes nécessaires à cette fixture.

Trois cas distincts sont enregistrés, dans une exécution unique du banc :

1. Un seul appel synthétique, deux marques sur le même PID/TID et flux fermé : 182 266 octets,
   quatre lectures. Le temps interne rapporté est zéro à la résolution de cette fixture,
   sans interprétation comme un coût CPU nul.
2. Un autre client possède déjà une trace. Le démarrage est refusé ; le conducteur n'appelle
   ni snapshot ni arrêt. La trace du premier client contient une marque ajoutée après le
   refus, ce qui vérifie sa conservation. Son flux mesure 146 326 octets.
3. Le démarrage réel est confirmé côté adaptateur, mais son accusé est volontairement masqué
   à la frontière hôte. Le conducteur expire sans appeler le snapshot ni envoyer d'arrêt,
   puis détache son seul client. Un nouveau client démarre ensuite une fois avec succès,
   puis ferme sa propre trace : 115 727 octets. Ce n'est pas une panne TCP réellement injectée.

Le banc produit quatre sessions de trace réussies et un démarrage refusé, avec **un seul
appel de snapshot synthétique** au total. Il ferme son navigateur et son contexte. Ces essais
ne relancent ni la campagne A53 close ni l'ancien banc SunTrail déjà consommé.

Le [code officiel du gestionnaire de trace Chromium](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/content/browser/devtools/protocol/tracing_handler.cc#598)
relie la désactivation du client à sa session et refuse un démarrage quand une trace est
déjà active. Cela motive le contrat ; la vérification directe vaut pour le Chromium 151
du banc, pas automatiquement pour la WebView 155 de l'A53.

## Tests, sources et limites

Quinze tests du conducteur couvrent succès, refus à 5,6 ms, accusé absent ou malformé,
timeout de capture/arrêt, erreur d'observation, arrivée tardive de la fin, perte, formats,
flux/budgets, horloge hôte incohérente et erreurs multiples. Une garde de consommation
et les cinq tests du wrapper réutilisé portent le total à **21 tests réussis**.

Après le passage réel, les sources exécutées sont conservées avant durcissement et
formatage. Les contrôles d'accusé vide, d'horloge incohérente et de marque défaillante sont
ensuite ajoutés et testés en simulation ; le navigateur réel n'est pas relancé. Le banc
est désormais fermé explicitement, même si son fichier de réservation était supprimé.

L'adaptateur est limité à des pages de test possédées ; son initialisation n'est pas le
conducteur WebView borné complet. Liaison au package/PID Android, identité exacte de la
référence installée, profil, sauvegarde/restauration et quiescence distante restent à
raccorder avant le passage natif. Les plafonds de collecte ne sont pas une borne sur
toutes les allocations mémoire ou sur l'interruption du moteur distant.

La suite est l'assemblage de ce raccordement avec l'inspection minimale validée, sans
`/json/protocol`. Un éventuel changement d'APK devra être préparé et vérifié avant
installation autorisée, sans nouvelle accumulation de copies du pack. Aucune nouvelle
trace, installation, écriture de réglage ou mesure A53 dans ce lot.

Sources produit et dépendances inchangées ; contrôles produit antérieurs réutilisés.
Aucun gain mémoire, CPU, fluidité ou batterie n'est revendiqué.

[Archive compressée et empreintes](experiments/trace-session-local-2026-10-17/manifest.json).
