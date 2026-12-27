"""Pace a single Pocket FreeNet file on loopback or a selected private address."""
import argparse
import ipaddress
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from time import monotonic, sleep

def local(address):
    ip = ipaddress.IPv4Address(address)
    if not (ip.is_loopback or any(ip in ipaddress.ip_network(block) for block in
                                ('192.168.0.0/16','172.16.0.0/12','10.0.0.0/8'))):
        raise argparse.ArgumentTypeError('Choose loopback or a specific private IPv4 interface')
    return str(ip)

def endpoint(path, kbps):
    if path.suffix.lower() not in ('.txt','.html') or not path.is_file() or path.stat().st_size > 131072:
        raise ValueError('Select one exported .txt or .html file up to 128 KiB')
    data = path.read_bytes()
    kind = 'text/html' if path.suffix.lower()=='.html' else 'text/plain'
    class Line(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def do_GET(self):
            if self.path!='/':
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type', kind+'; charset=utf-8')
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
            self.send_header('X-Content-Type-Options','nosniff')
            self.end_headers()
            start=monotonic()
            try:
                for i in range(0,len(data),64):
                    block=data[i:i+64]
                    wait=(i+len(block))*8/(kbps*1000)-(monotonic()-start)
                    if wait>0:
                        sleep(wait)
                    self.wfile.write(block)
            except (BrokenPipeError,ConnectionResetError):
                return
    return Line

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', nargs='?', type=Path,
                        default=Path(__file__).resolve().parents[1]/'web/pocket-freenet/issue.html')
    parser.add_argument('--bind',type=local,default='127.0.0.1')
    parser.add_argument('--port',type=int,default=8095)
    parser.add_argument('--kbps',type=float,choices=(1.2,2.4,9.6,14.4,33.6,56),default=14.4)
    args=parser.parse_args()
    try:
        with ThreadingHTTPServer((args.bind,args.port),endpoint(args.file,args.kbps)) as server:
            print(f'http://{args.bind}:{server.server_port}/ · {args.kbps} kbps · Ctrl+C to stop',flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    except (ValueError,OSError,OverflowError) as error:
        sys.exit(str(error))

if __name__=='__main__':
    main()
