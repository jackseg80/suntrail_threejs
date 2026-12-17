# Pilote synthétique binaire A53 — arrêt à l’extraction, 18 octobre 2026

L’essai unique autorisé s’est arrêté en **4,185 s**, à l’opération 12/16 :
la commande distante d’extraction a renvoyé un code non nul. Onze opérations
ont réussi et trois archives de 19 968 octets ont été capturées sur PC puis
admises. **Le retour au profil synthétique initial n’est pas réalisé.**
Ni la restauration utilisateur ni un gain de mémoire/fluidité ne sont qualifiés.

## Ce qui est observé

Le pilote et son plan ont été copiés à l’identique dans une racine neuve ;
dix-huit sources, trois dépendances et le SDK épinglés ont été vérifiés.
L’accord explicite vise ce nouvel essai synthétique avec arrêt à la première
erreur, sans réessai, suppression, APK ou arrêt d’application.

L’A53 `R5CT309CGAV` a passé les préconditions : modèle `SM-A536B`, déverrouillage,
température normale, absence des services REC/guidage visés, UID 10469, shell-v2,
identité de démarrage et stabilité du groupe filtré pendant la prélecture.
Trois processus isolés sont observés, sans qualification de leurs propriétaires
ni de l’exclusion globale des écrivains. L’écho binaire connu est réussi.

Le déroulé natif contient douze lectures de métadonnées et treize connexions
binaires : un écho et douze opérations synthétiques tentées.
Les opérations 1 à 11 ont chacune un code distant zéro, EOF, fermeture locale,
entrée terminée et reçu durable admis. Les trois archives correspondent
exactement aux contenus et métadonnées du profil synthétique attendu :

| Capture | Étape | Profil          | Octets | Empreinte SHA-256                                                  |
| ------- | ----- | --------------- | -----: | ------------------------------------------------------------------ |
| 1       | 4     | A initial       | 19 968 | `d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74` |
| 2       | 7     | B préparé       | 19 968 | `4c7e9761998ce533da0e3bc889e0506d15c08eba2b914481197ebed4e60ddd4b` |
| 3       | 10    | B après bascule | 19 968 | `4c7e9761998ce533da0e3bc889e0506d15c08eba2b914481197ebed4e60ddd4b` |

L’archive A capturée est sauvegardée telle quelle sur PC. Les captures B avant
et après bascule sont aussi identiques octet par octet. Le parseur conservé
revalide hors ligne chaque capture contre le profil prévu, sans extraction
système. Ce sont des observations sur ce petit profil, pas une qualification
générique des archives Android.

## Refus et état restant

L’étape 12 demande l’extraction de l’archive A capturée dans `stage`, avec
`tar --numeric-owner --restrict --selinux -xf - -C <dossier-synthétique-stage>`.
Le canal rapporte `Remote nonzero exit`. Le lanceur s’arrête ; aucune étape
13 à 16, garde finale, nouvelle lecture du téléphone ou tentative de retour
automatique n’est exécutée. Les preuves locales ne signalent aucune entrée,
IO, lecture de métadonnées ou écriture de journal encore en attente.
Cela ne qualifie pas l’annulation distante ni l’état des processus après erreur.

Le dernier état synthétique vérifié est B dans `live`, à l’étape 10.
Le contenu de `stage` après le refus est inconnu ; les petits dossiers et
quarantaines sont conservés conformément à l’accord. Aucun reçu de retour
initial n’existe. Aucun état utilisateur n’a été sauvegardé, remplacé ou restauré.
Les commandes ciblent exclusivement le nouvel enfant synthétique de Diagnostic.

Limite des preuves : le transport conserve la cause « code distant non nul »
mais ne journalise pas la valeur exacte du code ni les octets stderr sur cet
échec. Il est donc impossible d’attribuer précisément le refus avec ces seules
preuves. L’option `--selinux` distingue la commande de retour des commandes
d’ensemencement réussies, mais ce constat ne prouve pas sa responsabilité.
Il ne faut ni la retirer sur cette seule base ni assouplir les métadonnées
attendues pour transformer l’échec en réussite.

## Conservation et suite

Racine : `outputs/progressive-terrain/normal-android-wire-fixture-a53-2026-10-18/`.
`authorization.json`, `source-copy.json`, `native-launch.log`, `quality.json`
et les reçus originaux gardent l’autorisation, les empreintes et l’arrêt.
Les 53 fichiers natifs sont copiés et vérifiés à l’identique dans
`captured-native-read/` et `captured-fixture-run/`, puis archivés avec les sources.
Les 146 tests de préparation restent applicables aux dix-huit sources inchangées ;
ils ne sont pas présentés comme une réussite native de l’extraction.

L’essai est **consommé**. Ne pas le relancer, reprendre son dossier ou le rebaptiser
pour contourner l’arrêt. La prochaine étape utile est locale : préparer la
conservation bornée du code et du message d’erreur d’extraction, puis la vérifier
avant de définir une éventuelle nouvelle question native. Aucun nouveau test
Android n’est autorisé par ce compte rendu. L’A53 peut être débranché.

Three.js est conservé. Aucun changement produit, APK, push ou publication ; les
cinq espaces et les travaux étrangers sont préservés. Le seuil de 5 ms, l’échec
historique à 5,6 ms et les limites du bilan global restent inchangés.
