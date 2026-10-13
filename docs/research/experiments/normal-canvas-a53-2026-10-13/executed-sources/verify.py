"""Independent readback of new APKs and immutable prepared reference/candidate assets."""
import json,zipfile,re
from pathlib import Path
from package_apks import file_hash,digest
ROOT=Path(__file__).resolve().parent
MAIN=Path('D:/Python/suntrail_threejs')
OLD=MAIN/'outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12'
GUARDS=MAIN/'outputs/progressive-terrain/normal-rg8-android-guards-prepared-2026-10-12'
read=lambda p:json.loads(p.read_text())
native=read(OLD/'apk-verification.json')['nativePayloadHashes']
results=[]
for variant in ['reference','candidate']:
    p=read(ROOT/variant/'packaging.json');apk=ROOT/p['file'];assert file_hash(apk)==p['sha256']
    previous=OLD if variant=='reference' else GUARDS
    old_p=read(previous/variant/'packaging.json');assert file_hash(previous/old_p['file'])==old_p['sha256']
    web=read(ROOT/variant/'web-manifest.json');old_web=read(previous/variant/'web-manifest.json')
    def critical(entries,pattern):return [e['sha256']for e in entries if re.search(pattern,e['file'])]
    assert critical(web,r'(^|/)tileWorker-[^/]+\.js$')==critical(old_web,r'(^|/)tileWorker-[^/]+\.js$')
    assert critical(web,r'(^|/)three-[^/]+\.js$')==critical(old_web,r'(^|/)three-[^/]+\.js$')
    with zipfile.ZipFile(apk)as archive:
        names=archive.namelist();assert len(names)==len(set(names))
        actual={n for n in names if n.startswith('assets/public/')}
        assert actual=={'assets/public/'+e['file']for e in web}|{'assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'}
        for n,h in native.items():
            with archive.open(n)as stream:assert digest(stream)==h
        for e in web:
            with archive.open('assets/public/'+e['file'])as stream:assert digest(stream)==e['sha256']
        pack=archive.getinfo('assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles');assert pack.compress_type==zipfile.ZIP_STORED and pack.file_size==620200343
        with archive.open(pack)as stream:assert digest(stream)==p['packSha256']
        assert json.loads(archive.read('assets/capacitor.config.json'))['server']['appStartPath']=='/app.html'
    results.append({'variant':variant,'nativePayloadsExact':len(native),'webFilesExact':len(web),'workerUnchanged':True,'threeUnchanged':True,'priorAPKPreserved':True,'package':p,'phoneAccess':False})
(ROOT/'independent-check.json').write_text(json.dumps({'variants':results,'nativeCodeChanged':False,'installed':False},indent=2)+'\n')
print(json.dumps([{'variant':r['variant'],'nativePayloadsExact':r['nativePayloadsExact'],'workerUnchanged':True,'threeUnchanged':True}for r in results]))
