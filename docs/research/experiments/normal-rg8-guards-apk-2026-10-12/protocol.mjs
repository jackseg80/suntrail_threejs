import fs from 'node:fs';
import { root, previous } from './assembly.mjs';
const prior = fs.readFileSync(previous + '/PROTOCOL.md', 'utf8');
fs.writeFileSync(
    root + '/PROTOCOL.md',
    prior +
        `

## Assemblage actualisé avec gardes de fermeture

Le candidat courant est celui de normal-rg8-android-guards-prepared-2026-10-12.
Vérifier cleanupGuardRevision=2 en mode=test et les empreintes de la nouvelle
qualification. La référence fafc1a52 est réutilisée sans copie. L'ancien candidat
sans gardes nouvelles ne doit pas être pris pour ce nouveau binaire.

Les gardes de framebuffer 2D, texture couleur, buffer et VAO sont vérifiées en
local, y compris sur le renderer minifié. Vérifier leur comportement sur appareil
après restauration et fermeture, sans généraliser à cube/MSAA/VSM. Ne pas mélanger
les erreurs des anciens handles avec la fluidité ou la PSS : ce sont des mesures
distinctes. Les témoins peuvent reproduire le défaut connu ; conserver les erreurs
et la différence, sans déclarer le témoin qualifié sur ce périmètre.

Instruction active du propriétaire : rester en local. Ce protocole n'autorise aucun
accès ADB, installation ou essai téléphone. Les préparations sont terminées ; ne pas
reconstruire les APK inchangés pour remplacer une preuve native manquante.
`,
    { flag: 'wx' }
);
