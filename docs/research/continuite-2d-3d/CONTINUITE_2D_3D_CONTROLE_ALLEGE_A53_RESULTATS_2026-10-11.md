# Continuité 2D→3D précoce — contrôle allégé sur A53, 11 octobre 2026

**Décision : garder la référence.** Le contrôle allégé dépasse encore son budget avant le basculement 3D. Le candidat n'a pas été installé et aucun résultat comparatif, visuel, mémoire ou de vitesse du moteur n'est qualifié. Le prototype reste isolé, non intégré.

L'utilisateur a explicitement autorisé deux passages précoces de 30 secondes avec les APK Diagnostic vérifiés, arrêt strict si le coût ou la correspondance du départ n'est pas respecté, puis restauration exacte. Le protocole exécuté est celui du commit `055a7d25b6bf6570ec4fb6a0b1dbd837748cd77c`, décrit dans [la préparation locale](CONTINUITE_2D_3D_CONTROLE_ALLEGE_LOCAL_2026-10-11.md). Aucun seuil ou critère n'a été changé après l'arrêt, aucune relance n'a été effectuée.

## Observations natives

L'A53 SM-A536B était déverrouillé, sans guidage/enregistrement actif et avec un statut thermique 0. Les réglages bruts ont été sauvegardés ; l'APK entrant Diagnostic était le SHA-256 `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`. L'APK de référence `ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88` a été installé sans effacer les données.

Après 9 vérifications d'admission, le contrôle a déclaré `guard-failed / Gate cost exceeded`. Sa durée maximale était **5,6 ms**, au-delà du plafond de **5 ms**. L'état initial admis et la commande restent tous deux `null`. Les compteurs indiquent une copie détaillée des diagnostics, zéro lecture de géométrie du bouton et zéro rejet préliminaire du candidat ; le candidat n'avait pas encore été lancé.

| Étape | Nombre de mesures | Maximum mural observé |
| --- | ---: | ---: |
| Disponibilité de l'interface | 9 | 0,9 ms |
| Filtre des tuiles | 4 | 0,9 ms |
| Copie des diagnostics | 1 | 3,6 ms |
| Validation des phases | 1 | 1,0 ms |

Ces intervalles sont des durées murales, avec une éventuelle préemption et le coût de l'instrumentation ; ils n'isolent pas la consommation CPU. Les maxima de plusieurs étapes ne décrivent pas nécessairement le même contrôle. La copie unique et la validation représentent l'essentiel du contrôle détaillé observé, mais ce seul passage ne prouve pas une causalité générale.

La précédente tentative avait enregistré 65,8 ms sans détail par étape. Les états et conditions des contrôles ne sont pas appariés entre ces deux tentatives : **5,6 contre 65,8 ms n'est pas une preuve de gain de performance du moteur**, ni une certification du gain exact de la nouvelle instrumentation. La réduction des appels est prouvée localement par les tests déterministes et confirmée ici par une seule copie et aucune géométrie.

Il n'y a eu aucun basculement 2D→3D par le protocole, aucun passage 3D mesuré, aucune capture native et aucun relevé PSS comparatif. L'instrumentation du protocole a été retirée. Le coordinateur termine avec `completed:false` et une seule erreur de phase `comparison`, sans erreur de restauration.

## Restauration et décision

L'APK entrant exact a été réinstallé. Les réglages bruts sont identiques à la sauvegarde et persistent au deuxième redémarrage. Les SHA-256, UID et dates de première installation des trois applications sont préservés, ainsi que les forwards ADB, le mode de luminosité et les cinq espaces Git. Diagnostic est arrêté. Le téléphone peut être débranché.

Les 22 tests Node et 8 contrôles Chromium synthétiques de préparation restent valides ; ils ne certifient pas l'admissibilité native sous 5 ms. Le résultat est `ABORTED_PROTOCOL_COST_LIMIT_KEEP_REFERENCE`, avec `comparisonQualified:false`, `performanceGainQualified:false` et `globalQualification:false`.

Le précédent essai comparatif après 2D complètement chargée n'avait pas démontré d'avantage visuel régulier ; sa conclusion demeure. Cette nouvelle tentative ajoute une limite de méthode, pas un résultat de rendu. Aucun changement de moteur ni intégration du prototype n'est justifié par ces données.

Avant un autre essai précoce, il faudrait résoudre en local le coût de la lecture détaillée des diagnostics et justifier une nouvelle méthode d'admission. Ne pas multiplier les installations, relancer cette campagne ou relever automatiquement le seuil pour obtenir une comparaison. Une nouvelle action appareil demanderait un protocole validé et une autorisation distincte.

## Preuves

Campagne consommée : `outputs/progressive-terrain/loading-early-mode-light-local-2026-10-11/native-v1-early-light/`. Le vérificateur hors ligne `review-abort.mjs` a réussi après la fin du processus natif : qualification figée, identités des APK, arrêt avant la 3D, absence du candidat, nettoyage, persistance des réglages et préservation des cinq espaces Git.

L'[archive de résultat](experiments/early-mode-light-a53-2026-10-11) conserve le vérificateur, le résultat, l'exécution, le contrôle d'admission, le nettoyage et la persistance des réglages, avec un manifeste SHA-256. Exécuter les outils depuis les outputs d'origine ; les copies archivées sont destinées à la revue. Réglages privés et dumps bruts ne sont pas ajoutés à Git.
