import hashlib, tempfile, unittest, zipfile
from pathlib import Path
from package_apk import PACK_ENTRY, stream_pack

class PackagingTests(unittest.TestCase):
    def fixture(self, root, existing_pack=False):
        raw, pack = root / 'raw.apk', root / 'pack.pmtiles'
        pack.write_bytes(bytes(range(256)) * 10000)
        with zipfile.ZipFile(raw, 'w') as archive:
            archive.writestr('classes.dex', b'native-unchanged')
            archive.writestr('assets/public/app.html', b'app-unchanged')
            archive.writestr('META-INF/MANIFEST.MF', b'old-signature')
            archive.writestr('META-INF/OLD.RSA', b'old-signature')
            archive.writestr('META-INF/other-metadata', b'preserve-metadata')
            if existing_pack:
                archive.writestr(PACK_ENTRY, b'old-pack')
        return raw, pack

    def test_preserves_every_payload_and_adds_exactly_one_stored_pack(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp); raw, pack = self.fixture(root)
            payloads = stream_pack(raw, pack, root / 'unsigned.apk')
            with zipfile.ZipFile(root / 'unsigned.apk') as archive:
                self.assertEqual(len(archive.namelist()), len(set(archive.namelist())))
                self.assertNotIn('META-INF/OLD.RSA', archive.namelist())
                self.assertNotIn('META-INF/MANIFEST.MF', archive.namelist())
                self.assertEqual(archive.getinfo(PACK_ENTRY).compress_type, zipfile.ZIP_STORED)
                self.assertEqual(archive.read(PACK_ENTRY), pack.read_bytes())
                for name, digest in payloads.items():
                    self.assertEqual(hashlib.sha256(archive.read(name)).hexdigest(), digest)

    def test_refuses_overwriting_an_existing_output(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp); raw, pack = self.fixture(root)
            target = root / 'existing.apk'; target.write_bytes(b'preserve')
            with self.assertRaises(AssertionError):
                stream_pack(raw, pack, target)
            self.assertEqual(target.read_bytes(), b'preserve')

    def test_refuses_overwriting_the_original_or_the_pack(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp); raw, pack = self.fixture(root)
            for target in (raw, pack):
                before = target.read_bytes()
                with self.assertRaises(AssertionError):
                    stream_pack(raw, pack, target)
                self.assertEqual(target.read_bytes(), before)

    def test_refuses_an_input_that_already_embeds_a_pack(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp); raw, pack = self.fixture(root, existing_pack=True)
            with self.assertRaises(AssertionError):
                stream_pack(raw, pack, root / 'unsigned.apk')

if __name__ == '__main__':
    unittest.main()
