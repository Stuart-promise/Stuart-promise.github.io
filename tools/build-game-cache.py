"""Refresh per-game static inventories after changing game resources."""
import hashlib
import json
import os
from pathlib import Path
import re

site = Path(__file__).resolve().parents[1] / '234宠物之家'
games = 'fantasy-map ray-maze zhaoyun-adou arcade anjia-zufang wanjie reader coin-tycoon fishing'.split()
types = set('html js mjs css json wasm bin bytes cconb nes jpg jpeg webp png gif svg ico avif woff woff2 ttf otf ogg mp3 wav glsl atlas txt'.split())
ignore = {'licenses','scripts','node_modules','.git'}
shared = ['account.js','account.css','game-touch.css','game-touch.js','game-assets.js']
text_types={'.html','.js','.mjs','.css','.json','.svg','.txt','.atlas','.glsl'}
def fingerprint(path):
    data=path.read_bytes()
    if path.suffix.lower() in text_types: data=data.replace(b'\r\n',b'\n')
    return hashlib.sha256(data).hexdigest()

for game in games:
    folder = site / game
    files = set()
    for path in folder.rglob('*'):
        rel = path.relative_to(folder)
        if path.suffix.lower()[1:] not in types or any(p in ignore for p in rel.parts):
            continue
        if path.name in {'game-files.js','source-checks.json','sw.js'} or '.test.' in path.name or path.name.startswith('LICENSE'):
            continue
        files.add(path)
    common = set(shared)
    for path in files.copy():
        if path.suffix not in {'.js','.mjs','.html','.css'} or path.stat().st_size > 500000:
            continue
        source=path.read_text(encoding='utf8',errors='replace')
        for value in re.findall(r'''["'(]((?:\.\./)+[^"'()?#\x20<>]+)''',source):
            asset=(path.parent/value).resolve()
            if asset.is_relative_to(site) and asset.is_file() and asset.suffix.lower()[1:] in types and asset.suffix!='.html':
                files.add(asset)
    if game in ['fantasy-map','ray-maze']: common.update(['creative-save.js','creative-codec/fflate-0.8.2.js'])
    files.update(site/file for file in common)
    rows = [[Path(os.path.relpath(p,folder)).as_posix(),fingerprint(p)] for p in sorted(files)]
    (folder/'game-files.js').write_text('self.gameFiles = [\n'+',\n'.join(json.dumps(pair,ensure_ascii=False) for pair in rows)+'\n];\n',encoding='utf8')
    print(game,len(rows),round(sum(p.stat().st_size for p in files)/1048576,1),'MiB')
