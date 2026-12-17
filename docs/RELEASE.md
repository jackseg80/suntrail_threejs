# SunTrail 3D — Workflow de Publication

> Statut : actif — Dernière revue : 2026-12-17. Source `5.92.2` / Android `920`.
> Guide pour les agents IA et le développeur. Suivre dans l'ordre exact. Commit, tag, push,
> release GitHub, upload Play et déploiement sont six effets distincts : chacun exige une
> autorisation explicite, même si les étapes locales précédentes sont vertes.

Le push sur `main` exécute les validations mais **ne déploie plus GitHub Pages**. Pages exige un
`workflow_dispatch` avec `deploy_pages=true`. Le workflow de tag exécute
`testDebugUnitTest`, `lintRelease` puis `bundleRelease` avant de publier l'AAB.

---

## 🚀 Publication d'une nouvelle version (workflow standard)

### Étape 1 — Incrémenter le versionCode (OBLIGATOIRE)

> ⚠️ **Toujours consulter Play Console**, puis l'archive
> [release-history.md](archives/release-history.md), pour connaître le plus grand `versionCode`
> réellement utilisé. Attribuer le prochain code seulement à l'artefact qui va être téléversé ; un
> code présent uniquement dans un worktree est provisoire.

Dans `android/app/build.gradle` :

```groovy
versionCode 521        // ← TOUJOURS last_value + 1 (voir tableau historique)
versionName "5.13.1"   // ← version sémantique visible par l'utilisateur (ex: 5.13.1)
```

La même `versionName` doit être portée par `package.json`. Une nouvelle fonction ou promesse met
aussi à jour `README.md`, `docs/FEATURES.md` et le document technique du domaine, en plus de
`CHANGELOG.md`, `TODO.md` et `AGENTS.md`.

> ⚠️ **Règles strictes :**
> - Play Store refuse tout AAB avec un `versionCode` déjà enregistré ; après un upload en erreur,
>   vérifier Play Console avant de décider si le code est réutilisable
> - `versionCode` = entier **strictement supérieur au maximum Play**, jamais de réutilisation ;
>   un saut est permis si nécessaire pour éviter une collision
> - versionName = version lisible (ex: `5.13.0`) — ne doit **pas** inclure de suffixe (-ct, -fix)
> - Le tag git **peut** avoir un suffixe (ex: `v5.13.0-ct`) mais versionName reste propre

### Étape 2 — Commit + Tag

> Les commandes suivantes illustrent le workflow après autorisations. Ne pas les enchaîner ni les
> exécuter sur la seule base de ce document. Vérifier d'abord le diff et demander séparément
> l'autorisation de stage/commit, de push, de tag et de push du tag.

```bash
git add android/app/build.gradle
git commit -m "chore: bump versionCode XXX→YYY, versionName X.Y.Z"
git push origin main
git tag vX.Y.Z          # Format obligatoire : v{majeur}.{mineur}.{patch} ou v{x}.{y}.{z}-{suffix}
git push origin vX.Y.Z  # Ce push déclenche le CI
```

> ⚠️ **Pattern CI** : `.github/workflows/release.yml` se déclenche sur `git tag v*.*.*`
> Les suffixes sont autorisés : `v5.13.0-ct`, `v5.12.9-fix`, etc.
> Un tag sans `v` au début (**ex: `5.13.0`**) ne déclenche **PAS** le CI.

Le tag déclenche automatiquement `.github/workflows/release.yml`.

### Étape 3 — Attendre le CI

GitHub → Actions → "Build Android AAB" → vérifier que le run passe.

L'AAB signé est disponible dans : **GitHub → Releases → vX.Y.Z → app-release.aab**

### Étape 4 — Upload Play Console

1. [play.google.com/console](https://play.google.com/console) → SunTrail 3D
2. Selon la cible :
   - **Tests internes** → pour tester soi-même (immédiat)
   - **Tests fermés** → selon les exigences affichées par la Play Console pour ce compte
   - **Production** → seulement lorsque la Play Console et les validations du projet l'autorisent
3. Créer une release → Téléverser l'AAB → Notes de version → Examiner → Déployer


## Historique des versionCodes

L'historique complet des `versionCode` et de leur attribution Play est figé dans
[docs/archives/release-history.md](archives/release-history.md). Ne pas le dupliquer ici : la chronologie des
versions reste dans [CHANGELOG.md](../CHANGELOG.md).


## 📐 Conventions de nommage

| Concept | Format | Exemple | Règle |
|---|---|---|---|
| `versionCode` | Entier croissant | `520` | prochain entier supérieur au maximum Play au moment de l'upload |
| `versionName` | `X.Y.Z` | `5.13.0` | Version lisible, sans suffixe, visible dans l'app |
| Tag git | `vX.Y.Z` ou `vX.Y.Z-suffix` | `v5.13.0`, `v5.12.9-ct` | Doit commencer par `v` pour déclencher le CI |
| Branch | `main` | — | Toujours pusher sur main avant de tagger |

**Relation entre tag et versionCode :**
- Un même versionName peut avoir plusieurs tags si besoin (ex: bugfix mid-release)
- Mais chaque upload Play Console = nouveau versionCode, même si versionName reste identique
- Ex: `v5.12.9` (versionCode 518) et `v5.12.9-ct` (versionCode 519) ont le même versionName

**Tracks Play Console (noms français) :**
| Nom FR Play Console | Alias anglais | Usage |
|---|---|---|
| Tests internes | Internal Testing | Dev + proches ≤100, instantané |
| Tests fermés | Closed Testing / Alpha | Exigences et durée à vérifier dans la Play Console |
| Tests ouverts | Open Testing / Beta | Public avec lien |
| Production | Production | Tout le monde |

---

## 🔑 Secrets & Clés (jamais dans Git)

| Variable | Où | Usage |
|---|---|---|
| `VITE_MAPTILER_KEY` | `.env` + GitHub Secret | Tiles MapTiler bundlées |
| `VITE_REVENUECAT_KEY` | `.env` + GitHub Secret | IAP RevenueCat Android (`goog_`) |
| `KEYSTORE_BASE64` | GitHub Secret | Signature AAB |
| `STORE_PASSWORD` | GitHub Secret | Mot de passe keystore |
| `KEY_PASSWORD` | GitHub Secret | Mot de passe clé |
| `KEY_ALIAS` | GitHub Secret | `suntrail` |

**Fichiers locaux hors Git :**
- `android/suntrail.keystore` — sauvegarder hors repo (cloud chiffré)
- `android/keystore.properties` — contient les mots de passe en clair
- `.env` — contient toutes les clés API

---

## ⚙️ Build local (sans CI)

```bash
# 1. Build web
npm run build

# 2. Build Capacitor relatif, contrôle des assets et sync Android
npm run cap:sync

# 3. Build AAB signé depuis android/ (PowerShell)
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
.\gradlew.bat bundleRelease --no-daemon

# AAB généré dans :
# android/app/build/outputs/bundle/release/app-release.aab
```

---

## 🔗 RevenueCat — Configuration

| Paramètre | Valeur |
|---|---|
| Projet | SunTrail |
| App Android | `com.suntrail.threejs` |
| Entitlement | `SunTrail 3D Pro` |
| Offerings | monthly / yearly / lifetime |
| SDK key (Android) | `goog_...` dans `.env`/secret CI ; ne jamais la documenter en clair |
| Service Account JSON | À vérifier dans RevenueCat avant diagnostic d'achat/paiement |

---

## 📱 Tracks Play Store

| Track | Usage | Délai review |
|---|---|---|
| **Tests internes** | Petit groupe de validation | Vérifier la Play Console |
| **Tests fermés** | Groupe de test soumis aux règles du compte | Vérifier la Play Console |
| **Open Testing** | Bêta publique si disponible | Vérifier la Play Console |
| **Production** | Distribution publique | Vérifier la Play Console |

> Les critères d'accès et délais Play changent. L'état live de la Play Console fait foi ; ce
> document ne doit pas annoncer un nombre de testeurs, une durée ou un délai comme universel.

---

## ✅ Checklist avant chaque release production

- [ ] `versionCode` incrémenté dans `build.gradle`
- [ ] `npm run check` → TypeScript, format, lint et `check:docs` verts
- [ ] `npm test` → suite verte
- [ ] `npm run build` + `npm run check:bundle` → verts
- [ ] `npm run audit:i18n` → quatre locales alignées
- [ ] `npm run cap:sync` → assets relatifs et complets
- [ ] AAB buildé et signé par CI
- [ ] Testé sur Galaxy A53/S23 ou appareils représentatifs du risque
- [ ] Notes de version rédigées (FR + EN)
- [ ] `README.md`, `docs/FEATURES.md` et fiche Store à jour si la promesse change
- [ ] Screenshots à jour si nouvelles fonctions visuelles
- [ ] Autorisations externes demandées séparément
