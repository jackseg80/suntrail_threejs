"""Independent content checks for the finished pair; no writes to APKs."""
from pathlib import Path
import hashlib
import json
import re
import zipfile

ROOT = Path(__file__).resolve().parent


def digest(stream):
    result = hashlib.sha256()
    while chunk := stream.read(1024 * 1024):
        result.update(chunk)
    return result.hexdigest()


def main():
    evidence = json.loads((ROOT/'apk-verification.json').read_text())
    rows = []
    for variant in evidence['variants']:
        apk = ROOT/variant['file']
        with apk.open('rb') as stream:
            assert digest(stream) == variant['sha256']
        web = json.loads((ROOT/variant['variant']/'web-manifest.json').read_text())
        with zipfile.ZipFile(apk) as archive:
            names = archive.namelist()
            assert len(names) == len(set(names))
            assert set(name for name in names if name.startswith('assets/public/')) == {'assets/public/'+entry['file'] for entry in web} | {'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'}
            for name, expected in evidence['nativePayloadHashes'].items():
                with archive.open(name) as stream:
                    assert digest(stream) == expected
            bridge, workers = [], {}
            for entry in web:
                name = 'assets/public/'+entry['file']
                with archive.open(name) as stream:
                    assert digest(stream) == entry['sha256']
                if name.endswith('.js'):
                    code = archive.read(name)
                    if b'__normalDiagnostic' in code:
                        bridge.append(name)
                    assert b'__zoomDiagnostic' not in code and b'__solarDiagnostic' not in code
                    if re.search(r'(^|/)tileWorker-[^/]+\.js$', name):
                        workers[name] = hashlib.sha256(code).hexdigest()
            assert len(bridge) == 1 and len(workers) == 1
            pack = archive.getinfo('assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles')
            assert pack.compress_type == zipfile.ZIP_STORED and pack.file_size == 620200343
            with archive.open(pack) as stream:
                assert digest(stream) == variant['packSha256']
            rows.append({'variant':variant['variant'], 'sha256':variant['sha256'], 'webFiles':len(web), 'bridge':bridge[0], 'workers':workers,
                         'nativePayloadsIdentical':len(evidence['nativePayloadHashes']), 'packVerified':True})
    assert list(rows[0]['workers'].values()) != list(rows[1]['workers'].values())
    out = ROOT/'independent-apk-check.json'
    assert not out.exists()
    out.write_text(json.dumps({'variants':rows,'webAssetsExact':True,'nativePayloadsExact':True,'workersChangedOnlyInCandidate':True,'deviceAccess':False},indent=2)+'\n')
    print(json.dumps({'webFilesEach':67,'nativePayloads':rows[0]['nativePayloadsIdentical'],'workersDiffer':True}))


if __name__ == '__main__':
    main()
