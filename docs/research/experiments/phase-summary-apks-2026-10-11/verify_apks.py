"""Independent paired APK qualification. Read-only; no device access."""
from pathlib import Path
import hashlib, json, os, re, subprocess, xml.etree.ElementTree as ET, zipfile
ROOT = Path(__file__).resolve().parent
MAIN = Path('D:/Python/suntrail_threejs')
PACK_ENTRY = 'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'
PACK_HASH = 'ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b'
CERT = 'b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914'
def digest(stream):
    h = hashlib.sha256()
    while chunk := stream.read(1024 * 1024): h.update(chunk)
    return h.hexdigest()
def file_hash(p):
    with Path(p).open('rb') as stream: return digest(stream)
def read(p): return json.loads(p.read_text(encoding='utf-8'))
sdk = Path('C:/Users/jacks/AppData/Local/Android/Sdk/build-tools/36.0.0')
env = dict(os.environ, JAVA_HOME='C:/Program Files/Android/Android Studio/jbr')
out = ROOT / 'apk-verification.json'
assert not out.exists(), 'Preserve completed qualification'
old = MAIN / 'outputs/progressive-terrain/loading-zoom-in-continuity-android-prepared-2026-10-10/suntrail-zoom-zoom2d-diagnostic.apk'
assert file_hash(old) == 'ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88'
def code_hashes(archive):
    native, workers = {}, {}
    for name in archive.namelist():
        if re.fullmatch(r'classes\d*\.dex', name) or name.startswith('lib/') and name.endswith('.so'):
            with archive.open(name) as stream: native[name] = digest(stream)
        if re.search(r'(^|/)tileWorker-[^/]+\.js$', name):
            with archive.open(name) as stream: workers[name.removeprefix('assets/public/')] = digest(stream)
    return native, workers
with zipfile.ZipFile(old) as z: old_native, old_workers = code_hashes(z)
variants, sources = [], {}
for variant in ['reference', 'candidate']:
    root = ROOT / variant
    policy, packaging = read(root / 'build-policy.json'), read(root / 'packaging.json')
    apk = root / packaging['file']
    assert packaging['complete'] and not packaging['installed'] and file_hash(apk) == packaging['sha256']
    signature = subprocess.check_output(['cmd.exe', '/d', '/s', '/c', str(sdk / 'apksigner.bat'), 'verify', '--verbose', '--print-certs', str(apk)], env=env, text=True)
    assert re.search(r'Signer #1 certificate SHA-256 digest: ([0-9a-f]+)', signature).group(1) == CERT
    subprocess.check_call([str(sdk / 'zipalign.exe'), '-c', '-P', '16', '4', str(apk)], stdout=subprocess.DEVNULL)
    badging = subprocess.check_output([str(sdk / 'aapt.exe'), 'dump', 'badging', str(apk)], text=True)
    package = next(line for line in badging.splitlines() if line.startswith('package:'))
    assert "name='com.suntrail.threejs.diagnostic'" in package and "versionCode='920'" in package and "versionName='5.92.2-diagnostic'" in package
    assert 'SunTrail Diagnostic' in badging
    bridges, compact = [], []
    web = read(root / 'web-manifest.json')
    with zipfile.ZipFile(apk) as z:
        names = z.namelist()
        assert len(names) == len(set(names)) and [n for n in names if n.endswith('.pmtiles')] == [PACK_ENTRY]
        info = z.getinfo(PACK_ENTRY)
        assert info.file_size == 620200343 and info.compress_type == zipfile.ZIP_STORED
        with z.open(PACK_ENTRY) as stream: assert digest(stream) == PACK_HASH
        for entry in web:
            name = 'assets/public/' + entry['file']
            assert z.getinfo(name).file_size == entry['bytes']
            with z.open(name) as stream: assert digest(stream) == entry['sha256'], name
            if name.endswith('.js'):
                code = z.read(name)
                assert b'__solarDiagnostic' not in code
                if b'__zoomDiagnostic' in code: bridges.append(name)
                if b'phaseSummary:' in code: compact.append(name)
        native, workers = code_hashes(z)
        assert native == old_native and workers == old_workers
        assert json.loads(z.read('assets/capacitor.config.json'))['server']['appStartPath'] == '/app.html'
    # Vite splits the terrain bridge and the diagnostic API into separate chunks.
    assert len(bridges) == len(compact) == 1
    source = {e['file']: e['sha256'] for e in read(root / 'source-manifest.json')}
    for name, expected in source.items(): assert file_hash(root / 'source' / name) == expected
    baseline = {e['file']: e['sha256'] for e in policy['copiedFiles'] if e['file'].startswith('src/')}
    delta = sorted(f for f in baseline if source[f] != baseline[f])
    expected_delta = ['src/modules/tileDiagnostics.ts'] + (['src/modules/terrain.ts'] if variant == 'candidate' else [])
    assert delta == sorted(expected_delta)
    expected_new = ['src/modules/tileDiagnosticPhases.ts', 'src/modules/tileDiagnosticPhases.test.ts', 'src/modules/tileDiagnosticPhaseApi.test.ts']
    if variant == 'candidate': expected_new.append('src/modules/terrain.modeContinuity.test.ts')
    assert sorted(source.keys() - baseline.keys()) == sorted(expected_new)
    assert source['src/modules/tileCache.ts'] == file_hash(MAIN / 'src/modules/tileCache.ts')
    tests = read(root / 'tests.json')
    assert tests['numFailedTests'] == 0 and tests['numPassedTests'] == (2026 if variant == 'reference' else 2045)
    native_tests = []
    for p in (root / 'source/android/app/build/test-results/testDebugUnitTest').glob('TEST-*.xml'):
        suite = ET.parse(p).getroot()
        native_tests.append({'file': p.name, 'tests': int(suite.attrib['tests']), 'failures': int(suite.attrib['failures']), 'errors': int(suite.attrib['errors'])})
    assert sum(t['tests'] for t in native_tests) == 10 and all(t['failures'] == t['errors'] == 0 for t in native_tests)
    stages = read(root / 'stages.json')
    assert all(s['code'] == 0 for s in stages if s['label'] not in ['check', 'tests-first-attempt'])
    assert any(s['label'] == 'tests' and s['code'] == 0 for s in stages)
    assert all(s['code'] == 0 for s in packaging['stages'])
    sources[variant] = source
    variants.append({'variant': variant, 'file': variant + '/' + apk.name, 'sha256': file_hash(apk), 'bytes': apk.stat().st_size,
        'compactApi': True, 'compactBundle': compact[0], 'bridgeBundle': bridges[0], 'webFilesVerified': len(web), 'sourceDelta': delta,
        'testsPassed': tests['numPassedTests'], 'nativeTests': native_tests, 'certificateSha256': CERT, 'nativeCodeHashes': native, 'workers': workers})
delta = sorted(f for f in sources['reference'] if sources['candidate'][f] != sources['reference'][f])
assert delta == ['src/modules/terrain.ts']
assert sorted(sources['candidate'].keys() - sources['reference'].keys()) == ['src/modules/terrain.modeContinuity.test.ts']
result = {'at': __import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat(),
    'checks': dict.fromkeys(['correctPackageVersionAndName', 'matchingSignerAndAlignment', 'sameSingleCanonicalPack', 'allBuiltWebFilesExact',
    'sameNativeCodeAsExistingReference', 'sameWorkersAsExistingReference', 'bothCompactApisIncluded', 'realCachePreserved',
    'onlyContinuityDeltaBetweenVariants', 'allRegressionTestsPassed', 'nativeBuildLintTenTestsEachPassed', 'packagingTestsPassed'], True),
    'variants': variants, 'pairedSourceDelta': delta, 'deviceAccess': False, 'installed': False, 'devicePerformanceQualified': False}
out.write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'checks': result['checks'], 'variants': [{k: v[k] for k in ['variant', 'file', 'bytes', 'sha256', 'testsPassed']} for v in variants]}))
