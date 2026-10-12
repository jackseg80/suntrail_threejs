import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { root, read, hash } from './device.mjs';
const main = 'D:/Python/suntrail_threejs',
    attempt = root + '/attempt-3';
const readAt = (file) => JSON.parse(fs.readFileSync(file));
const digest = (b) => crypto.createHash('sha256').update(b).digest('hex');
if (process.argv[2] === 'analyze') {
    const execution = readAt(attempt + '/execution.json'),
        restoration = readAt(attempt + '/restoration-checks.json');
    assert(
        execution.completed &&
            execution.results.length === 2 &&
            execution.failures.length === 0
    );
    assert(Object.values(restoration.checks).every(Boolean));
    const a = readAt(attempt + '/reference-physical.json'),
        b = readAt(attempt + '/candidate-physical.json'),
        lookup = new Map(a.map((t) => [t.key, t]));
    const common = b.filter((t) => lookup.has(t.key));
    assert(common.length > 0);
    assert(
        common.every(
            (t) => lookup.get(t.key).elevationSha256 === t.elevationSha256
        )
    );
    assert(a.some((t) => t.visible && t.shaderBound));
    assert(b.some((t) => t.visible && t.shaderBound));
    assert(
        b.every(
            (t) =>
                t.normal.data &&
                t.normal.format === 1030 &&
                t.normal.bytes === t.normal.width * t.normal.height * 2
        )
    );
    assert(a.every((t) => !t.normal.data));
    const aj = readAt(attempt + '/reference-delete-journal.json'),
        bj = readAt(attempt + '/candidate-delete-journal.json');
    assert.equal(bj.length, 0);
    assert.equal(aj.length, 128);
    assert(aj.every((e) => e.before === 0 && e.after === 1282));
    const observations = [];
    const visit = (v) => {
        if (v && typeof v === 'object') {
            if (v.normal?.observerMs !== undefined)
                observations.push(v.normal.observerMs);
            for (const x of Object.values(v)) visit(x);
        }
    };
    for (const file of fs
        .readdirSync(attempt)
        .filter((f) => f.endsWith('.json') && !f.includes('private')))
        visit(readAt(attempt + '/' + file));
    assert(observations.length > 10);
    assert(Math.max(...observations) <= 5);
    const restored = Object.fromEntries(
        ['reference', 'candidate'].map((v) => [
            v,
            readAt(attempt + '/' + v + '-restored-progress.json'),
        ])
    );
    for (const v of Object.values(restored)) {
        assert(v.after.frame > v.before.frame);
        assert.equal(v.before.timeOrigin, v.after.timeOrigin);
    }
    const result = {
        at: new Date().toISOString(),
        functionalAdmission: true,
        matchedPerformanceStarts: false,
        sharedPhysicalTiles: common.length,
        sharedElevationHashesExact: true,
        actualVisibleShaderBindings: {
            reference: a.filter((t) => t.visible && t.shaderBound).length,
            candidate: b.filter((t) => t.visible && t.shaderBound).length,
        },
        textureContract: {
            reference: 'ImageBitmap texture',
            candidate: 'RG DataTexture; 2 bytes per texel',
            gpuDriverAllocationMeasured: false,
        },
        cleanupErrors: {
            referenceAtLeast: aj.length,
            referenceJournalCap: 128,
            referenceGLError: 1282,
            candidate: bj.length,
        },
        observerMaxMs: Math.max(...observations),
        restoration: restoration.checks,
        restoredFrames: restored,
        presentationMeasured: false,
        pssMeasured: false,
        energyMeasured: false,
        nativePerformanceQualified: false,
    };
    fs.writeFileSync(
        root + '/analysis.json',
        JSON.stringify(result, null, 2) + '\n',
        { flag: 'wx' }
    );
    console.log(JSON.stringify({ ...result, restoredFrames: undefined }));
}
if (process.argv[2] === 'quality') {
    const files = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    fs.mkdirSync(root + '/executed-sources', { recursive: true });
    for (const file of files)
        if (!fs.existsSync(root + '/executed-sources/' + file))
            fs.copyFileSync(
                root + '/' + file,
                root + '/executed-sources/' + file,
                fs.constants.COPYFILE_EXCL
            );
    const prettier = await import('prettier'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    for (const file of files) {
        const source = fs.readFileSync(root + '/' + file, 'utf8');
        fs.writeFileSync(
            root + '/' + file,
            await prettier.format(source, {
                ...config,
                filepath: root + '/' + file,
            })
        );
    }
    const output = execFileSync(
        process.execPath,
        [
            main + '/node_modules/eslint/bin/eslint.js',
            '--config',
            root + '/eslint.config.mjs',
            ...files.map((f) => root + '/' + f),
        ],
        {
            encoding: 'utf8',
            cwd: root,
            windowsHide: true,
            maxBuffer: 1024 * 1024,
        }
    );
    for (const file of files)
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            cwd: root,
            windowsHide: true,
        });
    const esbuild = await import('esbuild');
    for (const file of files.filter((f) => f !== 'finish.mjs')) {
        const options = { minify: true, format: 'esm', target: 'es2022' };
        const original = await esbuild.transform(
            fs.readFileSync(root + '/executed-sources/' + file, 'utf8'),
            options
        );
        const current = await esbuild.transform(
            fs.readFileSync(root + '/' + file, 'utf8'),
            options
        );
        assert.equal(
            current.code,
            original.code,
            'Runtime semantic change after device checks: ' + file
        );
    }
    fs.writeFileSync(
        root + '/quality.json',
        JSON.stringify(
            {
                at: new Date().toISOString(),
                files,
                prettier: true,
                eslint: true,
                syntax: true,
                output,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    console.log('Scoped quality checks passed.');
}
if (process.argv[2] === 'archive') {
    assert(read('analysis').functionalAdmission);
    assert(read('quality').eslint);
    const destination =
        main + '/docs/research/experiments/normal-rg8-a53-admission-2026-10-12';
    assert(!fs.existsSync(destination));
    fs.mkdirSync(destination, { recursive: true });
    const rows = [],
        retained = [];
    function walk(dir, relative = '') {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const rel = relative + entry.name,
                file = dir + '/' + entry.name;
            if (entry.isDirectory()) {
                walk(file, rel + '/');
                continue;
            }
            if (
                rel.includes('private') ||
                rel.endsWith('.apk') ||
                rel.startsWith('archive-')
            )
                continue;
            const raw = fs.readFileSync(file);
            if (rel.endsWith('.png')) {
                retained.push({
                    file: rel,
                    bytes: raw.length,
                    sha256: digest(raw),
                    retainedInOutputs: true,
                });
                continue;
            }
            if (!/\.(json|mjs|md)$/.test(rel)) continue;
            const compressed = rel.endsWith('.json'),
                target = destination + '/' + rel + (compressed ? '.gz' : '');
            fs.mkdirSync(path.dirname(target), { recursive: true });
            const stored = compressed
                ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                : raw;
            fs.writeFileSync(target, stored, { flag: 'wx' });
            assert.equal(
                digest(compressed ? zlib.gunzipSync(stored) : stored),
                digest(raw)
            );
            rows.push({
                file: path.relative(destination, target).replaceAll('\\', '/'),
                bytes: stored.length,
                sha256: digest(stored),
                rawBytes: raw.length,
                rawSHA256: digest(raw),
            });
        }
    }
    walk(root);
    fs.writeFileSync(
        destination + '/manifest.json',
        JSON.stringify(
            {
                at: new Date().toISOString(),
                files: rows,
                retainedImages: retained,
                privateBackupsExcluded: true,
                apkBinariesExcluded: true,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    fs.writeFileSync(
        root + '/archive-receipt.json',
        JSON.stringify(
            {
                destination,
                files: rows.length,
                bytes: rows.reduce((n, r) => n + r.bytes, 0),
                retainedImages: retained.length,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    console.log(
        JSON.stringify({
            archived: rows.length,
            bytes: rows.reduce((n, r) => n + r.bytes, 0),
            imagesKeptOutsideGit: retained.length,
        })
    );
}
if (process.argv[2] === 'verify-artifacts') {
    for (const p of Object.values(read('preflight').artifacts))
        assert.equal(await hash(p.file), p.sha256);
    assert.equal(
        await hash(read('preflight').incoming),
        read('preflight').before['com.suntrail.threejs.diagnostic'].sha256
    );
    console.log('Three APK identities reverified without copying.');
}
