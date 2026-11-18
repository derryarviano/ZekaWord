import sys, unittest
from pathlib import Path
from unittest.mock import patch, mock_open
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime_config import load_secret_files
from proxy_identity import client_ip

class RuntimeConfigTests(unittest.TestCase):
    def test_explicit_proxy_only(self):
        self.assertEqual(client_ip('172.31.240.1','203.0.113.7','172.31.240.1'),'203.0.113.7')
        self.assertEqual(client_ip('192.0.2.1','203.0.113.7','172.31.240.1'),'192.0.2.1')
        self.assertEqual(client_ip('172.31.240.1','203.0.113.7, 1.2.3.4','172.31.240.1'),'172.31.240.1')
        self.assertEqual(client_ip('172.31.240.1','invalid','172.31.240.1'),'172.31.240.1')
    def test_no_secret_default_or_ambiguous_source(self):
        env={};load_secret_files(env);self.assertEqual(env,{})
        with self.assertRaises(ValueError):load_secret_files({'WOPH_BACKUP_KEY':'value','WOPH_BACKUP_KEY_FILE':'file'})
    def test_mounted_secret_loaded_only_for_allowed_names(self):
        env={'WOPH_BACKUP_KEY_FILE':'file','OTHER_FILE':'never-open'}
        with patch.object(Path,'is_file',return_value=True),patch.object(Path,'stat') as stat,patch.object(Path,'read_text',return_value='example-key\n') as read:
            stat.return_value.st_size=12;load_secret_files(env);self.assertEqual(env['WOPH_BACKUP_KEY'],'example-key');self.assertEqual(read.call_count,1)
    def test_invalid_secret_file_fails_closed(self):
        with patch.object(Path,'is_file',return_value=True),patch.object(Path,'stat') as stat,patch.object(Path,'read_text',return_value='multiple\nlines'):
            stat.return_value.st_size=12
            with self.assertRaises(ValueError):load_secret_files({'WOPH_BACKUP_KEY_FILE':'file'})

if __name__=='__main__':unittest.main()
