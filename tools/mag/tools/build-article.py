#!/usr/bin/env python3
"""build-article.py：把一篇 content.json 組成頁面。
  開發版 index.html（引用共用的 engine/ 與 themes/，要用本機伺服器看）＋ 單檔 <slug>.html（資料、程式、樣式、圖、字型都內嵌，離線雙擊可開）。

用法：
  python3 tools/build-article.py --content path/to/content.json --out-dir path/to/out [--theme blog|classic] [--config article.config.json]
選項：
  --theme       主題（預設 blog；也可寫在 --config 裡）。主題在 themes/<id>/（theme.json、theme.css、shell.html）。
  --config      這篇的覆寫：{"theme": "...", "page": {...}, "engine": {...}}。優先於 content.json 的 meta.page／meta.engine，後者又優先於主題預設。
  --no-single   不產單檔　　--no-dev  不產 index.html
  --asset-base  上線用：引擎與主題的網址前綴，例如 /mag/_core（引擎在 <前綴>/mag-core.js、quiz.js，主題在 <前綴>/themes/<id>/theme.css）。要和 --page-base 一起用。
  --page-base   上線用：這篇的網址前綴，例如 /mag/buffett（content.json、images/、font.woff2 都在那裡）。這時 index.html 用絕對路徑，字型改成這篇專用的 woff2 子集檔（font.woff2），不帶 4.6MB 的 ttf。
  --pyftsubset  裁字型用的 pyftsubset 路徑（預設 /home/box/.venvs/fontsub/bin/pyftsubset；找不到就不內嵌字型，改用系統字型並警告）
圖：content.json 裡 data.src 以 images/ 開頭的檔，從 content.json 旁邊找；單檔會轉成 data URI；開發版會把 images/ 複製到輸出資料夾。
不會 push、不會上線，只寫檔案到 --out-dir。"""
import argparse, base64, html, json, os, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent   # engine-shared/
E = html.escape
def die(m): print('ERROR', m, file=sys.stderr); sys.exit(1)

def inline_images(obj, base):
    if isinstance(obj, dict):
        if isinstance(obj.get('src'), str) and obj['src'].startswith('images/'):
            fp = base / obj['src']
            if not fp.exists(): die('缺少圖檔：' + str(fp))
            mime = 'image/webp' if fp.suffix.lower() == '.webp' else 'image/png'
            obj['src'] = 'data:%s;base64,' % mime + base64.b64encode(fp.read_bytes()).decode()
        for v in obj.values(): inline_images(v, base)
    elif isinstance(obj, list):
        for v in obj: inline_images(v, base)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--content', required=True); ap.add_argument('--out-dir', required=True)
    ap.add_argument('--theme'); ap.add_argument('--config')
    ap.add_argument('--no-single', action='store_true'); ap.add_argument('--no-dev', action='store_true')
    ap.add_argument('--single-name'); ap.add_argument('--asset-base'); ap.add_argument('--page-base'); ap.add_argument('--pyftsubset', default='/home/box/.venvs/fontsub/bin/pyftsubset')
    a = ap.parse_args()
    cpath = pathlib.Path(a.content).resolve(); out = pathlib.Path(a.out_dir).resolve(); out.mkdir(parents=True, exist_ok=True)
    content = json.loads(cpath.read_text(encoding='utf-8'))
    cfg = json.loads(pathlib.Path(a.config).read_text(encoding='utf-8')) if a.config else {}
    theme_id = a.theme or cfg.get('theme') or 'blog'
    tdir = ROOT / 'themes' / theme_id
    if not (tdir / 'theme.json').exists(): die(f'沒有這個主題：{theme_id}（現有：{", ".join(p.name for p in (ROOT/"themes").iterdir() if p.is_dir())}）')
    theme = json.loads((tdir / 'theme.json').read_text(encoding='utf-8'))
    meta = content['meta']
    eng = {**theme.get('defaults', {}), **(meta.get('engine') or {}), **(cfg.get('engine') or {})}
    page = {**theme.get('pageDefaults', {}), **(meta.get('page') or {}), **(cfg.get('page') or {})}
    levels = list(content['levels'].keys()); slug = content['slug']
    practice = [n for n in content['nodes'] if n.get('type') == 'practice']
    rd = int(eng.get('roundDefault', 1))
    # ---- body 屬性（引擎設定）
    at = {'data-round': rd, 'data-level': levels[0], 'data-slug': slug, 'data-content': 'content.json', 'data-quiz-default': eng.get('quizDefault', 'on'),
          'data-round-default': rd, 'data-title-tpl': eng.get('titleTpl'), 'data-rt-mode': eng.get('rtMode'), 'data-note-tag': eng.get('noteTag'), 'data-voice': eng.get('voice')}
    if eng.get('analogyLabel'): at['data-analogy-zh'] = eng['analogyLabel']['zh']; at['data-analogy-en'] = eng['analogyLabel']['en']
    body_attrs = ' '.join(f'{k}="{E(str(v))}"' for k, v in at.items() if v is not None)
    # ---- 版面文字
    title_static = (eng.get('titleTpl') or '{title}').replace('{title}', meta['title']['zh']).replace('{no}', str(meta['no']))
    draft = bool(page.get('draft', True))
    tags = ''.join(f'<span class="tg">{E(t if t.startswith("#") else "#" + t)}</span>' for t in page.get('tags') or [])
    tag_html = f'<span class="tg cat">{E(page.get("category", ""))}</span>' + tags + (f'<span class="tg draft">{E(page.get("draftLabel", "草稿"))}</span>' if draft else '')
    date = page.get('date') or re.sub(r'^(\d{4})-0?(\d+)-0?(\d+)$', r'\1年\2月\3日', content['updated'])
    def level_row_blog():
        if len(levels) < 2: return ''
        btns = ''.join(f'<button type="button" data-level-btn="{l}" aria-pressed="{"true" if i == 0 else "false"}">{E(content["levels"][l]["label"]["zh"])}</button>' for i, l in enumerate(levels))
        return f'<div class="langrow"><span class="lbl">文章深淺：</span>\n        <div class="seg" role="group" aria-label="文章深淺">{btns}</div></div>'
    def level_group_classic():
        if len(levels) < 2: return ''
        btns = ''.join(f'\n      <button type="button" data-level-btn="{l}" aria-pressed="{"true" if i == 0 else "false"}">{E(content["levels"][l]["label"]["zh"])}<small data-rt="{l}"></small></button>' for i, l in enumerate(levels))
        return f'<div class="ctl-g"><span class="ctl-l" id="l-lv">文章深淺</span>\n    <div class="seg" role="group" aria-labelledby="l-lv">{btns}\n    </div></div>'
    logo = (tdir / theme['logo']).read_text(encoding='utf-8').strip() if theme.get('logo') else ''
    badge_btn = ''
    if practice:
        badge_btn = f'<button type="button" class="hdr-badge" data-badge-slot data-earned="0" aria-label="{E(practice[0]["data"]["badge"]["name"]["zh"])}"></button>\n      '
    subs = {
        'TITLE': E(title_static), 'BODY_ATTRS': body_attrs, 'NO': str(meta['no']),
        'BRAND': E(page.get('brand', '')), 'BRAND_SUB': E(page.get('brandSub', '')), 'LOGO': logo, 'BADGE_BTN': badge_btn,
        'TAGS': tag_html, 'CATEGORY': E(page.get('category', '')), 'AUTHOR': E(page.get('author', 'Paul')), 'AUTHOR_INITIAL': E(page.get('authorInitial') or (page.get('author', 'Paul')[:1])),
        'DATE_PART': f'<span class="sep" aria-hidden="true">|</span><span>{E(date)}</span>',
        'LEVEL_ROW': level_row_blog(), 'LEVEL_GROUP': level_group_classic(),
        'R1': 'true' if rd == 1 else 'false', 'R2': 'true' if rd == 2 else 'false', 'R3': 'true' if rd == 3 else 'false',
        'SRC_NOTE': E(page.get('srcNote', '')),
        'FOOT_NOTE': (f'<p class="pv" lang="zh-Hant">{E(page.get("footNote", ""))}</p>\n      ' if draft and page.get('footNote') else ''),
        'BANNER': (f'<p class="pv pvonly" lang="zh-Hant">{page["bannerHtml"]}</p>' if page.get('bannerHtml') else f'<p class="pv pvonly" lang="zh-Hant">{E(page["banner"])}</p>' if page.get('banner') else ''),   # bannerHtml 是自己寫的 HTML（只准 <code>、<b>），banner 是純文字
        'CLEAR_EXTRA': '和勳章' if practice else '',
        'ROBOTS': '<meta name="robots" content="noindex">' if draft else '',
    }
    shell = (tdir / theme['shell']).read_text(encoding='utf-8')
    css = (tdir / theme['css']).read_text(encoding='utf-8')
    js = {f: (ROOT / 'engine' / f).read_text(encoding='utf-8') for f in ('mag-core.js', 'quiz.js')}
    def fill(sh, head, scripts):
        s = sh
        for k, v in {**subs, 'HEAD_ASSETS': head, 'SCRIPTS': scripts}.items(): s = s.replace('{{' + k + '}}', v)
        left = re.findall(r'\{\{[A-Z_0-9]+\}\}', s)
        if left: die('shell 還有沒填的欄位：' + ', '.join(sorted(set(left))))
        return s
    made = []
    # ---- 開發版
    def subset_font(all_text):
        """回傳 (woff2 bytes, 字數)；沒有 pyftsubset 或字型就回 None。"""
        ttf = tdir / theme['font']['file']
        if not (pathlib.Path(a.pyftsubset).exists() and ttf.exists()): return None
        chars = set(all_text) | set(chr(c) for c in range(0x20, 0x7f)) | set('，。、：；！？「」『』（）《》…—～·‧　／－')
        chars = ''.join(sorted(c for c in chars if ord(c) >= 0x20))
        with tempfile.TemporaryDirectory() as td:
            tf = pathlib.Path(td) / 'chars.txt'; tf.write_text(chars, encoding='utf-8'); of = pathlib.Path(td) / 'f.woff2'
            subprocess.run([a.pyftsubset, str(ttf), f'--text-file={tf}', '--flavor=woff2', f'--output-file={of}', '--layout-features=', '--no-hinting', '--desubroutinize', '--name-IDs=*'], check=True)
            return of.read_bytes(), len(chars)
    if bool(a.asset_base) != bool(a.page_base): die('--asset-base 與 --page-base 要一起用')
    if not a.no_dev:
        if a.asset_base:   # 上線版：絕對路徑
            ab, pb = a.asset_base.rstrip('/'), a.page_base.rstrip('/')
            head = f'<link rel="stylesheet" href="{ab}/themes/{theme_id}/{theme["css"]}">'
            if theme.get('font'):
                sf = subset_font(shell + css + js['mag-core.js'] + js['quiz.js'] + json.dumps(content, ensure_ascii=False) + ''.join(subs.values()))
                if sf:
                    (out / 'font.woff2').write_bytes(sf[0]); print(f'ok 字型子集 {out / "font.woff2"} {len(sf[0])} bytes／{sf[1]} 字')
                    head = f'<style>@font-face{{font-family:{theme["font"]["family"]};font-style:normal;font-weight:400;font-display:swap;src:url({pb}/font.woff2) format("woff2")}}</style>\n' + head
                else: print('WARN 找不到 pyftsubset 或字型檔，上線版不帶字型（會用系統字型）', file=sys.stderr)
            scripts = f'<script src="{ab}/mag-core.js" defer></script>\n<script src="{ab}/quiz.js" defer></script>'
            subs['BODY_ATTRS'] = body_attrs.replace('data-content="content.json"', f'data-content="{pb}/content.json"')
        else:
            rel = os.path.relpath(ROOT, out).replace(os.sep, '/')
            head = f'<link rel="stylesheet" href="{rel}/themes/{theme_id}/{theme["css"]}">'
            if theme.get('font'): head = f'<style>@font-face{{font-family:{theme["font"]["family"]};font-style:normal;font-weight:400;font-display:swap;src:url({rel}/themes/{theme_id}/{theme["font"]["file"]}) format("truetype")}}</style>\n' + head
            scripts = f'<script src="{rel}/engine/mag-core.js" defer></script>\n<script src="{rel}/engine/quiz.js" defer></script>'
        (out / 'index.html').write_text(fill(shell, head, scripts), encoding='utf-8'); made.append('index.html')
        subs['BODY_ATTRS'] = body_attrs
        if cpath.parent != out:
            if a.page_base:   # 上線版：Next 會把 /mag/<slug>/ 轉成沒有結尾斜線，相對路徑會找錯地方，所以圖的路徑寫成絕對路徑
                def absolutize(o):
                    if isinstance(o, dict):
                        if isinstance(o.get('src'), str) and o['src'].startswith('images/'): o['src'] = a.page_base.rstrip('/') + '/' + o['src']
                        for v in o.values(): absolutize(v)
                    elif isinstance(o, list):
                        for v in o: absolutize(v)
                cc = json.loads(json.dumps(content)); absolutize(cc)
                (out / 'content.json').write_text(json.dumps(cc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
            else:
                shutil.copyfile(cpath, out / 'content.json')
            def rel_image(src):
                if not isinstance(src, str): return None
                if src.startswith('images/'): return src
                m = re.fullmatch(r'/mag/[a-z0-9-]+/(images/.+)', src)
                return m.group(1) if m else None
            used = []
            def walk(o):
                if isinstance(o, dict):
                    rel = rel_image(o.get('src'))
                    if rel: used.append(rel)
                    for v in o.values(): walk(v)
                elif isinstance(o, list):
                    for v in o: walk(v)
            walk(content)
            for rel_img in sorted(set(used)):   # 只複製內容真正用到的圖（不帶 *-source.jpg 之類的原稿）
                src_img = cpath.parent / rel_img
                if not src_img.exists(): die('缺少圖檔：' + str(src_img))
                (out / rel_img).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(src_img, out / rel_img)
    # ---- 單檔
    if not a.no_single:
        data_obj = json.loads(json.dumps(content)); inline_images(data_obj, cpath.parent)
        data = json.dumps(data_obj, ensure_ascii=False).replace('</', '<\\/')
        inl = lambda t: t.replace('</script', '<\\/script')
        font_note = ''
        if theme.get('font') and theme['font'].get('marker') in css:
            sf = subset_font(shell + css + js['mag-core.js'] + js['quiz.js'] + json.dumps(data_obj, ensure_ascii=False) + ''.join(subs.values()))
            if sf:
                b64 = base64.b64encode(sf[0]).decode(); font_note = f'；字型子集 {len(sf[0])} bytes／{sf[1]} 字'
                face = "@font-face{font-family:%s;font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (theme['font']['family'], b64)
                css = css.replace(theme['font']['marker'], face)
            else:
                print('WARN 找不到 pyftsubset 或字型檔，單檔不內嵌字型（會用系統字型）', file=sys.stderr)
        subs['BODY_ATTRS'] = body_attrs.replace(' data-content="content.json"', '')   # 單檔資料內嵌，不用 fetch
        scripts = '<script id="mag-data" type="application/json">' + data + '</script>\n<script>\n' + inl(js['mag-core.js']) + '\n</script>\n<script>\n' + inl(js['quiz.js']) + '\n</script>'
        name = a.single_name or (slug + '.html')
        (out / name).write_text(fill(shell, '<style>\n' + css + '\n</style>', scripts), encoding='utf-8'); made.append(name)
        print(f'ok 單檔 {out / name} {(out / name).stat().st_size} bytes{font_note}')
    print(f'ok 主題 {theme_id}；輸出 {", ".join(made)}（{out}）')

if __name__ == '__main__':
    main()
