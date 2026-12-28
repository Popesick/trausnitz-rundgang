#!/bin/sh
# Startet den Trausnitz-Rundgang auf diesem Rechner (nur lokal erreichbar) und öffnet den Browser. Beenden mit Strg+C.
cd "$(dirname "$0")" && exec python3 - "${1:-8123}" <<'PY'
import http.server, sys, threading, webbrowser
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
u = f'http://127.0.0.1:{sys.argv[1]}/'
s = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H)
print('Trausnitz-Rundgang:', u, ' (beenden mit Strg+C)')
threading.Timer(.4, webbrowser.open, [u]).start()
try: s.serve_forever()
except KeyboardInterrupt: pass
PY
