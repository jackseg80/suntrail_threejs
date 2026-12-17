# Capture de référence A53 refusée avant le rendu — 26 octobre 2026

L’unique essai autorisé s’est arrêté en **7,28 secondes**, pendant la préparation
du contrôle d’image initial. Le bon APK de Banc et son propriétaire Android sont
confirmés, mais `benchLab.snapshot()` a refusé l’opération en phase `admission`.
**Aucune minute de rendu mesurée, ancre d’horloge ou trace système n’a démarré.**
Ce résultat n’évalue ni le candidat, ni les FPS, ni un gain ou une régression du moteur.

## Ce qui est observé

Le téléphone est reconnu comme A53/SDK 36, déverrouillé et éveillé ; batterie à
70 %, température 20,6 °C et gardes de guidage/enregistrement satisfaites.
L’empreinte de l’APK référence correspond exactement à celle du plan préparé.
Le lanceur a ouvert lui-même Banc, identifié son processus, démarrage, UID,
fenêtre et couche buffer, puis établi sa redirection et lié la page attendue.

Le module temporaire s’est installé. Au contrôle d’image suivant, l’exception
native est `Operation refused in phase admission`, issue de `requirePhase`,
appelé par `snapshot` dans `app-lGK5_5Tf.js`, ligne 52107. La fonction de contrôle
échoue donc avant son empreinte d’image. Les deux copies de l’exception dans les
journaux de transport et de rendu sont concordantes.

Les octets du programme embarqué expliquent cette précondition : `snapshot`
exige la phase `ready`, `released` ou `disposed`. La création initiale du terrain
reste en `admission` jusqu’à la fin de `createCycle()` ; ensuite seulement
`benchBoot.phase` devient `rendered` et l’écran indique « Terrain de test prêt ».
Le conducteur ouvre Banc mais ne possède pas encore d’attente explicite de cet
état avant le premier contrôle. L’état ultérieur de Banc n’a pas été relu après
le refus : sa préparation achevée n’est pas une observation de cet essai.

## Arrêt et conservation vérifiés

Les 28 commandes de contrôle sont sorties avec code zéro et fermeture de leurs
processus locaux confirmée. Le contrôle a correctement refusé l’état applicatif
non recevable. Le module temporaire est retiré, la session et le socket fermés,
puis le port créé retiré après nouvelle preuve de propriété. La liste finale de
redirections est vide comme à l’entrée. Aucun réessai ni commande supplémentaire
sur le téléphone après les fermetures prévues.

Le journal complet contient 77 enregistrements et 1 262 227 octets ; ses six
fichiers sont vérifiés par taille et SHA-256. Aucune commande Perfetto n’a été
émise, aucun dossier de capture créé, aucun APK installé, aucune modification
de réglage demandée. Le lancement normal de Banc n’est pas assimilé à une preuve
d’absence de toute écriture interne de ses caches.

Le résultat natif refusé et tous ses journaux restent privés dans `outputs/`.
L’archive Git contient uniquement l’audit, ses scripts, le relais et les
empreintes des fichiers privés, sans leurs contenus. Le plan et les 167 sources
ainsi que les quatre outils scellés restent inchangés. L’accord du pilote unique
est consommé ; il n’autorise pas une relance automatique.

## Suite locale

Ajouter au conducteur une attente bornée et en lecture seule de
`benchBoot.phase === "rendered"`, dans le contexte document lié, avant le
contrôle initial. Prévoir refus explicite si Banc annonce `refused`, si son
document change ou si le délai expire. Ne pas appeler `snapshot` pendant
`admission`, ne pas modifier cette garde et ne pas substituer un délai fixe à
l’observation d’état. Conserver les budgets de la mesure et du nettoyage.

Ce raccordement doit être testé et scellé avant un nouvel accord d’essai ; il
n’est pas déjà implémenté par le présent audit. L’A53 n’est pas nécessaire à cette
correction locale. Les 25 tests du conducteur précédent restent une preuve
locale ; ils ne couvraient pas cette transition réelle du démarrage de Banc.

Produit et cinq espaces de travail préservés, commit local sans push. Aucun gain
du candidat ni changement de choix de moteur. Preuves :
[manifeste d’audit](experiments/reference-capture-pilot-a53-2026-10-26/manifest.json).
