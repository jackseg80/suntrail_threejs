# Référence de capture et compteurs raccordés — 17 octobre 2026

**Le chemin de capture réellement compilé est identifié et les compteurs
d'échec sont raccordés aux deux assemblages Web du laboratoire. La lecture
par défaut n'est pas remplacée. Aucun gain de vitesse, APK ou accès A53.**

Base : `ab6033e29572faa68b860edbb4653c74ba82a5fe`. Three.js reste retenu, le
plafond de 5 ms est conservé et le pilote A53 refusé à 5,6 ms reste fermé.

## Point clarifié avant de poursuivre les optimisations

Le dernier banc de transport aplati comparait le prototype au lecteur optionnel
à recherche d'identifiant optimisée de `normal-cache-capture-local-2026-10-13/capture.mjs`.
Ce lecteur avait été testé, mais **n'avait pas été sélectionné pour le chemin
natif par défaut**. Le rapport du transport aplati identifiait ce témoin ; ses
chiffres ne doivent pas être présentés comme une comparaison au Diagnostic
effectivement assemblé. Le verdict reste limité à ce témoin, sans promotion
du prototype et sans nouvelle mesure destinée à trouver un résultat favorable.

La composition des plugins de diagnostic confirme que le lecteur réel reste
`normal-capture-local-2026-10-13/capture.mjs`, avec le manifeste brut schéma 2.
La même référence est identifiée dans les graphes de modules des deux builds
minifiés, vérifiés par SHA-256. Les pistes Map.get, visite spécialisée et
transport aplati ne sont pas ajoutées au chemin compilé.

## Changement local effectué

Le nouveau plugin final ne remplace qu'un import dans `terrain.ts` assemblé :
le snapshot d'origine devient celui de
`normal-cache-capture-local-2026-10-13/snapshot.mjs`, dont la seule différence
fonctionnelle est le détail d'un dépassement déjà détecté. Ce helper était
qualifié depuis le 13 octobre ; il est réutilisé sans modification.

Après dépassement, l'erreur ajoute `cacheEntryCount`, `activeCount`,
`fadingCount` et `completeSnapshotAdmitted:false` à partir des tableaux déjà
constitués. Aucun parcours ou appel d'horloge supplémentaire n'est ajouté au
chemin réussi. Les sept phases, huit lectures d'horloge, schémas, captures
complètes, seuil 5 ms et décodeurs restent conservés. Le raccordement concerne
la référence et le candidat expérimental avec la même transformation.

Les gardes caméra allégés, horloges, empreintes compactes, réglages, workers,
queues, pool et représentation des normales gardent leurs qualifications
antérieures. Aucun ancien lanceur natif n'est réactivé. Le conducteur local
de référence reste séparé de cette préparation Web.

## Vérifications

- Trois tests Node : remplacement unique de l'import, conservation exacte du
  module cache, refus de variante incorrecte et de source absente, dupliquée ou
  déjà remplacée. Une dérive d'assemblage échoue explicitement.
- Neuf tests des vrais modules passent par variante : message d'échec avec
  compteurs exacts sur un cache de trois entrées, LRU et pins conservés,
  snapshot complet, files privées et workers, interface absente hors test,
  garde caméra et horloge composés avec restauration.
- TypeScript complet : zéro diagnostic dans les deux assemblages ; quatre
  modules virtuels en référence et onze en candidat.
- Deux builds Web minifiés : 55 fichiers chacun, environ 2,30 Mo par version,
  sans recopie d'assets publics, de pack ou construction d'APK.
- Démarrage dans Chromium installé : interfaces absentes hors `mode=test`,
  erreur attendue dans les deux vrais Web compilés, huit lectures et sept
  phases, compteurs égaux aux collections observées et zéro erreur de page.
  L'horloge de ce contrôle est **simulée**, temporairement constante pour le
  succès puis incrémentée pour forcer 7 ms contre 5 ms ; elle est restaurée.

Le smoke minifié observe un cache vide dans son profil isolé : le compteur
d'échec vaut donc zéro. Le test des vrais modules avec trois entrées complète
ce contrôle. Aucun pack, couverture terrain, relief final, rendu 3D natif,
coût physique, présentation ou PSS n'est qualifié par ces essais. Les requêtes
externes et service workers sont bloqués dans le contexte du navigateur.

Le premier précontrôle de typage utilisait une ancienne empreinte du bilan
cumulatif, modifié depuis par des commits validés. Il s'est arrêté avant le
typage. La reprise utilise la revue actuelle ; l'arrêt initial reste conservé.
Le programme produit et les dépendances n'ont pas changé : les 2 015 tests,
TypeScript et preuve ESLint précédents restent réutilisés pour le produit,
avec les sept écarts de formatage historiques toujours ouverts. Le nouveau
typage ci-dessus concerne bien les deux assemblages modifiés du laboratoire.

## Décision et suite

Le raccordement est validé localement. Il améliore la preuve disponible en
cas d'échec, **pas le coût de capture**. Il ne justifie pas à lui seul de
reconstruire ou installer des APK pour rejouer un pilote fermé.

Toute prochaine étude de coût devra partir de ce lecteur réellement assemblé
et d'une hypothèse distincte. Le coût complet natif, les bornes physiques
d'horloge, l'instrumentation, l'attribution et la sauvegarde/restauration du
futur conducteur restent ouverts. Aucun gain mémoire/fluidité global ni
adoption RG/gardes n'est déduit de ce lot.

Sources et preuves dans [l'archive](experiments/normal-reference-capture-wiring-local-2026-10-17/manifest.json).
Les builds restent locaux, décrits par leurs manifestes et empreintes. Cinq
workspaces et travaux étrangers conservés ; aucun changement produit, push,
pack ou binaire natif supplémentaire.
