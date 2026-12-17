# A53 — terrain prêt et coût de capture refusé, 21 octobre 2026

**SunTrail Banc est bien reconnu au premier plan, avec quatre tuiles actives
et quatre maillages. Le contrôle d'image différé dépasse le plafond : 29,8 ms
de travail actif pour 5 ms admises. Aucune fenêtre de rendu n'a commencé.**

Base : `117256e39824ee22c325f812f531609b469f51bf`. Le propriétaire décrit
« Terrain de test prêt » et un bloc de terrain visible. Une seule lecture des
champs d'activité confirme alors `com.suntrail.threejs.benchmark/.BenchActivity`
au premier plan. Le sélecteur existant reconnaît ces champs ; aucun correctif
du collecteur n'est nécessaire pour cet état. La lecture précédente refusée
ne permettait pas de connaître l'activité affichée : sa cause précise n'est
pas réécrite a posteriori.

La reprise du même pilote autorisé s'appuie sur l'accord direct antérieur et
cette nouvelle confirmation de disponibilité, avec un nouvel identifiant
de tentative. La tentative précédente reste close. Le plan, le collecteur et
ses plafonds ne sont pas modifiés. Aucun APK installé, lancement automatique,
réglage changé ou donnée effacée.

## Observations natives

Le précontrôle passe : A53 SM-A536B, SDK 36, utilisateur 0, déverrouillage et
premier plan reconnus, aucun service de guidage/enregistrement signalé,
référence corrigée d'empreinte attendue. Batterie 89 %, température lue 21,9 °C.
Ces valeurs décrivent la disponibilité, pas une stabilisation thermique ou une
comparaison entre variantes.

Le contexte est Android natif et son profil initial est prêt : quatre tuiles,
quatre maillages, 13 textures et aucune fenêtre antérieure. L'empreinte du cache
initial correspond exactement à celle admise précédemment. Un bloc continu à
l'écran ne signifie donc pas qu'une seule tuile est chargée.

Le premier contrôle d'image est refusé avant le premier sondage de la clôture
GPU. Coûts enregistrés :

| Étape                                               |   Durée |
| --------------------------------------------------- | ------: |
| Instantané d'état                                   |  0,8 ms |
| Allocation du tableau de pixels                     |  0,1 ms |
| Soumission des opérations WebGL                     | 16,2 ms |
| Libération des objets détenus par le contrôle       |  0,8 ms |
| Travail actif cumulé de capture, JavaScript compris | 29,8 ms |

La soumission regroupe création/allocation du tampon, demande de lecture,
clôture, envoi et restauration de liaison. Elle ne mesure pas isolément le
temps GPU de `readPixels`. Le total actif inclut aussi le travail hors appels
WebGL ; il n'est pas égal à la somme des deux lignes WebGL. Aucune attente
différée ni copie finale/hachage d'image n'a été atteinte. L'image complète
n'est donc pas admise par ce nouveau contrôle natif.

Le pilote s'arrête après environ 2,30 secondes au total, dont 218 ms dans
l'appel distant. La connexion est fermée et la seule redirection détenue
est supprimée. Aucun réessai favorable, postcontrôle de l'appareil ou lecture
de cache après le refus. L'égalité des caches après cet essai n'est pas
revendiquée. Les quatre autres SunTrail ne reçoivent aucune action.

## Décision

La préparation Chromium avait passé le plafond ; elle ne se transfère pas
à cette première capture A53. C'est un résultat négatif sur le **contrôle de
mesure**, pas une comparaison de la vitesse du moteur ou des normales.
Le seuil reste à 5 ms et la tentative est conservée, sans échauffement suivi
d'un réessai pour rechercher un meilleur chiffre.

Les prochains travaux sont locaux : revoir le contrôle de l'image en
conservant un témoin visuel défendable et en publiant tous ses coûts, avant
de proposer une nouvelle mesure native. Ne pas poursuivre les fenêtres de
rendu avec ce collecteur sous cette admission refusée. La compatibilité
fonctionnelle native acquise précédemment et les 2 Mio de textures estimées
restent distinctes de la fluidité, de la RAM totale et du coût de cet observateur.
Three.js reste retenu ; aucun choix nouveau de moteur n'est justifié ici.

Preuves : `outputs/progressive-terrain/normal-bench-foreground-read-a53-2026-10-21/`.
Archive : `experiments/bench-foreground-capture-refusal-a53-2026-10-21/manifest.json`.
