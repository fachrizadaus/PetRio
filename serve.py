"""Local server for trying the game: python3 serve.py [port]

Python's plain http.server can drop files when a page loads many at once, and
lets the browser keep old copies. This one does neither.
"""

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 128


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Open http://localhost:{port} (Ctrl+C to stop)", flush=True)
    Server(("127.0.0.1", port), Handler).serve_forever()
