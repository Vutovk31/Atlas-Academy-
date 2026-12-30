"""Private local preview. Serves only preview/, never archives or runtime."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import sys, threading, webbrowser
root=Path(__file__).resolve().parent/'preview'
class Handler(SimpleHTTPRequestHandler):
    def list_directory(self,path):
        self.send_error(403,'Directory listing disabled')
        return None
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Cache-Control','no-store')
        super().end_headers()
if __name__=='__main__':
    port=int(sys.argv[1]) if len(sys.argv)>1 else 8765
    server=ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(root)))
    print(f'Atlas Academy – local only: http://127.0.0.1:{port}/',flush=True)
    if "--open" in sys.argv: threading.Timer(0.4, lambda: webbrowser.open(f"http://127.0.0.1:{port}/")).start()
    server.serve_forever()
