#!/usr/bin/env python3
"""compare-diff.py：算 compare.js 截的兩張圖（orig／new）的像素差異，輸出 diff 圖與 compare/COMPARE-RESULT.md。
任一色版差 > 12（0–255）算「不同的點」。"""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageChops
ROOT = pathlib.Path(__file__).resolve().parent.parent
CMP = ROOT / 'compare'
dom = {(r['article'], r['scenario'], r['width']): r for r in json.loads((CMP / 'dom-summary.json').read_text())}
rows = []
for d in sorted(p for p in CMP.iterdir() if p.is_dir()):
    for o in sorted(d.glob('*-orig.png')):
        stem = o.name[:-9]; n = d / (stem + '-new.png')
        sid, w = stem.rsplit('-', 1)
        a, b = Image.open(o).convert('RGB'), Image.open(n).convert('RGB')
        if a.size != b.size:
            rows.append((d.name, sid, int(w), f'{a.size[0]}x{a.size[1]}', f'{b.size[0]}x{b.size[1]}', None, None, dom[(d.name, sid, int(w))])); continue
        diff = np.asarray(ImageChops.difference(a, b)).max(axis=2)
        bad = diff > 12; pct = bad.mean() * 100
        out = np.asarray(b).copy(); out[bad] = [255, 0, 0]
        Image.fromarray(out).save(d / (stem + '-diff.png'))
        rows.append((d.name, sid, int(w), f'{a.size[0]}x{a.size[1]}', f'{b.size[0]}x{b.size[1]}', pct, int(bad.sum()), dom[(d.name, sid, int(w))]))
lines = ['| 文章 | 狀態 | 寬 | 圖大小（原／新） | 不同的點 | 不同比例 | 渲染後 DOM 相同 | 可見文字相同 | 頁面錯誤（原／新） | 外部請求（原／新） |', '|---|---|---|---|---|---|---|---|---|---|']
for art, sid, w, sa, sb, pct, cnt, dm in rows:
    lines.append(f"| {art} | {sid} | {w} | {sa} ／ {sb} | {'—' if cnt is None else cnt} | {'尺寸不同' if pct is None else f'{pct:.4f}%'} | {'是' if dm['domEqual'] else '否'} | {'是' if dm['textEqual'] else '否'} | {len(dm['errs']['orig'])}／{len(dm['errs']['new'])} | {len(dm['extReqs']['orig'])}／{len(dm['extReqs']['new'])} |")
(CMP / 'COMPARE-RESULT.md').write_text('# 原版 vs 共用版重建：截圖與 DOM 對比\n\n（compare.js 產圖、compare-diff.py 算差異；紅點＝差異超過 12/255 的點）\n\n' + '\n'.join(lines) + '\n', encoding='utf-8')
print('\n'.join(lines))
