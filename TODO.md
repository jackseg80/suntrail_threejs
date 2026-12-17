# SunTrail — TODO (ouvert)

> Statut : actif — Dernière revue : 2026-12-17. Source `5.92.2` / Android `920`.
> Ce fichier ne contient que le travail **ouvert**. L'historique complet (271 items clos, par
> [docs/archives/todo-history.md](docs/archives/todo-history.md) ; la chronologie des livraisons
> est dans [CHANGELOG.md](CHANGELOG.md).

## Distribution et données locales

- [ ] **Envoi Play 5.92.2 / code 920** : le propriétaire téléverse l'AAB signé dans Play Console
      (action manuelle, hors dépôt). Vérifier auparavant le maximum `versionCode` réellement
      consommé. Aucun upload n'est réalisé ici.
- [ ] **Mode hors ligne manuel non persistant** : corriger ou expliciter sa non-persistance après
      redémarrage. Décider séparément du sort des deux anciens temporaires OPFS `.crswap`
      (~282 Mo) conservés.
- [ ] **Audit réseau des dépendances** : actualiser l'audit (`npm audit --audit-level=high`) avant
      toute mise à jour ; le dernier instantané daté est dans
      [docs/reports/DEPENDENCY_AUDIT.md](docs/reports/DEPENDENCY_AUDIT.md) (2026-08-03).

## Terrain 3D (suites de 5.92.2)

- [ ] Raccords entre parents d'altitude distincts sans halo voisin (voir
      [le rapport terrain](docs/reports/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md)).
- [ ] Coût du rendu sur appareils modestes et éventuel décalage de bâtiments lors d'un changement
      de relief.
- Aucun nouveau build du pack Suisse n'est requis pour ces suivis.

## Fonctionnalités à trancher

- [ ] **Boussole 3D** : le canvas `#compass-canvas` a disparu lors de la refonte 5.90 et le
      sous-système `compass.ts` est inerte. Décider de restaurer l'élément ou de retirer
      proprement le sous-système. Le bouton « nord » de la carte reste fonctionnel et indépendant.
- [ ] **Pente du chemin en suivi** : séparer la pente locale du terrain au viseur et la pente
      longitudinale du parcours ; rattacher la position à la trace en Guidance, lisser sur une
      distance pertinente, tenir compte de la précision GPS et afficher un état incertain plutôt
      qu'une valeur extrême. Discussion fonctionnelle et cas terrain reproductibles à ouvrir
      séparément.
- [ ] **Sonde solaire M** (`VITE_SOLAR_TERRAIN_ENVELOPE=1`, opt-in de build) : l'intégration
      locale du 2026-10-30 passe les tests mais n'a reçu aucune qualification appareil ni
      activation générale. Décider de qualifier puis activer, ou d'abandonner.

## Suivis post-release

- [ ] **Qualification longue 30 minutes** en faible réseau : route + Guidance + REC en mouvement
      dans une zone téléchargée, comparaison T0/T15/T30 et autonomie. Suivi non bloquant, non
      inclus dans les validations de release.

## Horizons (sans engagement de version)

- Compte optionnel et synchronisation PC–Android : différés, dernier lot planifié.
- Lots experts et lumière (ex-v6.0/v6.1) : périmètres conservés dans
  [ROADMAP.md](ROADMAP.md), sans numéro engagé.
- Couverture Slovénie/Italie/UK et nouvelles sources officielles ; guidage vocal et Wear OS ;
  photo/astro avancé ; WebGPU uniquement sur preuve d'un saut d'expérience (aucun prototype actif).
