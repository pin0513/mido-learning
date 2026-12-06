#!/usr/bin/env python3
"""在建好的 HTML 頁尾插入「進階版（舊版面）」連結。
原因：blog 主題的 footNote 只在 draft=true 時輸出，而且會跳脫 HTML，放不進 <a>。
可重複執行（已有標記就先拿掉再插入）。"""
import pathlib, re, sys
MARK = '<!-- classic-link -->'
HTML = (
    f'{MARK}<p class="classic-link" lang="zh-Hant" style="flex-basis:100%;margin:0 0 8px;display:flex;flex-direction:column;align-items:flex-start;gap:8px">'
    '<a class="btn" href="/mag/wright/classic" style="display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box">進階版（舊版面）</a>'
    '<span>這篇目前先上入門版。以前的進階版和 PDF，還在舊版面。</span></p>\n      '
)
def patch(path):
    t = pathlib.Path(path).read_text(encoding='utf-8')
    t = re.sub(re.escape(MARK) + r'.*?</p>\s*', '', t, count=1, flags=re.S)
    key = '<span class="adult-h">給大人</span>'
    if key not in t:
        raise SystemExit(f'{path} 找不到頁尾「給大人」，無法插入連結')
    t = t.replace(key, HTML + key, 1)
    pathlib.Path(path).write_text(t, encoding='utf-8')
    print('ok footer link', path)
if __name__ == '__main__':
    for a in sys.argv[1:]:
        patch(a)
