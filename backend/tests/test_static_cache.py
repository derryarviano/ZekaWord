import gzip, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
from server import static_payload

class StaticCacheTests(unittest.TestCase):
    def setUp(self):
        self.dir=tempfile.TemporaryDirectory();root=Path(self.dir.name)
        self.big=root/'app.js';self.big.write_text('let x=1;\n'*400,encoding='utf-8')
        self.small=root/'tiny.css';self.small.write_text('a{}',encoding='utf-8')
        self.page=root/'index.html';self.page.write_text('<p>hi</p>'*300,encoding='utf-8')
        self.image=root/'wopi.webp';self.image.write_bytes(b'RIFF'+b'\0'*2000)
        server._gzip_cache.clear()
    def tearDown(self):self.dir.cleanup()

    def test_versioned_text_is_immutable_and_gzipped(self):
        body,encoding,policy=static_payload(self.big,'/app.js','v=20261204','gzip, deflate')
        self.assertEqual(policy,'public, max-age=31536000, immutable')
        self.assertEqual(encoding,'gzip')
        self.assertEqual(gzip.decompress(body),self.big.read_bytes())

    def test_unversioned_and_pages_are_never_cached(self):
        self.assertEqual(static_payload(self.big,'/app.js','','')[2],'no-store')
        self.assertEqual(static_payload(self.page,'/index.html','v=1','gzip')[2],'no-store')

    def test_assets_cached_for_a_week_without_gzip(self):
        body,encoding,policy=static_payload(self.image,'/assets/wopi.webp','','gzip')
        self.assertEqual((encoding,policy),('','public, max-age=604800'))
        self.assertEqual(body,self.image.read_bytes())

    def test_small_or_unaccepted_text_is_sent_plain(self):
        self.assertEqual(static_payload(self.small,'/tiny.css','v=1','gzip')[:2],(b'a{}',''))
        body,encoding,_=static_payload(self.big,'/app.js','v=1','')
        self.assertEqual((body,encoding),(self.big.read_bytes(),''))

    def test_changed_file_is_recompressed(self):
        static_payload(self.big,'/app.js','v=1','gzip')
        self.big.write_text('let y=2;\n'*500,encoding='utf-8')
        import os;st=self.big.stat();os.utime(self.big,ns=(st.st_atime_ns,st.st_mtime_ns+10**9))
        body,_,_=static_payload(self.big,'/app.js','v=1','gzip')
        self.assertEqual(gzip.decompress(body),self.big.read_bytes())

if __name__=='__main__':unittest.main()
