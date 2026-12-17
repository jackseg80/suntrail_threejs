# Pilote Android création/extraction par transport binaire préparé — 18 octobre 2026

Le pilote distinct est préparé et vérifié **en local seulement** : 146 tests
passent, dont 24 nouveaux. Aucun accès au téléphone, installation, suppression,
arrêt d’application, changement produit ou nouvelle mesure de performance.

## Question et portée

Le précédent aller-retour A53 a montré que les octets connus traversent le
transport direct sans altération. Le nouveau pilote doit ensuite vérifier si
ce transport permet la création, l’archivage et l’extraction du **seul profil
synthétique externe observé**, puis son retour exact dans un dossier neuf.
Ce n’est pas une reprise de l’ancien essai externe consommé : nouveau protocole
direct, contrat prospectif, jeton et nonces neufs, réservation distincte.

Les seize sources précédentes et trois dépendances restent identiques.
`native_adapter.py` est une contrepartie distincte du contrôleur simulé, dont
la restriction de chemin et le périmètre ne sont pas affaiblis. `native_pilot.py`
apporte le lanceur dormant, les contrôles et le raccordement au serveur ADB local.
Le lancement par défaut refuse tout accès. Le plan épingle dix-huit sources,
trois dépendances, A53 `R5CT309CGAV`, modèle `SM-A536B`, Diagnostic et UID 10469.
Le SDK reste épinglé à son empreinte déjà vérifiée.

## Séquence prévue, encore non exécutée

1. Réserver exclusivement les preuves PC `native-read/` et `fixture-run/`.
   Un des dossiers déjà présent interdit la reprise, même après un échec.
2. Contrôler modèle, déverrouillage, température, absence de REC/guidage des
   trois applications, identité de démarrage, shell-v2, UID et processus.
   Un transfert aller-retour connu, sans fichier distant, vérifie aussi le canal.
3. Exécuter les seize opérations du catalogue fixe : créer le petit profil A,
   archiver, préparer B, basculer dans des quarantaines conservées, extraire
   **l’archive A capturée**, vérifier puis remettre ce profil synthétique.
4. Enregistrer cinq archives brutes sur PC **avant** leur analyse ; refuser
   toute différence de contenu, modes, propriétaires, labels ou dates attendus.
   L’admission et le reçu durable précèdent l’opération suivante.
5. Conserver le reçu de retour puis refaire les contrôles complets et l’écho
   connu. Identité de démarrage et groupes de processus doivent correspondre.

Plafonds : session 120 s, IO 3 s, opération avec reçus 5 s, journal 1 s,
24 lectures de métadonnées, 16 opérations et deux échos. Le lecteur conserve
aussi son échéance propre de 70 s ; son plafond de 24 lectures est inchangé.
Les journaux fixes du lanceur sont bornés à 16 fichiers/256 Kio, ceux du
contrôleur à 64 fichiers/4 Mio, avec 256 Kio maximum par archive et 64 Kio
maximum par entrée. Les lectures de métadonnées gardent leurs limites de
sortie antérieures. Le serveur ADB doit être local ; la partie socket ne
lance aucun serveur, tandis que les lectures CLI conservent le comportement
habituel du SDK, qui peut démarrer son serveur.

Le seul chemin d’écriture Android prévu est un enfant neuf
`.suntrail-restore-probe-<jeton>` dans l’espace externe de Diagnostic, avec
`live`, `next`, `stage` et deux quarantaines fixes. Aucune suppression, aucun
APK, aucune donnée utilisateur, arrêt d’application ou modification de réglage.
Premier échec : arrêt sans réessai, repli de protocole ni rollback automatique
après résultat incertain. Des petits dossiers synthétiques peuvent donc rester
sur le téléphone. Les archives capturées restent sur le PC.

## Vérification locale et limites

Le banc interdit ADB, les connexions réelles et l’extraction par le système.
Seuls cinq scripts Bash fixes déjà qualifiés sont exécutés. Les nouveaux essais
utilisent des métadonnées virtuelles et des pairs binaires simulés, y compris
le lanceur complet : 24 lectures, 18 connexions simulées, 16 opérations et cinq
captures. Dix-neuf scénarios de pilote sont enregistrés ; huit sont figés avec
391 fichiers de preuve. Une simulation portant le nom d’un adaptateur natif
**ne constitue pas** une exécution Android.

Les tests couvrent les refus par défaut, sources/dépendances/cible modifiées,
préconditions, anciens dossiers consommés, ordre et unicité, SDK différent,
archive corrompue, erreur distante, baseline capturée de 19 968 octets,
changement de démarrage, variation des isolés et garde finale refusée.
Une lecture suspendue empêche toute mutation suivante et reste signalée en
attente. Une erreur de journal terminal conserve l’erreur distante initiale.
Le raccordement garde aussi la cause de l’échange quand son signal d’arrêt
précède l’observation de l’exception par le thread appelant.

Le premier passage local (142 tests) a révélé une référence de type incorrecte
dans le raccordement d’écho : six échecs et deux erreurs. Sources et preuve
initiales sont conservées. Après correction, 142 tests puis 146 tests passent ;
aucun de ces passages n’a accédé au téléphone.

Le PID historique 15443/UID 10469 `[tar]` reste refusé, sans interprétation de
son état ni exemption. Des isolés stables ne prouvent ni leurs propriétaires,
ni leurs identités de démarrage, ni l’exclusion globale des écrivains.
Même un retour synthétique exact ne suffit pas si une garde finale échoue.
La création/extraction Android, la restauration utilisateur, l’annulation
distante et les gains de mémoire/fluidité restent non qualifiés.

## Reprise

Racine locale :
`outputs/progressive-terrain/normal-android-wire-fixture-prepared-2026-10-18/`.
Lire `HANDOFF.md`, `native-plan.json`, `quality.json`, `review.json`,
`tests-final.log` et `local-process-proof-final.json`.
Le plan est préparé ; aucun des deux dossiers de réservation natifs n’existe.
Les preuves légères sont archivées, sans duplication d’APK ni de pack.

Le premier assemblage d’archive a refusé un index de revue de 1 221 389 octets,
avant tout commit. Cet index et le refus sont conservés. La revue finale vérifie
toutes les empreintes antérieures et référence leur index existant, sans les
dupliquer dans chaque génération ; le plafond d’archivage de 1 Mio par fichier
reste inchangé. Aucun test Android ou applicatif n’est concerné par cette réparation.

La prochaine action demande un accord distinct pour **ce nouvel essai
synthétique d’écriture**, sur A53 branché et déverrouillé. L’accord actuel
couvre la préparation locale. Ne pas lancer d’ancien essai consommé, installer
d’APK ou étendre le test aux données réelles. Le moteur retenu reste Three.js ;
le seuil de 5 ms et les limites du bilan global restent inchangés.
