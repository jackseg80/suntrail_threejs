# Référence 3D et empreinte compacte — préparation locale

1. Accord distinct pour ce parcours avec l'APK existant SHA
   76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e.
   Flag `--authorized-reference-3d-compact-content`, portée propre, sources/revue/
   snapshot/contenu/APK liés ; `pilot/run-1` doit être inexistant.
2. Vérifier A53 branché/déverrouillé, thermique 0, sans guidage/REC. Sauvegarder
   l'entrant et fichiers actuels avant installation. Production/Progressive préservés.
3. Référence seulement, baseline/ouverture conservées, résidence 2D complète puis
   3D/cadrage imposé et résidence complète. Trois derniers états stables sur une
   seconde ; 5 ms brut, 60 s partagés par collecte, transport 4 Mio, tri côté PC.
4. Résidence/coûts 3D enregistrés, couverture buffer réel ≥95 % en ≤1500 ms,
   couverture enregistrée avant empreinte. Toute écriture/garde échouée arrête.
5. Contenu compact complet : classes/pixels/hauteurs/layout/alias exacts, témoins
   SHA 32 octets, relecture synchrone, 160 entrées/4 Mio ressource/384 Mio cumulés/
   30 s/témoins 4 Mio. Normales exclues de l'empreinte, comme auparavant.
6. Trois états aux bornes identiques à la résidence préparée ; compteurs/durées
   de relecture cohérents, pose/format référence observés. Pas de candidat,
   trace/fenêtre ni qualification de performances ou mémoire par ce parcours.
7. Arrêt immédiat, aucun retry favorable ou contenu partiel. Nettoyages
   indépendants puis restauration exacte de l'entrant et fichiers sauvegardés,
   six vérifications. Cookies/caches hors sauvegarde non revendiqués.

Les délais portent sur chaque contrôle, pas sur l'installation/restauration.
Coût natif et empreinte complète A53 restent à qualifier ; pas de promesse de gain.
