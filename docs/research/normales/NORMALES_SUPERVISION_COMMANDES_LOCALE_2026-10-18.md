# Commandes de test : accusé de fin explicite préparé en local

Le 18 octobre 2026, l'analyse du transport existant identifie une lacune
distincte de l'état historique du processus `[tar]` : les opérations de fichiers
utilisent `exec-in`/`exec-out`, puis contrôlent le code du client ADB local.
Dans la [source AOSP consultée](https://android.googlesource.com/platform/packages/modules/adb/+/fb529d52f4485c1fdbe6208f20af6578493e1ca7/client/commandline.cpp),
ces branches copient le flux et retournent zéro ; elles ne remontent pas le
code de sortie distant comme le fait le protocole shell. Le zéro enregistré
ne suffit donc pas à attester la réussite de la commande Android.
Les captures synthétiques déjà vérifiées par contenu et métadonnées restent
des preuves dans leur périmètre ; leurs résultats globaux refusés sont conservés.

Le SDK présent est ADB 37.0.0-14910828, empreinte contrôlée. La lecture locale
de son aide et de sa version ne contacte pas le téléphone. L'analyse AOSP ne
constitue pas une comparaison du binaire installé avec son code source exact.

## Prototype sans lanceur appareil

`supervision.py` est un module pur, sans accès fichier, processus, réseau ou
point d'entrée natif. Il produit les commandes d'une séquence synthétique fixe
de seize étapes externes. Les commandes internes et leurs paramètres sont
comparés aux seize événements de l'essai antérieur : ils sont identiques.
Seuls le transport proposé et l'enveloppe de supervision changent.

Le transport proposé exige la capacité `shell_v2`, désactive le terminal
interactif et les caractères d'échappement, et conserve stdin seulement pour
les trois opérations qui en ont besoin. Le shell extérieur appelle `run-as`
au premier plan, puis écrit sur stderr un accusé lié au nonce, au numéro et à
l'empreinte de la commande. Il conserve le code de retour de celle-ci.
La [documentation ADB](https://android.googlesource.com/platform/packages/modules/adb/+/refs/heads/main/docs/user/adb.1.md)
décrit le mode sans terminal et la séparation des sorties/codes distants.

La validation locale exige cet accusé exact et unique, un code hôte zéro,
les fins des deux sorties, la fin de l'entrée et la récupération du processus
hôte. Absence, troncature, code d'erreur, diagnostic supplémentaire, dépassement,
doublon ou désordre entraînent le refus. Les sorties restent binaires ; l'accusé
ne se mélange pas à l'archive. Le reçu est journalisé avant l'admission de
l'étape suivante. Une erreur de journal bloque la suite ; les deux erreurs
sont conservées si le contrôle et le journal échouent ensemble.

Les plafonds restent 256 Kio pour stdout et 8 Kio pour stderr. Ce module vérifie
les résultats fournis ; **aucun adaptateur de flux natif n'est livré** pour
appliquer ces plafonds ou les délais en cours de lecture. Il ne contrôle pas
les archives ou les entrées synthétiques, tâches à conserver dans le conducteur
existant, et ne délivre aucune qualification de restauration ou de garde globale.

## Vérification locale et limites

Seize tests passent : douze tests purs et quatre scénarios dans le shell Git
local. La fonction `run-as` y est simulée ; aucun exécutable Android ni chemin
téléphone n'est utilisé. Les scénarios réels locaux vérifient sortie binaire,
lecture d'entrée, retour 17, sortie prématurée sans accusé et maintien de
l'enveloppe jusqu'au retour de la fonction. Ils ne prouvent pas le comportement
du shell Android ou de ses descendants.

Les quatre scénarios shell avaient échoué au démarrage dans le bac à sable
Windows (code `0xC0000142`). Le même code, exécuté avec l'accès local requis,
passe ensuite sans changement. Les deux journaux sont conservés ; aucun échec
fonctionnel n'est masqué. Aucun processus ou fichier du téléphone n'est consulté.

La garde existante n'est pas modifiée. Un candidat direct inconnu reste refusé.
Le prototype ne prouve ni que l'ancien `[tar]` venait de notre commande, ni
qu'il était terminé, ni que tous les descendants seraient récupérés. Une future
annulation distante reste non qualifiée ; tuer le client hôte ne suffirait pas.
Les anciens conducteurs et réservations consommées restent intacts.

## Point séparé : capture à 5,6 ms

Les rapports CPU, trace navigateur et variante aplatie sont revérifiés par
empreinte. Ils ne fournissent pas de cause attribuable au refus A53 : pas de
données scheduler historiques utilisables pour cette capture, bracket local
incluant le travail des marques, variante aplatie déjà rejetée. Aucun nouveau
benchmark ou réglage n'est lancé pour faire disparaître cet échec.
Le plafond reste **5 ms de temps écoulé** ; le résultat historique de 5,6 ms
reste refusé. Aucun coût CPU exact ou gain de fluidité/mémoire n'est acquis.

La prochaine étape locale est le raccordement de cette supervision à un
transport borné, avec tests d'interruption, fermeture des flux et persistance,
en conservant les contrôles d'archives et de processus. Ce lot ne prépare ni
installation ni réessai téléphone exécutable. Le contrôle global et le retour
des données réelles restent à qualifier avant les comparaisons de performances.

Produit, dépendances, deux APK et cinq espaces de travail préservés. Commit
local sans push. Preuves : [tests](experiments/android-command-supervision-local-2026-10-18/tests-local-shell.log.gz),
[qualité et empreintes](experiments/android-command-supervision-local-2026-10-18/quality.json.gz),
[revue](experiments/android-command-supervision-local-2026-10-18/review.json.gz).
