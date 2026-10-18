# Pilote supervisé : arrêt sur A53 non détecté

Le 18 octobre 2026, après la préparation validée par 45 tests et commitée
`c882dffd`, le pilote de lecture seule est lancé une fois. Les neuf sources,
le plan et la revue sont vérifiés avant l'exécution ; l'état des cinq espaces
Git est relevé. Aucun APK ni commande de fichiers n'est prévu.

L'unique commande tentée est la lecture du modèle. Le client ADB retourne
`4294967295`, stdout vide, stderr de 39 octets. Le texte
`error: device 'R5CT309CGAV' not found` suivi de CRLF correspond exactement à
la taille et au SHA-256 de stderr enregistré. Cette identification est faite
en local à partir de l'empreinte ; le lecteur n'avait conservé que celle-ci,
pas le texte brut. Le message générique du résultat reste intact.

Le pilote s'arrête immédiatement, sans réessai. Ni capacité `shell_v2`, ni
processus, ni identifiant Diagnostic supervisé ne sont lus. **Aucune lecture
téléphone n'aboutit ; l'état et le nombre des candidats restent inconnus.**
Le compte ne doit pas être présenté comme zéro. La première commande se termine
sans lecteur en attente ni erreur de nettoyage.

La réservation réelle `native-read` est consommée et conservée avec son
événement et son résultat. Les trois fichiers sont figés, les sources exécutées
restent identiques à la préparation. Aucun fichier du téléphone, installation,
arrêt d'application, réglage ou essai synthétique. L'analyse locale n'effectue
aucune nouvelle commande ADB pour diagnostiquer le refus.

Le branchement et le déverrouillage sont demandés. Après confirmation de ce
changement de situation, la reprise devra employer une réservation distincte,
les neuf sources identiques et un nonce neuf. Ne pas effacer ou réutiliser
cette réservation, ni les anciens essais. Aucune reconstruction d'APK ou nouvelle
campagne de tests du même code n'est nécessaire pour cette reprise.

Les 45 tests locaux restent acquis ; la compatibilité Android du nouveau
transport n'est toujours pas observée. Le verrouillage global, le retour réel,
l'origine de l'ancien `[tar]` et les performances restent ouverts. Produit,
dépendances, travaux étrangers, cinq espaces et deux APK sont préservés.
Commit local sans push.

Preuves : [résultat original figé](experiments/android-supervised-readonly-run-2026-10-18/captured-read/result.json.gz),
[premier événement](experiments/android-supervised-readonly-run-2026-10-18/captured-read/event-01.json.gz),
[analyse](experiments/android-supervised-readonly-run-2026-10-18/assessment.json.gz),
[revue](experiments/android-supervised-readonly-run-2026-10-18/review.json.gz).
