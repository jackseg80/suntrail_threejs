# Prochain pilote des contrôles — préparé, non exécuté

But : admettre les contrôles d'entrée/fenêtre des deux nouveaux APK Diagnostic.
Deux passages prévus de 30 s (référence puis candidat), à même cadrage.
Il ne s'agit pas d'une comparaison définitive de PSS/FPS ou d'une promotion.
L'automate de cette nouvelle phase et ses tests de restauration doivent être
finalisés avant lancement ; ce document seul n'autorise aucune installation.

1. Consentement distinct pour ces deux APK. A53 branché/déverrouillé, modèle et
   serial exacts, aucun guidage ni REC, état thermique normal. Fresh preflight,
   sauvegarde actuelle des réglages/données et de l'APK entrant. Réutilisation
   d'un APK de récupération seulement après égalité SHA avec l'entrant actuel.
2. Installer uniquement Diagnostic, sans effacement. Production/Progressive
   préservés. Vérifier SHA, version/certificat et bridges minifiés/nonce.
3. Partir de données/réglages sauvegardés identiques, puis admettre la résidence
   et la quiescence en 2D avant de passer en 3D. Rejeter les callbacks/compteurs
   manquants, opérations en cours ou coût de snapshot >5 ms.
4. Pinner le cadrage réellement soumis avec le garde déjà validé. Vérifier le
   masque de couverture du viewport hors fenêtre (plafond1500ms).
5. Fingerprinter les rasters/hauteurs résidents hors fenêtre (160entrées,
   4Mio/ressource,384Mio cumulés,30s). Conserver profil/ordre/partages et fichiers
   d'entrée. Stabiliser la mémoire et la résidence avant mesure ; ne pas vider
   le cache ni forcer le GC pour obtenir un résultat admissible.
6. Acquérir les ancres navigateur/BOOTTIME avant et après avec un seul HRTime
   hôte, conserver les délais et les identifiants de document/démarrage Android.
   Vérifier domaines/snapshots/suspension/pertes dans la trace fraîche.
   Hypothèses précision/dérive non mesurées restent étiquetées comme telles.
7. Marquer 30s dans la page, observer les callbacks réels sans RAF forcé ; ne
   compter les soumissions comme des présentations Android. Refuser tout défaut
   d'identité, changement de hook, absence de rendu ou incertitude >100ms.
8. Réadmettre la résidence, la couverture et le contenu aux bornes. Arrêt en cas
   d'écart, sans modifier les seuils ni fabriquer une seconde paire favorable.
9. En finally : retirer les hooks de contrôle dans l'ordre, arrêter Diagnostic,
   restaurer l'APK entrant et les données/réglages sauvegardés, puis vérifier
   SHA par fichier, UID/versions, production/Progressive, redirections et Git.

Gates d'adoption toujours fermées : PSS/pics, horloges natives/costs, présentations
répétées, identité de la population complète en conditions réelles et rétention.
Les anciennes campagnes closes ne sont pas relancées par ce pilote.
