#!/usr/bin/env python3
"""serve-staged.py：用 Python 模擬 mido-learning 的 Next 設定：/mag 與 /mag/<slug> 改寫成 .../index.html，
而且「不」做結尾斜線的轉址（和 Next 一樣，/mag/<slug>/ 會變成 /mag/<slug>）。用來測上線版的絕對路徑有沒有接對。
用法：python3 tools/serve-staged.py <frontend/public 資料夾> <port>"""
import http.server, os, re, sys
root, port = os.path.abspath(sys.argv[1]), int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=root, **k)
    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        if p == '/mag': p = '/mag/index.html'
        m = re.fullmatch(r'/mag/([a-z][a-z0-9-]*)', p)
        if m: p = f'/mag/{m.group(1)}/index.html'
        return super().translate_path(p)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
