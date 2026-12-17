# Pilote corrigé A53 : arrêt préalable sur la veille — 26 octobre 2026

L’unique nouvel essai autorisé s’arrête en **677 ms**, avant ouverture de Banc.
Le contrôle binaire d’alimentation indique un état non éveillé (`wakefulness: 3`),
sans transition en cours ; système prêt et démarrage terminé. La garde exigeant
un téléphone éveillé refuse donc l’essai. Le verrouillage et l’APK n’ont pas
encore été recontrôlés lors de cette tentative.

Cinq commandes natives sont sorties avec code zéro, tous leurs processus locaux
sont fermés et le journal est complet. Aucun lancement de Banc, connexion de
mesure, module temporaire, attente de terrain, rendu mesuré ou trace n’a démarré.
Aucun APK, fichier de capture ou réglage n’a été modifié par le conducteur.

Le plan corrigé et ses 66 tests locaux restent inchangés ; la nouvelle attente
de disponibilité n’a pas encore été exercée sur l’A53. Ce refus ne fournit aucun
résultat de performance. Il ne nécessite aucune correction de code.

Suite : réveiller et déverrouiller l’A53, puis confirmer un nouvel essai unique
du même plan scellé. L’accord précédent était limité à une tentative et prévoyait
explicitement l’absence de réessai automatique. Les reçus originaux restent privés
dans `outputs/` ; l’archive ne contient que l’audit et leurs empreintes.

[Manifeste d’audit](experiments/banc-readiness-pilot-a53-2026-10-26/manifest.json).
