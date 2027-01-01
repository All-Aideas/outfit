// Leer prendas: tu texto, Claude (simulado) y qué pasa cuando falla
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { levantar } = require('./ayuda');
let app;
before(async () => { app = await levantar(); });
after(() => app && app.cerrar());
const con = async (op, fn) => { const p = await app.abrir(op); try { return await fn(p); } finally { await p.context().close(); } };
// Un Claude de mentira: responde lo que le digamos y cuenta las consultas
const claude = respuesta => p => p.addInitScript(r => {
  window.consultas = 0;
  const smp = async () => { window.consultas++; if (r.code) throw { code: r.code }; return { text: '```json\n' + JSON.stringify(r) + '\n```', modelApplied: true }; };
  smp.limits = async () => ({ images: { maxCount: 4 } });
  window.claude = { use: async q => (q === 'sample' ? smp : null) };
}, respuesta);
const NUEVA = { id: 'n1', cat: 'pendiente', type: 'remera', color: '#808080', texture: 'liso' };
const sinRevisar = p => p.evaluate(() => { const it = items[0]; for (const k of ['confirmed', 'manual', 'manualTex', 'colorManual']) delete it[k]; queueAI(it); });

test('tu texto se entiende', () => con({}, async p => {
  const casos = await p.evaluate(() => ['es vaquero, blanco roto tirando a beige', 'camisa celeste a rayas', 'zapatillas blancas', 'asdf qwer'].map(t => { const r = parseDesc(t); return [r.cat, r.type, r.colorName, r.texture].map(x => x || null); }));
  assert.deepEqual(casos, [['abajo', 'jean', 'crudo', null], ['arriba', 'camisa', 'celeste', 'rayas'], ['calzado', 'zapatillas', 'blanco', null], [null, null, null, null]]);
}));
test('rayas en detalle: dirección, grosor y color', () => con({}, async p => {
  const r = await p.evaluate(() => parsePattern('líneas celestes verticales gruesas con líneas verticales finas blancas', { type: 'camisa' }));
  assert.equal(r.dir, 'v');
  assert.deepEqual(r.stripes, [{ c: 'celeste', w: 4.6 }, { c: 'blanco', w: 1 }]);
}));
test('foto con Claude: ordena la prenda con lo que respondió', () => con({ ropa: [NUEVA], antes: claude([{ i: 1, cat: 'calzado', type: 'botas', customType: 'borcegos', color: 'marrón', texture: 'liso', pattern: null, confidence: 91 }]) }, async p => {
  await sinRevisar(p);
  await p.waitForFunction(() => items[0].ai);
  assert.deepEqual(await p.evaluate(() => { const i = items[0]; return [i.cat, i.type, i.customType, i.aiColorName, i.ai.conf]; }), ['calzado', 'botas', 'borcegos', 'marrón', 91]);
}));
test('foto con Claude: nunca pisa lo que corregiste vos', () => con({}, async p => {
  assert.deepEqual(await p.evaluate(() => { const it = items[0]; applyClaudeReading(it, { cat: 'calzado', type: 'botas', color: 'rojo', texture: 'cuadros' }); return [it.cat, it.type, it.color, it.texture]; }), ['arriba', 'camisa', '#FFFFFF', 'liso']);
}));
test('foto con Claude: una respuesta inventada no rompe la prenda', () => con({ ropa: [{ ...NUEVA, cat: 'arriba' }], antes: claude([{ i: 1, cat: 'sombrero', type: 'galera', color: 'color raro', texture: 'peluda', confidence: 'mucha' }]) }, async p => {
  await sinRevisar(p);
  await p.waitForFunction(() => items[0].ai);
  assert.deepEqual(await p.evaluate(() => [items[0].cat, items[0].type, items[0].texture]), ['arriba', 'remera', 'liso']);
}));
test('foto con Claude: al llegar al límite avisa, deja flag y no insiste', () => con({ ropa: [NUEVA], antes: claude({ code: 'rate_limited' }) }, async p => {
  await sinRevisar(p);
  await p.waitForFunction(() => /límite de uso/.test(document.querySelector('#toast').textContent));
  await p.waitForTimeout(500);
  assert.equal(await p.evaluate(() => window.consultas), 1);
  assert.ok(await p.evaluate(() => FLAGS.some(f => f.nombre === 'Preguntarle a Claude' && f.estado === 'error' && f.error === 'rate_limited')));
}));
test('foto sin internet: pasa a modo manual y la app sigue', () => con({ ropa: [NUEVA], vista: 'placard' }, async p => {
  await sinRevisar(p);
  await p.waitForFunction(() => aiDisabled);
  assert.match(await p.textContent('#aiStatus'), /modo manual/);
  await p.selectOption('.card[data-id="n1"] [data-s=cat]', 'arriba');
  assert.equal(await p.evaluate(() => items[0].cat), 'arriba');
}));
test('subir una foto: mide el color y la guarda', () => con({ ropa: [], vista: 'placard' }, async p => {
  const b64 = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#f2efe9'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#1F2A44'; g.fillRect(70, 60, 160, 280); return c.toDataURL('image/png').split(',')[1]; });
  await p.evaluate(() => { uploadCat = "abajo"; });
  await p.setInputFiles('#fileInput', { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await p.waitForFunction(() => items.length === 1);
  assert.deepEqual(await p.evaluate(() => [items[0].cat, cname(items[0])]), ['abajo', 'azul marino']);
  await p.setInputFiles('#fileInput', { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await p.waitForFunction(() => /no son fotos/.test(document.querySelector('#toast').textContent));
  assert.equal(await p.evaluate(() => items.length), 1);
}));
