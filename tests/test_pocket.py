import argparse
from http.server import ThreadingHTTPServer
from http.client import HTTPConnection
from pathlib import Path
import threading
import unittest
import sys
from time import monotonic
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'line'))
from serve import endpoint,local

class Line(unittest.TestCase):
    def test_single_edition(self):
        page=ROOT/'web/pocket-freenet/issue.html'
        self.assertEqual(local('192.168.5.8'),'192.168.5.8')
        for ip in ['0.0.0.0','8.8.8.8']:
            self.assertRaises(argparse.ArgumentTypeError,local,ip)
        with ThreadingHTTPServer(('127.0.0.1',0),endpoint(page,14.4)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:
                c=HTTPConnection('127.0.0.1',server.server_port,timeout=8)
                for name in ['/issue.html','/index.html','/?city=Toronto','/']:
                    started=monotonic()
                    c.request('GET',name)
                    response=c.getresponse()
                    body=response.read()
                    if name=='/':
                        self.assertEqual(response.status,200)
                        self.assertEqual(body,page.read_bytes())
                        self.assertGreaterEqual(monotonic()-started,len(body)/1800-.05)
                    else:
                        self.assertEqual(response.status,404)
            finally:
                server.shutdown()
