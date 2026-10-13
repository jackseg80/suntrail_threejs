"""Reuse a pinned Diagnostic native shell, stream one pack, replace all web assets."""
from pathlib import Path
import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent
MAIN = Path('D:/Python/suntrail_threejs')
DONOR_ROOT = MAIN / 'outputs/progressive-terrain/loading-phase-summary-android-prepared-2026-10-11'
PACK_ENTRY = 'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'
SDK = Path('C:/Users/jacks/AppData/Local/Android/Sdk/build-tools/36.0.0')
ENV = dict(os.environ, JAVA_HOME='C:/Program Files/Android/Android Studio/jbr')


def digest(stream):
    result = hashlib.sha256()
    while chunk := stream.read(1024 * 1024):
        result.update(chunk)
    return result.hexdigest()


def file_hash(file):
    with file.open('rb') as stream:
        return digest(stream)


def read(file):
    return json.loads(file.read_text(encoding='utf-8'))


def command(root, name, args):
    result = subprocess.run(args, env=ENV, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    (root / (name + '.log')).write_text(result.stdout, encoding='utf-8')
    assert result.returncode == 0, name + ' failed; log retained'
    return result.stdout


def copy_native_payload(original, output, native_payloads):
    for entry in original.infolist():
        if entry.filename in native_payloads:
            # ZipFile.writestr mutates ZipInfo.header_offset. Keep the donor's
            # lookup entries intact for the second variant's read operations.
            output.writestr(copy.copy(entry), original.read(entry))


def main():
    q = read(DONOR_ROOT / 'qualification-prepared.json')
    evidence = q['reference']
    donor = DONOR_ROOT / evidence['file']
    assert file_hash(donor) == evidence['sha256']
    packaging_file = DONOR_ROOT / 'reference/packaging.json'
    packaging_pin = next(pin for pin in q['dependencies'] if pin['file'] == 'reference/packaging.json')
    assert file_hash(packaging_file) == packaging_pin['sha256']
    pack_hash = read(packaging_file)['packSha256']
    pack = MAIN / 'public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'
    assert pack.stat().st_size == 620200343 and file_hash(pack) == pack_hash
    reuse = read(ROOT / 'native-source-reuse.json')
    for pin in reuse['verifiedSourcePins']:
        assert file_hash(MAIN / pin['file']) == pin['sha256']
    with zipfile.ZipFile(donor) as original:
        assert len(original.namelist()) == len(set(original.namelist()))
        native_payloads = {}
        for entry in original.infolist():
            if entry.filename.startswith('assets/public/') or re.fullmatch(r'META-INF/(?:MANIFEST\.MF|[^/]+\.(?:SF|RSA|DSA|EC))', entry.filename, re.I):
                continue
            assert not entry.filename.startswith('/') and '..' not in Path(entry.filename).parts
            with original.open(entry) as stream:
                native_payloads[entry.filename] = digest(stream)
        variants = []
        for variant in ['reference', 'candidate']:
            root = ROOT / variant
            manifest = read(root / 'web-manifest.json')
            unsigned, aligned = root / 'unsigned.apk', root / 'aligned.apk'
            final = root / ('suntrail-normal-raw-capture-' + variant + '-diagnostic.apk')
            if variant == 'reference' and '--resume-candidate' in sys.argv:
                previous = read(root / 'packaging.json')
                assert file_hash(final) == previous['sha256']
                assert previous['certificateSha256'] == evidence['certificateSha256']
                assert previous['packSha256'] == pack_hash
                variants.append(previous)
                continue
            assert all(not file.exists() for file in [unsigned, aligned, final])
            assert shutil.disk_usage(ROOT).free > 4 * 1024**3
            with zipfile.ZipFile(unsigned, 'x', allowZip64=True) as output:
                copy_native_payload(original, output, native_payloads)
                for entry in manifest:
                    source = root / 'dist' / entry['file']
                    assert file_hash(source) == entry['sha256']
                    output.write(source, 'assets/public/' + entry['file'], compress_type=zipfile.ZIP_DEFLATED)
                output.write(pack, PACK_ENTRY, compress_type=zipfile.ZIP_STORED)
            command(root, 'zipalign', [str(SDK/'zipalign.exe'), '-P', '16', '4', str(unsigned), str(aligned)])
            command(root, 'sign', ['cmd.exe', '/d', '/s', '/c', str(SDK/'apksigner.bat'), 'sign', '--ks', 'C:/Users/jacks/.android/debug.keystore', '--ks-key-alias', 'androiddebugkey', '--ks-pass', 'pass:android', '--key-pass', 'pass:android', '--out', str(final), str(aligned)])
            signature = command(root, 'signature-verify', ['cmd.exe', '/d', '/s', '/c', str(SDK/'apksigner.bat'), 'verify', '--verbose', '--print-certs', str(final)])
            certificate = re.search(r'Signer #1 certificate SHA-256 digest: ([0-9a-f]+)', signature).group(1)
            assert certificate == evidence['certificateSha256']
            command(root, 'alignment-verify', [str(SDK/'zipalign.exe'), '-c', '-P', '16', '4', str(final)])
            badging = command(root, 'manifest-verify', [str(SDK/'aapt.exe'), 'dump', 'badging', str(final)])
            assert "name='com.suntrail.threejs.diagnostic'" in badging and "versionCode='920'" in badging and "versionName='5.92.2-diagnostic'" in badging
            assert 'SunTrail Diagnostic' in badging
            with zipfile.ZipFile(final) as archive:
                names = archive.namelist()
                assert len(names) == len(set(names))
                expected_names = set(native_payloads) | {'assets/public/'+entry['file'] for entry in manifest} | {PACK_ENTRY}
                actual_names = {name for name in names if not re.fullmatch(r'META-INF/(?:MANIFEST\.MF|[^/]+\.(?:SF|RSA|DSA|EC))', name, re.I)}
                assert actual_names == expected_names
                for name, expected in native_payloads.items():
                    with archive.open(name) as stream:
                        assert digest(stream) == expected, name
                for entry in manifest:
                    with archive.open('assets/public/'+entry['file']) as stream:
                        assert digest(stream) == entry['sha256'], entry['file']
                pack_info = archive.getinfo(PACK_ENTRY)
                assert pack_info.compress_type == zipfile.ZIP_STORED and pack_info.file_size == 620200343
                with archive.open(PACK_ENTRY) as stream:
                    assert digest(stream) == pack_hash
                assert json.loads(archive.read('assets/capacitor.config.json'))['server']['appStartPath'] == '/app.html'
            temporary = []
            for file in [unsigned, aligned]:
                assert file.resolve().parent == root.resolve() and file.name in ['unsigned.apk', 'aligned.apk']
                temporary.append({'file': file.name, 'bytes': file.stat().st_size, 'sha256': file_hash(file)})
                file.unlink()
            result = {'variant': variant, 'file': variant+'/'+final.name, 'bytes': final.stat().st_size, 'sha256': file_hash(final), 'certificateSha256': certificate,
                      'packSha256': pack_hash, 'packStored': True, 'alignment16KB': True, 'nativePayloadsIdenticalToDonor': len(native_payloads),
                      'webFilesVerified': len(manifest), 'temporaryArtifactsRemoved': temporary, 'deviceAccess': False, 'installed': False}
            (root/'packaging.json').write_text(json.dumps(result, indent=2)+'\n', encoding='utf-8')
            variants.append(result)
            print(json.dumps({key: result[key] for key in ['variant', 'bytes', 'sha256', 'webFilesVerified']}), flush=True)
    (ROOT/'apk-verification.json').write_text(json.dumps({'donorSHA256': evidence['sha256'], 'nativePayloadHashes': native_payloads, 'variants': variants,
        'nativeCodeChanged': False, 'webAssetsReplacedCompletely': True, 'deviceAccess': False, 'installed': False}, indent=2)+'\n', encoding='utf-8')


if __name__ == '__main__':
    main()
