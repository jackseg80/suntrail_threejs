# Lecteur d'horloges A53 préparé sans reconstruire SunTrail

État local vérifié le 22 octobre 2026, base `d765c6d7`.

Un lecteur Android séparé de **4 772 octets** est compilé avec le SDK et le JDK
déjà présents. Il ne nécessite aucun nouvel APK. Huit cas JVM et sept tests de
décodage passent ; deux tests supplémentaires vérifient la garde d'autorisation.
**Aucun accès téléphone ni exécution Android dans ce lot.**

## Acquisition choisie

L'application Banc existante n'expose pas de lecture native des deux horloges.
Le SDK local ne contient pas de NDK. Un petit fichier DEX, destiné au processus
shell `app_process`, permet de préparer l'acquisition sans télécharger de chaîne
native ou reconstruire les applications.

Le lecteur Java demande exactement deux triplets :
`SystemClock.elapsedRealtimeNanos()`, `SystemClock.uptimeNanos()`, puis à nouveau
`SystemClock.elapsedRealtimeNanos()`. L'ordre est testé. Chaque triplet doit
rester sous 250 ms ; les valeurs positives ou nulles, l'ordre et la monotonie
sont contrôlés. Le nonce de 32 caractères, le boot, SDK 36 et UID shell 2000 sont
vérifiés. Le PID propre au lecteur est rapporté. L'identité de boot est lue avant
et après ; les timestamps sont sérialisés en chaînes entières exactes.

La classe SDK 36 locale expose bien les deux méthodes. Les sources AOSP
[SystemClock.cpp](https://android.googlesource.com/platform/system/core/+/refs/heads/main/libutils/SystemClock.cpp)
et [l'enregistrement JNI Android 16](https://android.googlesource.com/platform/frameworks/base/+/android16-qpr2-release/core/jni/android_os_SystemClock.cpp)
relient respectivement ces appels à BOOTTIME et MONOTONIC. Ces sources ont été
consultées le 22 octobre ; leur révision n'est pas une inspection du code Samsung
installé. Aucune précision physique, identité de namespace avec SurfaceFlinger
ou dérive maximale n'est acquise par cette compilation.

## Contrôles locaux

Compilation Java 17 et D8 hors ligne, API minimale 35 ; la future garde native
reste limitée au seul A53 SDK 36. DEX :
`ad18aebbc3adba3321cbef5e774cff38cacc0290a0df2fbb5c91cf8c6e123c91`.
Le dump vérifie les quatre classes attendues et les appels aux deux horloges ;
les classes de tests ne sont pas embarquées. Aucune bibliothèque téléchargée,
copie de pack, APK ou nouveau cache Gradle.

Les huit cas JVM vérifient le code commun d'acquisition : ordre BOOT/MONO/BOOT,
conservation des valeurs, négatifs, retours arrière, budget dépassé et précision
au-delà de l'entier exact JavaScript. Ils n'exécutent pas les méthodes Android.
Les sept tests du décodeur couvrent schéma/identité/API, doublons JSON, tailles,
entiers exacts, budgets, saut de décalage et conservation des entrées. Les deux
tests d'autorisation refusent une simple préparation, une réponse absente ou un
autre artefact/appareil. Les sources d'exécution et dépendances sont épinglées.

Le décodeur calcule seulement des intervalles bruts de différence entre lectures.
Il ne les promeut pas en bornes physiques : quantification, acquisition réelle et
relation au domaine du compositeur restent à qualifier. Il ne fournit donc pas
encore une entrée admise pour `domain_bridge.py`. Deux triplets isolés ne
remplacent pas les quatre à huit triplets encadrant une future fenêtre complète.

## Essai natif prêt, pas encore autorisé

Le conducteur proposé vérifie d'abord appareil/modèle/SDK/UID/boot. Il crée ensuite
un dossier unique sous `/data/local/tmp/suntrail-clock-<nonce>`, sans option de
réutilisation, y copie seulement le DEX puis le rend non modifiable. Les empreintes
sont comparées avant et après l'unique invocation. Les fichiers sont conservés.
Le runtime Android peut créer ses propres caches d'exécution ; aucune absence
totale d'écritures système n'est promise.

L'essai porte seulement sur disponibilité et coût d'appel, pas sur un rendu :
deux triplets, délai du lecteur supervisé côté appareil de 5 s, requête hôte de
10 s au maximum, budget partagé 60 s, arrêt au premier refus sans réessai. La
sortie du lecteur est refusée au-delà de 4 Kio après capture ; la limite n'est
pas une preuve de préemption de la mémoire du processus hôte. Le délai hôte seul
ne prouve pas l'arrêt d'un processus distant. Les commandes, reçus, sorties et
échecs seront conservés dans un dossier neuf ; pas de suppression automatique.

Aucune installation, commande de lancement/arrêt de SunTrail, dessin, réglage,
accès aux données applicatives ou nouvelle mesure candidat n'est prévu. Banc n'a
pas besoin d'être affiché. Un accord spécifique reste nécessaire pour cette
nouvelle copie de fichier sur l'A53 ; aucune autorisation native n'est enregistrée
par le plan préparé. Le futur accord devra être lié à cette empreinte et à ce
périmètre. Si le pilote passe, son coût et ses lectures permettront de préparer
l'acquisition encadrant une fenêtre ; ils ne qualifieront pas seuls la calibration.

Sources produit et dépendances inchangées, contrôles produit antérieurs réutilisés,
sept écarts de formatage historiques conservés. Cinq espaces vérifiés avant
commit local, aucun push. Le succès A53 précédent reste inchangé ; aucun gain
candidat ni FPS supplémentaire n'est déduit.

Preuves : `outputs/progressive-terrain/normal-native-clock-reader-local-2026-10-22/`.
Archive compacte : `experiments/native-clock-reader-local-2026-10-22/manifest.json`.
