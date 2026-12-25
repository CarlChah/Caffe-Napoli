"""python3 build.py: makes dist/, the game as plain files that any web host can serve (three.js then comes from a CDN)."""
import base64
import json
import pathlib
import shutil

here = pathlib.Path(__file__).resolve().parent
site, dist = here / 'site', here / 'dist'


def replace(path, old, new, times):
    text = path.read_text(encoding='utf8')
    assert text.count(old) == times, f'{path.name}: expected {times} times: {old[:60]}'
    path.write_text(text.replace(old, new), encoding='utf8')


if dist.exists():
    shutil.rmtree(dist)
shutil.copytree(site, dist)
shutil.copy(here / 'LICENSES.txt', dist)
replace(dist / 'index.html', '/node_modules/three/', 'https://cdn.jsdelivr.net/npm/three@0.180.0/', 2)

# some hosts do not serve .bin files, so the shapes of the faces travel as text
replace(dist / 'finehead.js',
        "fetch(`models/${id}_face.bin`).then(r=>{if(!r.ok)throw Error(id+'_face.bin '+r.status);return r.arrayBuffer()})",
        "fetch(`models/${id}_face.json`).then(r=>{if(!r.ok)throw Error(id+'_face.json '+r.status);return r.json()})"
        ".then(t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)", 1)
for face in (dist / 'models').glob('*_face.bin'):
    face.with_suffix('.json').write_text(json.dumps(base64.b64encode(face.read_bytes()).decode()))
    face.unlink()

files = [f for f in dist.rglob('*') if f.is_file()]
print(len(files), 'files', sum(f.stat().st_size for f in files) // 1000, 'kB in', dist)
