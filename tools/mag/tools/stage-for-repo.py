#!/usr/bin/env python3
"""stage-for-repo.py：把共用版「排成要放進 mido-learning repo 的樣子」，寫到一個暫存資料夾（不碰任何 git repo、不 push）。
  用法：python3 tools/stage-for-repo.py --out <暫存根目錄> --article slug=path/content.json[,path/article.config.json] [--article ...]
  產出（以 <暫存根目錄> 為 repo 根目錄）：
    frontend/public/mag/_core/mag-core.js、quiz.js、themes/<id>/theme.css      ← 靜態引擎與主題（網址 /mag/_core/...）
    frontend/public/mag/<slug>/index.html、content.json、images/、font.woff2    ← 每篇（絕對路徑，字型是這篇專用的 woff2 子集）
    tools/mag-check/check.js、package.json、package-lock.json、schema/、styles/、test/  ← 檢查工具（和 #116 的 tools/mag-check 同位置）
  單檔（離線 html）不放進 repo，仍是給 Paul 本機預覽用。"""
import argparse, json, pathlib, shutil, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('--out', required=True); ap.add_argument('--article', action='append', default=[])
ap.add_argument('--pyftsubset', default='/home/box/.venvs/fontsub/bin/pyftsubset')
a = ap.parse_args(); out = pathlib.Path(a.out).resolve(); mag = out / 'frontend/public/mag'
if out.exists() and any(out.iterdir()) and not (out / '.mag-stage').exists(): sys.exit('ERROR 輸出資料夾不是空的、也不是上次的暫存：' + str(out))
out.mkdir(parents=True, exist_ok=True); (out / '.mag-stage').write_text('由 stage-for-repo.py 產生，可整個刪掉重做。\n')
core = mag / '_core'; core.mkdir(parents=True, exist_ok=True)
for f in ('mag-core.js', 'quiz.js'): shutil.copyfile(ROOT / 'engine' / f, core / f)
for t in (ROOT / 'themes').iterdir():
    if (t / 'theme.css').exists(): (core / 'themes' / t.name).mkdir(parents=True, exist_ok=True); shutil.copyfile(t / 'theme.css', core / 'themes' / t.name / 'theme.css')
chk = out / 'tools/mag-check'; chk.mkdir(parents=True, exist_ok=True)
for f in ('check.js', 'package.json', 'package-lock.json'): shutil.copyfile(ROOT / 'tools/mag-check' / f, chk / f)
shutil.copytree(ROOT / 'schema', chk / 'schema', dirs_exist_ok=True); shutil.copytree(ROOT / 'styles', chk / 'styles', dirs_exist_ok=True); shutil.copytree(ROOT / 'tools/mag-check/test', chk / 'test', dirs_exist_ok=True)
for spec in a.article:
    slug, rest = spec.split('=', 1); parts = rest.split(','); cp = pathlib.Path(parts[0]).resolve()
    cmd = [sys.executable, str(ROOT / 'tools/build-article.py'), '--content', str(cp), '--out-dir', str(mag / slug), '--asset-base', '/mag/_core', '--page-base', f'/mag/{slug}', '--no-single', '--pyftsubset', a.pyftsubset]
    if len(parts) > 1: cmd += ['--config', str(pathlib.Path(parts[1]).resolve())]
    subprocess.run(cmd, check=True)
print('ok 暫存完成：', out)
