# Contrat préalable — transport cache aplati, 17 octobre 2026

Étude locale de la phase cache, sans remplacement produit ni raccordement natif.
Le refus A53 à 5,6 ms demeure fermé. Aucune capture partielle, chauffe masquant le
premier appel, purge ou hausse du plafond de 5 ms.

Le schéma cache 3 contient exactement schema, stride, values, pinnedKeys,
contentFingerprinted. Stride 35 : clé, pinned, pixelDataBytes, puis quatre groupes
de huit scalaires elev/color/overlay/normal : width, height, format, type, id,
dataTexture, dataBytes, undefinedMask (bits 1 format et 2 type). Un slot absent
est représenté par huit null. Les identifiants sont temporaires par capture.
Un binding répété garde son propre descripteur, dans l'ordre LRU réel et dans
l'ordre de lecture du schéma 2. Le masque empêche JSON de transformer silencieusement
undefined en null : un masque non nul est refusé sur PC, comme les champs omis
du transport JSON historique. Aucun propriétaire, image ou buffer ne quitte
la capture ; aucun cache entre appels. Maximum 512 entrées et 128 pins.

Le décodeur hôte reconstruit le schéma 2 et délègue au validateur canonique
existant. Champs supplémentaires, trous, stride/version incorrects, descripteurs
tronqués, placeholders absents incohérents, masque non nul, identifiants ou
métadonnées contradictoires doivent échouer. Les seuils existants restent seuls
responsables de l'admission d'un snapshot complet.

Qualification nécessaire : égalité canonique et JSON aller-retour sur populations
bornées, getters mutables, erreurs et limites, alias/LRU/pins conservés,
indépendance des objets décodés. Comparaison premier appel puis répétitions,
cinq paires alternées par taille/classe, cas défavorables conservés. Les formes
65/120 proviennent des captures historiques ; pixels et partages restent
synthétiques. Les tailles 160/512 sont des stress, pas une reconstruction A53.

Critère local de poursuite : aucune régression médiane du premier appel ni des
appels répétés sur chacune des six formes/classes observées, égalité et cas
limites acquis. Sinon ne pas sélectionner le transport. Les stress, maxima,
taille JSON, sérialisation et décodage restent publiés même défavorables. Ce
critère exploratoire à cinq paires n'est ni une garantie statistique ni une
admission A53. Même en cas de réussite, le raccordement aux vrais modules et le
coût complet minifié/native demeurent à qualifier avant toute proposition APK.
