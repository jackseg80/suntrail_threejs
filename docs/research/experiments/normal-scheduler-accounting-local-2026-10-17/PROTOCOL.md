# Question distincte — coût CPU et temps écoulé de capture

Préparation locale du 17 octobre 2026. Aucun lanceur appareil, APK ou pilote.

Question : une capture complète dépassant 5 ms a-t-elle passé ce temps en
exécution CPU ou partiellement hors CPU ? Les anciens temps par phase ne
répondent pas à cette question. Ne pas attribuer un dépassement au JS, GC,
cache ou ordonnanceur sans données correspondantes.

La garde existante reste à 5 ms de capture synchrone. Une éventuelle étude
ordonnanceur serait un diagnostic de référence distinct, jamais une admission
de performance, de candidat ou un passage favorable rejouant une campagne
fermée. Un résultat CPU sous 5 ms n'annule pas un refus de temps écoulé.

Préparer uniquement : calcul exact d'intersections en nanosecondes, requête
bornée sur un thread explicitement sélectionné et inventaire en lecture seule
d'une trace historique. Aucun alignement navigateur→trace n'est implémenté par
ce helper. Ses fenêtres sont déjà exprimées dans le domaine du trace processor.
Identité effective du thread exécutant le JS, horloges physiques, complétude des
événements, pertes et coût de la capture resteraient à qualifier séparément.

Contrat : bornes Smin≤Smax≤Emin≤Emax, enveloppe positive ≤100 ms ; toutes les
valeurs entières, aucune conversion flottante. Un seul utid strictement positif.
Maximum 10 000 slices ; identifiants uniques, durées connues, ordre croissant,
absence de chevauchement même sur migration CPU. Une durée ouverte −1 est
refusée. La requête retourne une ligne de trop pour refuser un dépassement,
jamais une somme calculée sur des données tronquées.

Calcul conditionnel : exécution minimale = intersections avec [Smax,Emin),
maximale = intersections avec [Smin,Emax). Ces bornes sont mathématiques sur
les lignes fournies, pas une preuve de complétude native. Le complément au
temps écoulé reste un résidu non expliqué ; ne pas le nommer attente du CPU,
blocage ou contention sans états de thread et couverture qualifiés.

La configuration scheduler-only de 10 s/4 Mio est un brouillon non exécuté,
distinct de la configuration FrameTimeline existante. Aucune estimation de
surcoût ou permission A53 n'est acquise. Pas d'ajout au produit, pas de
reconstruction/installation motivée par ce seul lot.
