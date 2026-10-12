"""Independent candidate content check plus immutable reference verification."""
from pathlib import Path
import json
import zipfile
import re
from package_apks import file_hash, digest

ROOT = Path(__file__).resolve().parent
PREVIOUS = ROOT.parent/'normal-rg8-android-prepared-2026-10-12'


def read(file):
    return json.loads(file.read_text())


def main():
    packaging = read(ROOT/'candidate/packaging.json')
    candidate = ROOT/packaging['file']
    assert file_hash(candidate) == packaging['sha256']
    old = read(PREVIOUS/'qualification-prepared.json')
    assert file_hash(PREVIOUS/old['reference']['file']) == old['reference']['sha256']
    assert file_hash(PREVIOUS/old['candidate']['file']) == old['candidate']['sha256']
    expected_native = read(PREVIOUS/'apk-verification.json')['nativePayloadHashes']
    web = read(ROOT/'candidate/web-manifest.json')
    old_web = read(PREVIOUS/'candidate/web-manifest.json')
    workers, three, bridge = {}, {}, []
    with zipfile.ZipFile(candidate) as archive:
        assert len(archive.namelist()) == len(set(archive.namelist()))
        actual_web = {name for name in archive.namelist() if name.startswith('assets/public/')}
        assert actual_web == {'assets/public/'+entry['file'] for entry in web} | {'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'}
        for name, expected in expected_native.items():
            with archive.open(name) as stream:
                assert digest(stream) == expected
        for entry in web:
            name = 'assets/public/'+entry['file']
            with archive.open(name) as stream:
                assert digest(stream) == entry['sha256']
            if re.search(r'(^|/)tileWorker-[^/]+\.js$', name):
                workers[name] = entry['sha256']
            if re.search(r'(^|/)three-[^/]+\.js$', name):
                three[name] = entry['sha256']
            if name.endswith('.js') and b'cleanupGuardRevision=2' in archive.read(name):
                bridge.append(name)
        info = archive.getinfo('assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles')
        assert info.file_size == 620200343 and info.compress_type == zipfile.ZIP_STORED
        with archive.open(info) as stream:
            assert digest(stream) == packaging['packSha256']
    old_workers = {entry['file']:entry['sha256'] for entry in old_web if re.search(r'(^|/)tileWorker-[^/]+\.js$', entry['file'])}
    old_three = [entry['sha256'] for entry in old_web if re.search(r'(^|/)three-[^/]+\.js$', entry['file'])]
    assert list(workers.values()) == list(old_workers.values()) and len(workers) == 1
    assert len(three) == 1 and list(three.values()) != old_three
    assert len(bridge) == 1
    result = {'nativePayloadsExact':len(expected_native), 'webFilesExact':len(web), 'workerUnchanged':True, 'threeUpdated':True, 'bridgeRevision':2,
              'referenceUnchanged':True,'priorCandidatePreserved':True,'candidate':packaging,'workers':workers,'three':three,'deviceAccess':False}
    assert not (ROOT/'independent-check.json').exists()
    (ROOT/'independent-check.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({key:result[key] for key in ['nativePayloadsExact','webFilesExact','workerUnchanged','threeUpdated','bridgeRevision','referenceUnchanged']}))


if __name__ == '__main__':
    main()
