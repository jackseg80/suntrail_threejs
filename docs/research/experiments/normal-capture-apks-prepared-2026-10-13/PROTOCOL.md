# Pilote de capture brute et tri sur PC — préparation locale

1. Installation séparément autorisée pour ces APK précis. A53 reconnu/déverrouillé,
   thermique normal, aucun guidage/REC. Sauvegardes actuelles ; récupération de
   l'entrant seulement si SHA actuel exact. Aucun effacement de données.
2. Référence Diagnostic, production/Progressive conservés. Travaux privés calmes
   sur au moins une seconde, puis trois captures complètes stables sur au moins
   une seconde. Schéma brut 2 converti au schéma canonique 1 sur le PC. Même délai
   unique de 60 s incluant lecture distante, enregistrement et conversion.
3. Plafond 5 ms pour la capture synchrone brute du téléphone. Sept phases et
   erreur détaillée conservées. Chaque lecture conserve le brut, la durée aller-retour
   observée sur le PC, le coût de mesure de sa taille JSON sur le PC et le tri hôte.
   L'aller-retour ne mesure pas séparément la sérialisation native. Charge reçue
   limitée à 4 Mio ; arrêt à la première erreur de budget/schema/transport/cohérence.
4. Transition 3D, cadrage réellement soumis, même attente/capture, couverture
   au moins 95 %. Contrôle de couverture hors fenêtre au plus 1 500 ms. Empreinte
   des contenus résidents avec les contrôles de propriétaires/layout/octet/partage
   inchangés ; ses états bruts avant/après sont aussi convertis avant admission.
   Stabilité brute plus stricte sur les permutations ; aucun tri résident sur
   téléphone, tri des ressources nécessaire à l'empreinte de contenu conservé.
5. Trace fraîche de 70 s et fenêtre de 30 s par variante, sans RAF forcé.
   Ancres document/boot/hrtime, hypothèses 2 ms/100 ppm ; suspension/pertes vérifiées.
   Les callbacks Three.js ne comptent pas les présentations physiques Android.
6. Réadmettre cache/LRU/profil/contenu/couverture aux bornes. Baseline restaurée
   avant le candidat ; arrêter si les états de départ diffèrent. Aucune relance
   favorable, purge, GC forcé ou déplacement de seuil. Anciennes campagnes closes.
7. Finally indépendant : horloge, caméra, connexion, trace, puis entrant/fichiers
   sauvegardés restaurés. Trois APK/UID/versions, réglages/données sauvegardés,
   redirections et cinq espaces Git contrôlés ; Diagnostic arrêté. Aucune promesse
   sur cookies/caches hors sauvegarde.

Ce pilote qualifie une méthode. Il n'adopte pas RG/gardes, ne change pas le moteur
et ne conclut pas à une économie PSS/FPS ou d'autonomie globale.
