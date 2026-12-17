import {
    existsSync,
    readFileSync,
    readdirSync,
    statSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FROZEN_DIRS = ['docs/archives', 'docs/reports', 'docs/research'];

// Fichiers racine suivis comme documentation active. CHANGELOG est un journal
// chronologique : il ne porte pas d'en-tête de revue mais reste indexé.
const ROOT_DOCS = [
    'README.md',
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'TODO.md',
    'ROADMAP.md',
    'CHANGELOG.md',
];
const HEADER_EXEMPT = new Set(['CHANGELOG.md']);

// Seuls les points d'entrée et les pointeurs d'historique explicites peuvent
// lier une archive figée. Les contrats actifs ne doivent pas s'y appuyer.
const ARCHIVE_LINK_ALLOWED = new Set([
    'AGENTS.md',
    'README.md',
    'TODO.md',
    'ROADMAP.md',
    'CHANGELOG.md',
    'docs/README.md',
    'docs/RELEASE.md',
    'docs/plans/README.md',
]);

// Les deux seuls plans encore actifs portent leur date d'ouverture dans leur
// nom (décision du 2026-12-17). Tout autre document actif daté est refusé.
const DATED_FILE_EXCEPTIONS = new Set([
    'docs/plans/CESIUMJS_LAB_PLAN_2026-09-30.md',
    'docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md',
]);

const MAX_BYTES = {
    'TODO.md': 6000,
    'ROADMAP.md': 8000,
    'AGENTS.md': 16000,
    'CLAUDE.md': 1500,
    'GEMINI.md': 1500,
};

function toPosix(path) {
    return path.replaceAll('\\', '/');
}

function walk(directory, output = []) {
    if (!existsSync(directory)) return output;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) walk(path, output);
        else output.push(path);
    }
    return output;
}

function isFrozen(relPath) {
    return FROZEN_DIRS.some(
        (dir) => relPath === dir || relPath.startsWith(`${dir}/`)
    );
}

function collectActiveDocs() {
    const docs = [];
    for (const name of ROOT_DOCS) {
        if (existsSync(join(ROOT, name))) docs.push(name);
    }
    const docsDir = join(ROOT, 'docs');
    if (existsSync(docsDir)) {
        for (const entry of readdirSync(docsDir, { withFileTypes: true })) {
            const path = join(docsDir, entry.name);
            if (entry.isDirectory()) {
                const files = walk(path).map((file) => toPosix(relative(ROOT, file)));
                for (const file of files) {
                    if (file.endsWith('.md') && !isFrozen(file)) docs.push(file);
                }
            } else if (entry.name.endsWith('.md')) {
                docs.push(`docs/${entry.name}`);
            }
        }
    }
    return [...new Set(docs)].sort();
}

function stripCode(markdown) {
    const lines = markdown.split(/\r?\n/);
    let inFence = false;
    const kept = [];
    for (const line of lines) {
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence;
            continue;
        }
        kept.push(inFence ? '' : line.replace(/`[^`]*`/g, ''));
    }
    return kept.join('\n');
}

function extractLinks(markdown) {
    const text = stripCode(markdown);
    const links = [];
    const pattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    for (const match of text.matchAll(pattern)) {
        links.push(match[1].replace(/^<|>$/g, ''));
    }
    return links;
}

function isExternal(target) {
    return /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(target) ||
        /^(?:mailto|tel):/i.test(target) ||
        target.startsWith('#');
}

const failures = [];
const fail = (message) => failures.push(message);

const activeDocs = collectActiveDocs();
const activeSet = new Set(activeDocs);

// 1. En-têtes, taille et encodage des documents actifs.
for (const doc of activeDocs) {
    const fullPath = join(ROOT, doc);
    const bytes = readFileSync(fullPath);
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
        fail(`${doc}: BOM UTF-8 interdit`);
    }
    const content = bytes.toString('utf8');
    if (!HEADER_EXEMPT.has(doc)) {
        const head = content.slice(0, 600);
        if (!/Statut\s*:\s*actif\b/.test(head)) {
            fail(`${doc}: en-tête « Statut : actif » manquant`);
        }
        if (!/Dernière revue\s*:\s*\d{4}-\d{2}-\d{2}/.test(head)) {
            fail(`${doc}: en-tête « Dernière revue : AAAA-MM-JJ » manquant`);
        }
    }
    const limit = MAX_BYTES[doc];
    if (limit && bytes.length > limit) {
        fail(`${doc}: ${bytes.length} octets dépasse le budget de ${limit} octets`);
    }
}

// 1bis. Cohérence de version : AGENTS.md est la ligne d'état de référence.
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const gradle = readFileSync(join(ROOT, 'android/app/build.gradle'), 'utf8');
const gradleVersionName = gradle.match(/versionName\s+"([^"]+)"/)?.[1];
const gradleVersionCode = gradle.match(/versionCode\s+(\d+)/)?.[1];
if (gradleVersionName !== pkg.version) {
    fail(
        `android/app/build.gradle: versionName ${gradleVersionName} ≠ package.json ${pkg.version}`
    );
}
const agentsContent = existsSync(join(ROOT, 'AGENTS.md'))
    ? readFileSync(join(ROOT, 'AGENTS.md'), 'utf8')
    : '';
const agentsVersion = agentsContent.match(
    /Version source\s*:\s*`([^`]+)`\s*\/\s*Android\s*`(\d+)`/
);
if (!agentsVersion) {
    fail('AGENTS.md: ligne « Version source : `x.y.z` / Android `code` » introuvable');
} else {
    if (agentsVersion[1] !== pkg.version) {
        fail(`AGENTS.md: version source ${agentsVersion[1]} ≠ package.json ${pkg.version}`);
    }
    if (agentsVersion[2] !== gradleVersionCode) {
        fail(
            `AGENTS.md: versionCode Android ${agentsVersion[2]} ≠ android/app/build.gradle ${gradleVersionCode}`
        );
    }
}
for (const pointer of ['CLAUDE.md', 'GEMINI.md']) {
    const pointerPath = join(ROOT, pointer);
    if (!existsSync(pointerPath)) continue;
    if (!/^\s*@AGENTS\.md\s*$/m.test(readFileSync(pointerPath, 'utf8'))) {
        fail(`${pointer}: import \`@AGENTS.md\` manquant`);
    }
}

// 2. Liens relatifs des documents actifs.
const linkGraph = new Map();
for (const doc of activeDocs) {
    const fullPath = join(ROOT, doc);
    const content = readFileSync(fullPath, 'utf8');
    const targets = new Set();
    for (const rawTarget of extractLinks(content)) {
        if (isExternal(rawTarget)) continue;
        let target = rawTarget.split('#')[0].split('?')[0];
        if (!target) continue;
        try {
            target = decodeURIComponent(target);
        } catch {
            fail(`${doc}: lien relatif mal encodé « ${rawTarget} »`);
            continue;
        }
        const resolved = resolve(dirname(fullPath), target);
        const rel = toPosix(relative(ROOT, resolved));
        if (!existsSync(resolved)) {
            fail(`${doc}: lien relatif cassé « ${rawTarget} »`);
            continue;
        }
        if (rel.startsWith('docs/archives') && !ARCHIVE_LINK_ALLOWED.has(doc)) {
            fail(`${doc}: référence à une archive figée interdite (« ${rawTarget} »)`);
        }
        if (statSync(resolved).isFile()) targets.add(rel);
        else {
            // Un lien vers un dossier (ex. archives/) n'est pas une dépendance
            // de couverture, seulement une navigation valide.
        }
    }
    linkGraph.set(doc, targets);
}

// 3. Couverture : chaque document actif sous docs/ doit être atteignable depuis
// docs/README.md par les liens des seuls documents actifs.
const entry = 'docs/README.md';
const seen = new Set([entry]);
const queue = [entry];
while (queue.length) {
    const current = queue.shift();
    for (const target of linkGraph.get(current) ?? []) {
        if (!activeSet.has(target) || seen.has(target)) continue;
        seen.add(target);
        queue.push(target);
    }
}
for (const doc of activeDocs) {
    if (doc.startsWith('docs/') && doc !== entry && !seen.has(doc)) {
        fail(`${doc}: non référencé (directement ou via index) depuis docs/README.md`);
    }
}

// 4. Fichiers datés hors zones figées.
for (const doc of activeDocs) {
    if (/\d{4}-\d{2}-\d{2}/.test(doc) && !DATED_FILE_EXCEPTIONS.has(doc)) {
        fail(`${doc}: fichier daté actif hors docs/reports/ ou docs/archives/`);
    }
}

// 5. Preuves volumineuses et dossiers d'expérience interdits.
for (const forbiddenDir of ['docs/research/experiments', 'docs/research/fixtures']) {
    const fullPath = join(ROOT, forbiddenDir);
    if (existsSync(fullPath) && walk(fullPath).length > 0) {
        fail(`${forbiddenDir}/: preuves locales présentes dans l'arbre de travail`);
    }
}
const docsFiles = walk(join(ROOT, 'docs')).map((file) => toPosix(relative(ROOT, file)));
for (const file of docsFiles) {
    if (extname(file).toLowerCase() === '.gz') {
        fail(`${file}: preuve compressée interdite dans docs/ (historique git uniquement)`);
    }
    if (file.startsWith('docs/research/experiments/') || file.startsWith('docs/research/fixtures/')) {
        fail(`${file}: fichier d'expérience/fixture interdit`);
    }
}
const gitignore = readFileSync(join(ROOT, '.gitignore'), 'utf8');
for (const entry of ['docs/research/experiments/', 'docs/research/fixtures/']) {
    if (!gitignore.split(/\r?\n/).includes(entry)) {
        fail(`.gitignore: entrée manquante « ${entry} »`);
    }
}

if (failures.length) {
    console.error(`check:docs a échoué (${failures.length} problème(s)) :`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
}

console.log(
    `check:docs ok — ${activeDocs.length} documents actifs, ${seen.size} liés depuis docs/README.md.`
);
