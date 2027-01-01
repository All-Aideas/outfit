// Armar la versión publicable: mismo código que el repo, íconos adentro y el placard solo si se pide
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { RAIZ, APP, levantar } = require('./ayuda');
// Se arma en una carpeta temporal para no pisar tu carpeta build/
function armar(extra = [], tocar = x => x) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'outfit-'));
  fs.cpSync(path.join(RAIZ, 'tools'), path.join(d, 'tools'), { recursive: true });
  fs.writeFileSync(path.join(d, 'freestyle.html'), tocar(fs.readFileSync(APP, 'utf8')));
  fs.writeFileSync(path.join(d, 'copia.json'), JSON.stringify({ items: [{ id: 'x1', cat: 'arriba', type: 'remera', color: '#112233', texture: 'liso', img: 'data:image/png;base64,AAAA', note: '</script>' }] }));
  let r;
  for (const py of ['python3', 'python']) { r = spawnSync(py, ['tools/build_artifact.py', ...extra], { cwd: d, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }); if (r.status === 0) break; if (/No encontré/.test(r.stderr || '')) break; }
  return { r, archivo: path.join(d, 'build', 'outfit-ia.html') };
}
const codigo = t => { const s = t.replace(/\r\n/g, '\n'); return s.slice(s.indexOf("<script>\ndocument.documentElement"), s.lastIndexOf('</script>')); };

test('mismo código, íconos adentro y sin placard', async () => {
  const { r, archivo } = armar();
  assert.equal(r.status, 0, r.stderr);
  const t = fs.readFileSync(archivo, 'utf8');
  assert.equal(codigo(t), codigo(fs.readFileSync(APP, 'utf8')));
  assert.ok(codigo(t).length > 50000);
  assert.match(t, /font-family:"Phosphor";src:url\(data:font/);
  assert.doesNotMatch(t, /unpkg\.com|<!doctype|id="seed-placard"/i);
  const app = await levantar(archivo);
  try { const p = await app.abrir(); assert.ok(await p.isVisible('#lookCard')); assert.deepEqual(await p.evaluate(() => FLAGS.filter(f => f.estado === 'error')), []); } finally { await app.cerrar(); }
});
test('con --seed lleva la copia, sin que una nota pueda cortar la página', () => {
  const { r, archivo } = armar(['--seed', 'copia.json']);
  assert.equal(r.status, 0, r.stderr);
  const m = fs.readFileSync(archivo, 'utf8').match(/id="seed-placard"[^>]*>(.*?)<\/script>/s);
  assert.equal(JSON.parse(m[1]).items[0].id, 'x1');
});
test('si falta una parte de la app, falla en vez de armar algo roto', () => {
  const { r } = armar([], t => t.replace('unpkg.com/@phosphor-icons', 'otro.com'));
  assert.notEqual(r.status, 0);
});
test('el repositorio no tiene fotos ni copias del placard', () => {
  const l = spawnSync('git', ['ls-files'], { cwd: RAIZ, encoding: 'utf8' });
  if (l.status !== 0) return;
  assert.deepEqual(l.stdout.split('\n').filter(f => /^Photos-|^build\/|freestyle-backup|\.env$|\.(jpe?g|png|heic)$/i.test(f)), []);
  assert.doesNotMatch(fs.readFileSync(APP, 'utf8'), /data:image\/(jpeg|png);base64,[A-Za-z0-9+/]{500}/);
});
