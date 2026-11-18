"""Entrypoint for the private WOPH service; HTTPS is terminated by host Nginx."""
import os
from runtime_config import load_secret_files
load_secret_files()
if os.getenv('WOPH_ENV')!='production':raise SystemExit('Production mode must be explicit')
from server import serve, DB
if os.getenv('WOPH_RECOVERY_STATE'):
    from infrastructure_recovery import purge
    purge(os.environ['WOPH_RECOVERY_DIRECTORY'], os.environ['WOPH_RECOVERY_STATE'])
serve('0.0.0.0',4180)
