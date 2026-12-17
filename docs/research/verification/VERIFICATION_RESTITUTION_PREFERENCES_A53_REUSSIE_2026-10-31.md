# A53 — restitution des quinze préférences vérifiée

Le [nouveau pilote d'écriture](SONDE_SOLAIRE_M_PILOTE_RESTITUTION_A53_ET_PLANS_QUALIFIES_2026-10-31.md)
réussit ensuite séparément : quinze valeurs actuelles sauvegardées/réécrites,
puis deux démarrages exacts. Les preuves de cette vérification initiale restent
conservées sans modification.

Suite locale préparée : [pauses et nouvelle procédure de restitution](SONDE_SOLAIRE_M_REFROIDISSEMENT_ET_RESTITUTION_PREPARES_2026-10-31.md).
Ce nouveau lot ne modifie pas la réussite native décrite ici ; son nouveau
mécanisme d'écriture doit encore être qualifié séparément sur le téléphone.

Le 31 octobre 2026, après changement de port USB, la tentative unique
`prefs-a53-20261031-three` **réussit**. Les quinze préférences correspondent
exactement au snapshot d'origine sur deux processus neufs de SunTrail Diagnostic,
avec deux lectures stables par démarrage. Diagnostic et les connexions possédées
sont fermés. La restitution de ces quinze préférences n'est plus en attente.

## Preuves et portée

Le plan figé est inchangé depuis sa préparation et ses seize tests :
`e55b619c79bc2912efe6e14c5e0c1721e7ce0b03d6465b52516ce77cba48ede2`.
Les processus sont distincts, vérifiés par identifiant de démarrage Android,
PID, date de démarrage du processus et UID. Chaque lecture suit cinq secondes
de stabilisation, puis une seconde sépare les deux échantillons. La comparaison
exacte des chaînes brutes et valeurs nulles s'effectue dans le lecteur figé ;
aucune valeur personnelle n'est recopiée dans les documents ou dans Git.

L'APK entrant est exactement celui déjà réinstallé lors de la série solaire :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Les identités, empreintes et chemins installés des cinq SunTrail correspondent
avant et après le contrôle. Aucune installation supplémentaire, écriture
explicite de préférence, modification du réglage USB, suppression de données
ou mesure de performance. Les sauvegardes ordinaires de l'application ont pu
s'exécuter lors des démarrages normaux. Ce n'est pas une sauvegarde ni une
comparaison intégrale des données utilisateur.

149 commandes instrumentées, sans échec ; fermeture des enfants locaux et des
deux connexions de transfert possédées, inventaire initial des redirections
retrouvé. Le reçu interne de maintien éveillé indique ici une fermeture sans
modification : aucun réglage USB n'a été lu ou écrit dans cette tentative.
L'accord unique est consommé ; aucun réessai ni autre opération sur le téléphone.

## Incident USB et essais antérieurs

Les deux refus antérieurs « appareil introuvable » restent conservés séparément.
L'erreur Windows de réinitialisation de port disparaît lorsque l'A53 est
débranché. Avec le même câble sur un autre port, les interfaces Samsung et ADB
sont reconnues sans erreur et l'identifiant A53 attendu est retrouvé. Cela
établit le rétablissement de la connexion après changement de port, sans prouver
une panne matérielle définitive de l'ancien port.

L'erreur initiale `Explicit debugger pause witness missing` reste également
conservée dans le résultat de la série : cette tentative historique a bien
terminé avec une restitution non prouvée. Le présent contrôle distinct apporte
les preuves manquantes, sans réécrire ni reclasser l'échec initial. Il ne suspend
pas le programme au moyen du débogueur et ne réécrit pas les préférences.

## Décision et suite

Le point de restitution est clôturé **pour l'APK entrant et les quinze clés
sauvegardées**. Les trois APK PC complets sont toujours conservés ; leur retrait
n'était pas inclus dans le contrôle de vérification seule.

La série solaire Grindelwald reste à quatre paires acceptées sur cinq : la
cinquième a été arrêtée pour état thermique non normal. Aucun cinquième passage
supplémentaire, autre scène, calcul d'agrégat cinq paires ou gain général admis.
Les réductions de calcul solaire restent descriptives, M demeure désactivé par
défaut. Cette vérification ne mesure ni fluidité, mémoire, énergie ou vitesse.

Preuves privées :
`outputs/progressive-terrain/solar-preferences-verification-local-2026-10-31/runs/prefs-a53-20261031-three`.
Rapport et archive compacte :
`docs/research/experiments/solar-preferences-verification-a53-success-2026-10-31`.
Les préférences, consentements réels et données brutes du téléphone sont exclus
de Git. Aucun push, publication ou changement des sources produit.
