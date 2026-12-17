# Canal BOOT persistant préparé localement — 27 octobre 2026

Le refus A53 de 152,218 ms reste intact. Un canal persistant est maintenant
testé en local pour éviter de recréer une commande à chaque ancre BOOT. Il
retourne **le même objet `bootId`/texte `/proc/uptime`** au collecteur existant.
L'algorithme d'alignement, la quantification de 10 ms, la précision navigateur,
la dérive et le plafond final de 100 ms restent inchangés.

## Ce qui est vérifié

**30 tests passent : 27 Node et trois Python.** Les processus et leurs tuyaux
sont réels sur le PC. Le protocole shell est exécuté par Git Bash sur des petits
fichiers fictifs conservés ; cela ne teste ni le shell Samsung ni ses vrais
fichiers `/proc`. Le collecteur antérieur reçoit huit ancres dans son format
inchangé. Les réponses fragmentées et la fermeture acquittée sont vérifiées.

Une commande démarre la boucle ; chaque demande déclenche des lectures et un
`printf` internes au shell, sans nouveau `cat` ni création d'un nouveau client
pour l'ancre. Le canal lie chaque réponse au nonce, au PID déclaré, au numéro
de demande et au boot attendu. Il refuse changements d'identité, désordre,
retour du temps, format inconnu, octets surnuméraires, erreur standard,
dépassement de volume/délai, concurrence et cinquième lecture. Une erreur rend
la session terminale. Le shell refuse aussi les mauvaises commandes et la fin
d'entrée prématurée lors des essais directs.

Les coûts de validation et de journalisation synchrones restent dans les
250 ms par relevé. Démarrage limité à deux secondes, quatre demandes au maximum,
ligne de 512 octets et volume reçu de 4 Kio, durée locale de 75 secondes.
L'arrêt propre attend l'acquittement puis la fermeture du processus local.
**Cette fermeture ne prouve jamais à elle seule la disparition d'un processus
distant.** Le module accepte un processus fourni par son appelant ; il ne lance
ni ADB, téléphone, trace, installation ni copie de fichier.

## Calcul inchangé, résultat encore conditionnel

L'ancien échantillon natif refuse toujours l'admission avec son algorithme
original. Un modèle intégralement synthétique de 60 secondes, avec des bornes
hôte de 30 ms pour le navigateur et de 3 ms pour BOOT, obtient une incertitude
conditionnelle de **75,5412 ms**. Le même modèle avec 100 ms pour BOOT est refusé.
Ces exemples démontrent la sensibilité au transport sans modifier les anciennes
ancres ; ils ne prédisent pas une précision A53, une calibration ou un gain de
fluidité. Les échanges du shell local sur fichiers fictifs restent sous 1 ms
dans les deux passages conservés, sans équivalence revendiquée avec Android.

## Travail restant avant un nouvel essai A53

Le conducteur complet utilise encore son ancien lecteur unitaire. Ce lot ne
fournit **aucun nouveau lanceur natif ni plan téléphone autorisable**. Il reste
à raccorder le démarrage et l'arrêt du canal au conducteur, fixer les chemins
`/proc` natifs, superviser l'identité et la durée du processus distant, traiter
l'annulation et vérifier sa disparition indépendamment de la fermeture ADB.
Il faudra tester ces chemins de bout en bout, sceller le nouveau plan, puis
obtenir l'accord téléphone distinct. Ne pas lancer ce prototype directement
sur l'A53 ni recycler l'autorisation consommée.

Produit et cinq espaces de travail préservés ; les anciens outils, plans,
échecs et données A53 restent identiques. Les contrôles produit inchangés sont
réutilisés par identité des sources ; les nouveaux tests portent uniquement
sur ce canal de mesure hors produit. Aucun APK, réglage, moteur ou seuil changé.
Preuves : [manifeste](experiments/boot-stream-local-2026-10-27/manifest.json).
