# A53 : origine du blocage encore indéterminée, refus maintenu

L'analyse du 18 octobre 2026 porte uniquement sur les fichiers déjà conservés
par l'essai du commit `751ccedc04ca1907a1b1f0273a9a406d24cb5b8f`. Aucun nouvel
accès téléphone, aucune modification produit ou du conducteur natif.

Une précision matérielle ressort du précontrôle externe : parmi ses trois
candidats, le PID 10171 porte l'UID 10469 du Diagnostic, avec le nom `[tar]`, et
n'est pas classé isolé. Le précontrôle DE antérieur ne contenait aucun candidat
direct Diagnostic et avait rattaché ses deux candidats isolés à d'autres
applications. La présence sous l'UID Diagnostic est donc constatée ; elle
n'établit ni que l'application principale tournait, ni l'origine de ce processus.

Le nom seul ne prouve pas un processus terminé, un zombie ou un enfant de notre
commande d'archive. La lecture `/proc/10171/stat` a eu lieu une fois, mais seul son
événement (empreinte, taille, statut du transport) est conservé, pas son contenu.
La table des processus après comparaison n'est pas conservée non plus. On ne
peut pas déterminer quel PID a changé ni affirmer que le PID 10171 a disparu.

Dans le conducteur exécuté, la comparaison de la liste des candidats précède
l'attribution des propriétaires. Le dernier événement du second précontrôle est
la seconde lecture `processes` ; aucune seconde lecture `boot` n'a lieu. Le premier
terme de la condition d'arrêt était donc vrai. Le message générique « Writer
membership/boot changed » masque la présence directe d'un candidat Diagnostic
observée au début de ce contrôle. Cette précision complète le rapport précédent ;
elle ne change pas le résultat : DE vérifié, essai global échoué avant l'externe.

**Décision : conserver le refus strict.** Les preuves ne suffisent pas pour
ignorer ce candidat ou accepter une variation d'appartenance. Il ne faut ni
ajouter un délai ou une répétition automatique, ni traiter cet arrêt comme un
simple bruit d'autres applications. Les deux réservations natives consommées
restent fermées ; aucun nouveau test A53 n'est préparé ou lancé dans ce lot.

La correction utile avant un éventuel essai distinct est de conserver les
candidats après comparaison et de signaler explicitement un UID Diagnostic
avant le refus générique. Une copie publique devra exclure les noms étrangers.
Ce besoin de diagnostic est identifié ; son raccordement natif n'est pas encore
réalisé. Il ne doit pas modifier les critères d'admission.

Le script d'audit local vérifie les empreintes des candidats et de l'attribution
déjà conservés, le PID/UID observé, l'ordre des événements et des conditions du
conducteur exact, le reçu DE et le résultat échoué. Les contrôles antérieurs sur
les six tests d'analyse et les 13 tests de préparation restent valides, leurs
sources étant inchangées ; ils ne sont pas relancés. Aucun nouveau test produit
n'est nécessaire pour cette précision documentaire. Les limites globales
historiques, dont les sept défauts de formatage, restent inchangées.

CE et DE restent vérifiés uniquement pour les fichiers synthétiques et versions
testées. L'externe, la restauration des données réelles, le verrouillage global
et les mesures de performance restent ouverts. Aucun gain de fluidité nouveau,
aucun APK, installation, suppression, arrêt d'application, réglage, push ou
publication. Les autres travaux des cinq espaces Git sont préservés.

Preuves : [audit et limites](experiments/android-membership-audit-local-2026-10-18/assessment.json.gz),
[script local](experiments/android-membership-audit-local-2026-10-18/audit.py.gz),
[revue](experiments/android-membership-audit-local-2026-10-18/review.json.gz).
