"""Local ZIP packaging only. No device commands, no user-data/cache changes."""
from pathlib import Path
import hashlib, json, os, re, shutil, subprocess, sys, zipfile

PACK_ENTRY = 'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'
CERT_HASH = 'b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914'
PACK_HASH = 'ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b'

def digest(stream):
    h = hashlib.sha256()
    while chunk := stream.read(1024 * 1024):
        h.update(chunk)
    return h.hexdigest()

def file_hash(file):
    with Path(file).open('rb') as stream:
        return digest(stream)

def stream_pack(raw, pack, unsigned):
    """Preserve each original payload, replace obsolete JAR signatures, add one stored pack."""
    raw, pack, unsigned = map(Path, (raw, pack, unsigned))
    assert raw.resolve() != unsigned.resolve() and pack.resolve() != unsigned.resolve()
    assert raw.stat().st_size < 64 * 1024 * 1024, 'Only a small pack-free input is accepted'
    assert not unsigned.exists(), 'Refuse overwriting an existing artifact'
    original_payloads = {}
    with zipfile.ZipFile(raw) as src, zipfile.ZipFile(unsigned, 'x', allowZip64=True) as dst:
        entries = src.namelist()
        assert len(entries) == len(set(entries)) and PACK_ENTRY not in entries
        for info in src.infolist():
            if re.fullmatch(r'META-INF/(?:MANIFEST\.MF|[^/]+\.(?:SF|RSA|DSA|EC))', info.filename, re.I):
                continue
            assert not info.filename.startswith('/') and '..' not in Path(info.filename).parts
            payload = src.read(info)
            original_payloads[info.filename] = hashlib.sha256(payload).hexdigest()
            dst.writestr(info, payload)
        info = zipfile.ZipInfo(PACK_ENTRY, (2026, 10, 10, 0, 0, 0))
        info.compress_type = zipfile.ZIP_STORED
        info.file_size = pack.stat().st_size
        with pack.open('rb') as inp, dst.open(info, 'w') as out:
            shutil.copyfileobj(inp, out, length=1024 * 1024)
    return original_payloads

def main():
    root = Path(__file__).resolve().parent
    policy = json.loads((root / 'build-policy.json').read_text())
    execution = json.loads((root / 'execution.json').read_text())
    assert execution['buildComplete'] and not execution['installed']
    raw = root / 'source/android/app/build/outputs/apk/debug/app-debug.apk'
    pack = Path(policy['pack'])
    assert pack.stat().st_size == 620200343 and file_hash(pack) == PACK_HASH
    unsigned, aligned = root / 'candidate-unsigned.apk', root / 'candidate-aligned.apk'
    final = root / 'suntrail-phase-reference-diagnostic.apk'
    assert not final.exists() and not aligned.exists()
    payloads = stream_pack(raw, pack, unsigned)
    env = dict(os.environ, JAVA_HOME='C:/Program Files/Android/Android Studio/jbr')
    sdk = Path('C:/Users/jacks/AppData/Local/Android/Sdk/build-tools/36.0.0')
    stages = []
    def command(name, args):
        result = subprocess.run(args, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        (root / (name + '.log')).write_text(result.stdout, encoding='utf-8')
        stages.append({'label': name, 'code': result.returncode})
        assert result.returncode == 0, name + ' failed; log preserved'
        return result.stdout
    command('zipalign', [str(sdk / 'zipalign.exe'), '-P', '16', '4', str(unsigned), str(aligned)])
    command('sign', ['cmd.exe', '/d', '/s', '/c', str(sdk / 'apksigner.bat'), 'sign', '--ks', 'C:/Users/jacks/.android/debug.keystore',
        '--ks-key-alias', 'androiddebugkey', '--ks-pass', 'pass:android', '--key-pass', 'pass:android', '--out', str(final), str(aligned)])
    signature = command('signature-verify', ['cmd.exe', '/d', '/s', '/c', str(sdk / 'apksigner.bat'), 'verify', '--verbose', '--print-certs', str(final)])
    cert = re.search(r'Signer #1 certificate SHA-256 digest: ([0-9a-f]+)', signature).group(1)
    assert cert == CERT_HASH
    command('alignment-verify', [str(sdk / 'zipalign.exe'), '-c', '-P', '16', '4', str(final)])
    with zipfile.ZipFile(final) as archive:
        assert len(archive.namelist()) == len(set(archive.namelist()))
        info = archive.getinfo(PACK_ENTRY)
        assert info.file_size == pack.stat().st_size and info.compress_type == zipfile.ZIP_STORED
        with archive.open(info) as stream:
            assert digest(stream) == PACK_HASH
        for name, expected in payloads.items():
            with archive.open(name) as stream:
                assert digest(stream) == expected, 'Payload differs: ' + name
    result = {'complete': True, 'file': final.name, 'bytes': final.stat().st_size, 'sha256': file_hash(final),
        'certificateSha256': cert, 'packSha256': PACK_HASH, 'packStored': True, 'aligned16KB': True,
        'originalPayloadsPreserved': len(payloads), 'stages': stages,
        'temporaryArtifacts': [{'file': p.name, 'bytes': p.stat().st_size, 'sha256': file_hash(p)} for p in (unsigned, aligned)],
        'temporaryArtifactsRemoved': False, 'deviceAccess': False, 'installed': False}
    (root / 'packaging.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: result[k] for k in ['complete', 'file', 'bytes', 'sha256', 'certificateSha256', 'originalPayloadsPreserved']}))

if __name__ == '__main__':
    main()
