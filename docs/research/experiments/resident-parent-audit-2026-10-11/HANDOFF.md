# Reprise — audit DEM parent résident, 2026-10-11

Objectif : étape4 du plan mémoire, identifier allocations réelles et contrat
physique avant partage des parents. Audit local terminé, pas d’intégration ni
nouvelle campagne appareil. Référence source 5b068a5a (identique à 17ecefcb dans src).

Décision : rejeter une lecture directe du parent comme remplacement équivalent.
Enfant virtuel : 12 600 analyses CPU erreur0, 8 064 texels exacts, 12 600 halos
et252 cartes normales exactes sur six fixtures8×8, ratios1/2/4. Source directe :
5 111 divergences. Premier banc rejeté sur normales127/128, ordre Float64 corrigé
dans le banc, comparaison stricte préservée ; aucune modification produit.

Faits : cache/Tile aliasent déjà le même tableau ; vue ArrayBuffer principal
n’est pas une copie. Worker crée raster enfant + halo transitoire + copie
ImageData + bitmap enfant ; pas de parent décodé résident partagé par les enfants.
Économie CPU théorique de16 enfants512² vers1parent :15Mio ; aucune mesure PSS,
recensement scène actuelle, accélération GPU ou fluidité revendiquée.

Rapport : docs/research/PARTAGE_DEM_PARENT_AUDIT_LOCAL_2026-10-11.md.
Archive : docs/research/experiments/resident-parent-audit-2026-10-11/.
Voir results.json, attempt-v1.json, audit.mjs, qualification-final.json et
commit-receipt.json. Ne pas écraser/rejouer le résultat consommé sans nouveau
dossier. Sept travaux étrangers et cinq espaces Git à préserver ; index vide.

Suite : prototype CPU isolé d’un descripteur source partagé, compteurs de
tampons uniques/budget/propriétaires, analyse/vegetation/routeTerrain, z15+,
dimensions/exagération, générations/pack, annulation/éviction/restauration.
Garder le rendu inchangé. Tester GPU et appareil seulement après qualification
séparée. A53 inutile pour l’étape locale. Pas de build/pack/APK/copie application,
push, release ou nouvelle installation autorisés par cet audit.
