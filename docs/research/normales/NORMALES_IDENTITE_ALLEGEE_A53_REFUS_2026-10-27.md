# A53 : absence CRLF admise, identité toujours trop lente — 27 octobre 2026

Le pilote v5 autorisé confirme la correction du format d'absence Android,
mais **ne franchit pas le contrôle initial d'identité sous 500 ms**. Il s'arrête
avant toute capture, ancre ou minute de rendu. Cette stratégie de collecte
ligne par ligne ne résout donc pas le blocage sur l'A53 ; aucun résultat de
fluidité ou gain candidat n'est produit.

## Observations natives

Banc passe de `checking` à `rendered` en deux lectures (266,8 ms). L'APK de
référence et l'image initiale sont conformes. Le lecteur temporaire répond
prêt en 96,9 ms. Sa garde d'identité est ensuite annulée à la limite du
superviseur ; la commande locale se ferme à 510,7 ms, sans code de succès.

Le préfixe sauvegardé contient 203 octets et seulement le champ BOOT complet.
Le statut et les autres champs nécessaires ne sont pas complets : aucune
identité du lecteur ne peut être admise. Ce préfixe ne mesure pas la durée
qu'aurait prise une commande complète. Les différences de préfixe avec le v4
ne sont pas converties en ratio de performance : les transports et passages
sont distincts.

Le contrôle de nettoyage prévu renvoie exactement `ABSENT\r\n`, code 0,
sans erreur, en 112,6 ms. Cette fois, le nouveau parseur accepte la réponse :
`remoteAbsenceObserved:true`, `remoteCleanupPending:false`. Le journal confirme
la fermeture des ressources possédées. Le lecteur a été interrompu après le
refus de garde, sans acquittement protocolaire Q ; son identité complète et son
cycle de vie ne deviennent pas qualifiés par le seul contrôle d'absence.

## Clôture et décision

Essai unique terminé en 5,59 secondes côté hôte. Journal complet : 93
enregistrements, 1 094 389 octets. Enfant du lecteur, contrôleurs, module
temporaire, session/socket et redirection fermés ; liste finale de redirections
vide comme à l'entrée. Aucun APK ni réglage modifié, aucun lecteur copié,
aucun fichier de trace demandé. Aucun nouvel accès appareil après le refus,
en dehors du nettoyage prévu par le pilote ; aucune relance.

Les 67 tests locaux avaient démontré l'équivalence des données sur fichiers
fictifs et le contrat de format ; ils ne prédisaient pas le coût du shell
Samsung. Diminuer le nombre d'encodeurs de six à un n'a pas suffi à respecter
le budget. La correction CRLF est confirmée, mais la collecte d'identité
actuelle n'est pas retenue pour un nouvel essai identique.

La suite revient au local : étudier une lecture groupée des fichiers bruts,
avec encodage binaire global, puis vérifier qu'elle conserve les frontières,
les octets NUL de la ligne de commande et les preuves avant/après. Cette piste
n'est pas implémentée par le présent lot. Les 500 ms restent inchangées ; un
nouveau plan et un accord distinct seront nécessaires avant tout autre essai.

Les 236 sources et quatre outils scellés, le produit et les cinq espaces
de travail sont préservés. Les essais v3/v4 et leurs résultats restent intacts.
L'ancienne capture native et son refus d'alignement à 152,218 ms ne sont pas
requalifiés. Preuves :
[manifeste](experiments/boot-owner-lean-a53-refusal-2026-10-27/manifest.json).
