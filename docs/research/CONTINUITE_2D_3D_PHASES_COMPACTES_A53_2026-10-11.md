# Phases compactes — essai A53 du 11 octobre 2026

**Décision : référence maintenue, comparaison interrompue, candidat non adopté.**
Le lecteur compact a permis un vrai passage précoce de la référence. Le candidat
s'est arrêté avant sa transition et avant toute lecture de l'API compacte :
la comparaison n'est pas qualifiée et aucun gain du candidat n'est établi.

## Exécution autorisée et bornée

Le propriétaire a explicitement autorisé l'installation et la comparaison de la
nouvelle paire, puis la restauration. Campagne unique `native-v1-phase-summary`,
source locale `85efa4cbe1c8e16673ee0c16c37f3c10dbd499a3`. APK appariés préparés dans
le rapport `CONTINUITE_2D_3D_PHASES_COMPACTES_APK_2026-10-11.md`.

L'A53 SM-A536B était accessible, déverrouillé, sans guidage/enregistrement actif,
sans session de traçage et avec état thermique 0. Les APK Diagnostic ont été
mis à jour sans effacement de données. Aucun autre APK n'a été installé.

| Résultat | Référence | Candidat |
| --- | ---: | ---: |
| Contrôles d'admission | 16 | 22 |
| Durée maximale d'un contrôle | 4,3 ms | 19,1 ms |
| Lectures de phases compactes | 2 | 0 |
| Contrôles de disposition du bouton | 1 | 0 |
| Passage précoce 2D→3D | Oui, 30 s observées | Non, arrêt avant commande |

Le budget est resté à 5 ms et l'attente à 20 s. Aucun nouvel essai, assouplissement,
purge, retard artificiel, préchauffage ou remplacement par une comparaison à chaud.
Les campagnes antérieures sont préservées et restent closes.

## Référence : passage réel, interprétation limitée

Au départ : 45 tuiles, dont 16 images 2D opaques, 6 préparations actives, 6 tuiles
en attente de construction et 17 en file. L'API compacte a été consultée deux fois ;
sa durée maximale mesurée dans ce passage est de 2,0 ms. Tous les contrôles de
transition, profil, historique, queue finale vide, nettoyage des observateurs et
vraies images finales 3D passent.

Par rapport à la commande : premier démarrage de chargement 3D à 6,063 s,
premier mesh à 7,220 s, première soumission de rendu CPU à 7,387 s. Le premier
échantillon avec toutes les images réelles opaques, queue vide et aucune image
retenue est à 14,385 s. Ces repères ne sont pas des dates de présentation à l'écran.

L'observation contient 111 échantillons après commande ; 23 n'ont aucune image
de tuile dans l'état de scène échantillonné, entre environ 0,999 et 7,171 s.
Ce comptage ne mesure pas la couverture physique de l'écran.

Les trois captures natives ont été inspectées : carte blanche et message
transitoire « Relief 3D indisponible (données absentes) » au début, large zone
blanche au-dessus d'une partie de carte visible dans la capture intermédiaire,
puis carte visible dans la capture finale. Le transfert d'une capture a une
durée ; les intervalles enregistrés sont 1,434–2,592 s pour « early » et
8,182–10,092 s pour « later ». Les noms de captures ne sont pas des instants exacts.

Les deux mesures PSS combinées application/rendu sont 523,8 MiB au début et
1 091,2 MiB à la fin. Elles ne sont ni un pic certifié ni un résultat comparatif.
L'état thermique reste 0 sur ces mesures. Coût maximal d'échantillonnage 1,6 ms,
callback 0,3 ms ; aucune déduction FPS, batterie ou énergie.

## Candidat : arrêt du contrôle préalable

Le maximum de 19,1 ms concerne le contrôle complet ; le stade `tile-prefilter`
atteint 19,0 ms. Il inclut lecture des champs des tuiles, tri des identifiants,
profil et pose, ainsi que les vérifications grossières contre le départ attendu.
Dix départs ont déjà été refusés par ces vérifications grossières. Le dossier
du candidat contient uniquement `gate.json` et `page-cleanup.json` : pas de
commande 3D, pas d'observation, capture ou mesure mémoire du candidat.

La lecture compacte ne peut donc pas être accusée de ce dépassement : elle
n'a pas été appelée. Le découpage enregistré ne distingue pas encore travail
CPU, coût d'accès ou retard/préemption du processus pendant ce stade. La cause
reste inconnue. La valeur 19,1 ms ne représente pas la vitesse de rendu du candidat.

## Restauration et préservation vérifiées

L'APK Diagnostic entrant a été restauré exactement :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Les réglages bruts ont été rétablis et leur persistance vérifiée sur deux
redémarrages. SHA, UID et première installation des trois applications
correspondent à l'état entrant ; redirections, mode de luminosité et cinq espaces
Git correspondent aussi. Diagnostic est arrêté, instrumentation retirée.

Le résultat technique de la campagne est `completed: false` uniquement à cause
de l'arrêt de comparaison. Tous les contrôles de restauration sont verts.
Le téléphone peut être débranché.

## Suite précise

La référence reste le choix retenu. L'essai ne justifie ni l'intégration du
prototype de continuité ni une affirmation d'accélération du moteur.

Avant une nouvelle campagne, examiner localement le contrôle préalable et
préparer une observation plus précise de son coût et des causes de rejet du
départ. Préserver l'appariement exact et les limites de 5 ms/20 s. Ne pas modifier
le lecteur compact ni la concurrence de chargement sur la base de ces seules
durées. Une nouvelle installation/comparaison requerra un lot concret vérifié
et une nouvelle autorisation ; aucune relance automatique de cette campagne.

Preuves locales : `outputs/progressive-terrain/loading-phase-summary-android-prepared-2026-10-11/native-v1-phase-summary/`.
Relecture hors ligne : `review.json`. Les réglages privés restent exclusivement
locaux. Rapport et preuves sélectionnées sont archivés sous
`docs/research/experiments/phase-summary-native-2026-10-11/`.
