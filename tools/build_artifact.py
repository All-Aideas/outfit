"""Arma la versión de Outfit IA para publicar como Artifact en claude.ai.

Parte de freestyle.html (la misma app que abrís como archivo) y:
  1. Mete adentro los íconos Phosphor (claude.ai solo deja cargar tipografías de Google,
     así que la fuente de íconos va incrustada como data URI y solo con los íconos que se usan).
  2. Saca la envoltura <!doctype>/<html>/<head>/<body>: claude.ai pone la suya.

  3. Opcional: --seed copia.json incluye tu placard (la copia exportada del archivo local)
     para que la versión de claude.ai lo cargue sola la primera vez.

Uso:  python tools/build_artifact.py [--seed freestyle-backup-AAAA-MM-DD.json]
Sale: build/outfit-ia.html  (lo que se publica)
"""
import base64, hashlib, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'freestyle.html'
VENDOR = ROOT / 'tools' / 'vendor'
OUT = ROOT / 'build' / 'outfit-ia.html'
PHOSPHOR_LINK = '<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css">'

html = SRC.read_text(encoding='utf-8')
css = (VENDOR / 'phosphor-regular.css').read_text(encoding='utf-8')
font = base64.b64encode((VENDOR / 'Phosphor.woff2').read_bytes()).decode()

# Solo las reglas de los íconos que la app usa (ph-xxx); la base (.ph) y la fuente van siempre
used = set(re.findall(r'ph-[a-z0-9-]+', html))
rules = re.findall(r'(\.ph\.ph-[a-z0-9-]+:before\s*\{[^}]*\})', css)
icon_rules = [r for r in rules if re.match(r'\.ph\.(ph-[a-z0-9-]+):before', r).group(1) in used]
base = css[css.index('.ph {'):css.index('}', css.index('.ph {')) + 1]
face = ('@font-face{font-family:"Phosphor";src:url(data:font/woff2;base64,' + font +
        ') format("woff2");font-weight:normal;font-style:normal;font-display:block}')
inline = '<style>/* Íconos Phosphor (MIT), incrustados */\n' + face + '\n' + base + '\n' + '\n'.join(icon_rules) + '\n</style>'

assert PHOSPHOR_LINK in html, 'No encontré el link de Phosphor en freestyle.html'
html = html.replace(PHOSPHOR_LINK, inline)

# Sacar la envoltura del documento (claude.ai agrega la suya)
for tag in ['<!doctype html>\n', '<html lang="es">\n', '<head>\n', '</head>\n', '<body>\n', '</body>\n', '</html>\n',
            '<meta charset="utf-8">\n', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n']:
    html = html.replace(tag, '', 1)
html = html.replace('</html>', '').replace('</body>', '')

# Placard incluido (opcional): va como JSON inerte al final; la app lo carga una sola vez
if '--seed' in sys.argv:
    seed_path = pathlib.Path(sys.argv[sys.argv.index('--seed') + 1])
    seed = json.loads(seed_path.read_text(encoding='utf-8'))
    items = seed['items'] if isinstance(seed, dict) else seed
    payload = json.dumps({'items': items}, ensure_ascii=False).replace('</', '<\\/')
    seed_id = hashlib.sha1(payload.encode()).hexdigest()[:12]
    tag = f'<script type="application/json" id="seed-placard" data-id="{seed_id}">{payload}</script>\n'
    marker = "<script>\ndocument.documentElement.classList.add('js');"
    assert marker in html, 'No encontré el comienzo del código de la app'
    html = html.replace(marker, tag + marker, 1)   # antes del código, así ya está cuando la app arranca
    print(f'Placard incluido: {len(items)} prendas')

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding='utf-8')
print(f'{OUT.relative_to(ROOT)}: {len(html)//1024} KB, {len(icon_rules)} íconos de {len(used)} usados')
