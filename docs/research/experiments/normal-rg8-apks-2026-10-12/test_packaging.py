import io
import unittest
import zipfile
from package_apks import copy_native_payload


class NativeShellCopyTest(unittest.TestCase):
    def test_two_copies_preserve_original_offsets_and_payloads(self):
        raw = io.BytesIO()
        with zipfile.ZipFile(raw, 'w') as source:
            source.writestr('AndroidManifest.xml', b'native manifest')
            source.writestr('assets/public/old.js', b'old web asset')
            source.writestr('classes.dex', b'unchanged dex' * 13)
        raw.seek(0)
        with zipfile.ZipFile(raw) as original:
            offsets = [info.header_offset for info in original.infolist()]
            for _ in range(2):
                result = io.BytesIO()
                with zipfile.ZipFile(result, 'w') as output:
                    output.writestr('new-prefix.js', b'force different offsets' * 17)
                    copy_native_payload(original, output, {'AndroidManifest.xml': None, 'classes.dex': None})
                self.assertEqual([info.header_offset for info in original.infolist()], offsets)
                result.seek(0)
                with zipfile.ZipFile(result) as output:
                    self.assertEqual(output.read('AndroidManifest.xml'), original.read('AndroidManifest.xml'))
                    self.assertEqual(output.read('classes.dex'), original.read('classes.dex'))
                    self.assertNotIn('assets/public/old.js', output.namelist())


if __name__ == '__main__':
    unittest.main()
