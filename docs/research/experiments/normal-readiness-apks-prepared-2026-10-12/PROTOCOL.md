# Pilote d'attente légère — préparé en local

1. Autorisation distincte. A53 exact/déverrouillé, thermique0, aucun guidage/REC.
   Backups actuels, récupération seulement si SHA exact. Aucun effacement.
2. Référence Diagnostic, production/Progressive conservés, réglages semés depuis
   sauvegarde, vérifier variant/ready. Compteurs privés calmes sur >=1s puis
   trois manifestes complets stables sur >=1s, délai total60s, helper5ms.
3. Transition3D et garde de cadrage réellement soumis, même attente et manifestes.
   Couverture>=95%, masque hors fenêtre<=1500ms ; contenu résident borné avant.
4. Trace fraîche70s, ancres document/boot/hrtime, fenêtre page30s sans RAF forcé.
   Hypothèses2ms/100ppm, incertitude<=100ms, BOOTTIME/suspension/pertes vérifiés.
   Les callbacks ne comptent pas les présentations Android.
5. Réadmettre cache/profil/contenu/couverture aux bornes. Après référence admise,
   restaurer baseline et installer candidat ; rejeter écart2D/3D avant sa fenêtre.
   Travail repris invalide samples sous le même délai. Budget dépassé arrête.
6. Finally indépendant : horloge, caméra, connexion, trace, entrant/fichiers
   restaurés, trois APK/UID/versions, redirections, Git et Diagnostic arrêté.

Aucune relance favorable, seuil changé, purge ou GC. But : admission de méthode
sous contrat, pas une comparaison PSS/FPS finale ou intégration des normales.
Anciennes campagnes closes préservées.
