import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ts from 'typescript';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs';
const root =
    main + '/outputs/progressive-terrain/normal-settings-local-2026-10-16';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (name, data) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
const before = snapshots();
assert.equal(before[0].head, '1a8a54481ae71b837dd4ae63655bab4aa6791f3f');
assert(before.every((r) => !r.index));
if (fs.existsSync(root + '/preservation-before.json'))
    assert.deepEqual(
        JSON.parse(fs.readFileSync(root + '/preservation-before.json')),
        before
    );
else save('preservation-before', before);
const pins = [];
function source(file) {
    const bytes = fs.readFileSync(main + '/' + file);
    pins.push({ file, sha256: sha(bytes) });
    return ts.createSourceFile(
        file,
        bytes.toString(),
        ts.ScriptTarget.Latest,
        true
    );
}
function variable(tree, name) {
    let found;
    function walk(node) {
        if (ts.isVariableDeclaration(node) && node.name.getText(tree) === name)
            found = node.initializer;
        ts.forEachChild(node, walk);
    }
    walk(tree);
    assert(found, name);
    return found;
}
function literal(node) {
    if (ts.isAsExpression(node)) return literal(node.expression);
    if (ts.isStringLiteral(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isObjectLiteralExpression(node))
        return Object.fromEntries(
            node.properties.map((p) => {
                assert(
                    ts.isPropertyAssignment(p) &&
                        (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))
                );
                return [p.name.text, literal(p.initializer)];
            })
        );
    throw Error('Unsupported nonliteral profile declaration');
}
const state = source('src/modules/state.ts'),
    storage = source('src/constants/storage.ts');
const version = literal(variable(state, 'CURRENT_SETTINGS_VERSION'));
const presets = variable(state, 'PRESETS');
assert(ts.isObjectLiteralExpression(presets));
const balancedDeclaration = presets.properties.find(
    (p) => ts.isPropertyAssignment(p) && p.name.getText(state) === 'balanced'
);
assert(balancedDeclaration);
const balanced = literal(balancedDeclaration.initializer);
const storageKey = literal(variable(storage, 'STORAGE_KEYS')).SETTINGS;
assert.equal(storageKey, 'suntrail_settings');
assert.equal(version, '5.10.0');
assert.equal(balanced.RESOLUTION, 64);
assert.equal(balanced.RANGE, 5);
save('profile-contract', {
    schema: 1,
    storageKey,
    settingsVersion: version,
    preset: 'balanced',
    source: 'swisstopo',
    lat: 46.64177,
    lon: 8.02655,
    zoom: 14,
    balanced,
    sourcePins: pins,
});
const previous =
    main +
    '/outputs/progressive-terrain/normal-render-hooks-wiring-local-2026-10-16';
const review = JSON.parse(fs.readFileSync(previous + '/review.json'));
assert(Object.values(review.checks).every((v) => v === true));
const builds = [];
for (const variant of ['reference', 'candidate']) {
    const dir = previous + '/qualified-web-' + variant;
    const bytes = fs.readFileSync(dir + '/manifest.json'),
        manifest = JSON.parse(bytes);
    for (const p of manifest.files)
        assert.equal(sha(fs.readFileSync(dir + '/dist/' + p.file)), p.sha256);
    for (const p of manifest.sourcePins)
        assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256);
    builds.push({
        variant,
        directory: dir,
        manifestSHA256: sha(bytes),
        files: manifest.files.length,
    });
}
save('reused-builds', { builds, rebuild: false, APKCreated: false });
console.log(
    JSON.stringify({
        workspaces: before.length,
        schemaExtractedFromSource: true,
        existingWebBuildsVerified: builds.length,
    })
);
