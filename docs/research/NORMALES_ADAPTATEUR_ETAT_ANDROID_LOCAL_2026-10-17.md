# Adaptateur de données Android — qualification locale du 17 octobre 2026

Le catalogue de commandes et la réception des archives sont préparés et testés
avec de vrais sous-processus locaux. **Aucun exécuteur Android n'est activé** :
aucun téléphone, arrêt d'application, installation ou retour de données dans ce
lot. Ce travail prépare la protection des données avant une future mesure ; il
ne démontre aucun gain de mémoire ou de fluidité.

## Ce qui est vérifié

- Catalogue limité au Diagnostic, au numéro de série A53 et à l'UID attendus.
  Commandes à arguments fixes, sans script shell interpolé. Le plan expose les
  lectures, trois archives et un aperçu d'arrêt. Aucun installateur, extraction,
  suppression ou restauration. L'exécution de l'aperçu d'arrêt n'est pas autorisée
  par cette qualification locale.
- Trois racines complètes prévues : données privées protégées par déverrouillage
  (`ce`), données privées accessibles au démarrage (`de`) et répertoire externe du
  Diagnostic. Aucune liste fermée de sous-dossiers : les bases/WAL, les buckets
  WebView/OPFS, CacheStorage, caches et un dossier inconnu sont bien inclus dans
  la fixture. Une racine manquante provoque un refus, sans omission silencieuse.
- Réception en fichiers exclusifs, blocs de 64 Kio, jamais une archive complète
  en mémoire. Plafond cumulé de 2 Gio d'archives par session, 20 000 entrées et
  2 Gio de contenu par passage sur l'ensemble des racines. Deux passages complets
  doivent correspondre ; ils partagent le plafond cumulé de transfert.
  Métadonnées de commande : 2 Mio par réponse et 8 Mio cumulés ; stderr 8 Kio,
  40 commandes et 60 secondes au maximum, limites seulement abaissables.
- Place libre contrôlée avant la capture : plafond d'archives plus 256 Mio de
  réserve pour les manifestes et reçus. Six manifestes privés bornés à 32 Mio
  chacun. Les fichiers reçus et les reçus sont synchronisés avant admission.
- Lecteur USTAR strict sans extraction : vérification du checksum, des chemins,
  parents, terminaisons et remplissages. Liens physiques/symboliques, extensions
  PAX/GNU, fichiers spéciaux, doublons, collisions de casse, propriétaires privés
  différents de l'UID Diagnostic et chemins dangereux sont refusés. Les chemins,
  tailles, empreintes, UID/GID, modes et dates sont inventoriés en privé.
- Parseur d'arrêt conservateur, testé hors ligne : boot/UID exacts, inventaire
  numérique de processus et format « aucun service » reconnu. Un processus de
  l'UID, un nom Diagnostic ou **tout processus isolé Android**, même d'une autre
  application, bloque la capture. L'absence du PID principal ne suffit pas.
- Erreurs primaires, fermeture et persistance conservées ; une session échouée
  ne peut pas être relancée. Un délai hôte ne prouve jamais l'arrêt d'un processus
  distant. Les fichiers partiels sont conservés et aucun sceau n'est délivré.

## Validation et limites

**24 tests Python passent**, dont des transferts avec de vrais enfants Python
locaux à arguments de forme ADB. Les archives et identités sont entièrement
synthétiques : le résultat de paquet du simulateur n'est pas un vrai parseur de
`dumpsys package` ni une empreinte lue sur Android. Sont notamment exercés le
retour nominal des trois racines, changement de données/APK, écrivain isolé,
racine absente, archive tronquée, refus de type, dépassements de volume/stderr,
expiration, échec de démarrage et de persistance. Une jonction vers une autre
fixture est refusée avant écriture. Son premier essai échoue à créer la jonction
dans le bac à sable ; il passe avec l'accès fichier autorisé, sans suppression
ou assouplissement du test. Sources et journaux intermédiaires conservés.

La syntaxe des quatre sources Python est vérifiée en mémoire. Aucun formateur ou
linter Python tiers n'est disponible ; aucun contrôle de style tiers n'est donc
revendiqué. Le produit et ses dépendances restent inchangés ; les suites produit
antérieures sont réutilisées sans nouveau contrôle global annoncé.

**Ce n'est pas encore une sauvegarde/restauration Android qualifiée.** Le format
réel du tar A53, l'accès à chacune des trois racines, les UID et permissions
réels, les attributs SELinux, les auteurs WebView et la cohérence entre racines
ne sont pas vérifiés. USTAR ne capture pas ici les attributs SELinux. Les ACL de
confidentialité des fichiers Windows ne sont pas qualifiées ; seules des données
synthétiques sont enregistrées. Aucun contenu privé réel ne doit entrer dans ce
stockage avant qualification. Aucun mécanisme de restauration Android n'est
exposé. Le `LocalVault` Windows du lot précédent n'est pas substitué à un retour
Android : modes, propriétaires et contextes Android exigent leur propre contrôle.

Les modules et tests locaux peuvent être réutilisés. Aucun ancien pilote A53,
fixture consommée ou CLI de capture historique n'est relancé. Pas de nouvel APK,
pack ou copie de dépôt ; les deux APK déjà vérifiés sont seulement relus pour
leurs empreintes. Le refus historique de capture à **5,6 ms pour une limite de
5 ms** reste valable. Aucun nouveau moteur ni décision de performance dans ce lot.

## Suite concrète

Vérifier en lecture seule la compatibilité réelle des racines, du format
d'archive et des métadonnées sur l'A53 ; définir ensuite le retour Android et son
contrôle d'auteurs. Une installation ne sera proposée qu'avec un retour vérifié.
Le raccordement final au lecteur par objet, au profil et au cycle de trace
précède la mesure de référence ; la comparaison de performance vient après.

Sources, journaux, plan et revue :
`outputs/progressive-terrain/normal-android-state-adapter-local-2026-10-17/`.
Archive Git légère :
`docs/research/experiments/android-state-adapter-local-2026-10-17/`.
Les arbres privés, manifestes nominatifs et archives de données en sont exclus.
Les cinq espaces Git et les travaux étrangers sont contrôlés avant/après le
commit local autorisé. Aucun push ou publication.
