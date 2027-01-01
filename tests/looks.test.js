// Puntaje, elección del look, lavadero y copia de seguridad
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { ROPA, levantar } = require('./ayuda');
let app;
before(async () => { app = await levantar(); });
after(() => app && app.cerrar());
const con = async (op, fn) => { const p = await app.abrir(op); try { return await fn(p); } finally { await p.context().close(); } };

test('puntaje: lo que combina le gana a lo que no', () => con({}, async p => {
  const r = await p.evaluate(() => {
    const i = (cat, type, color, texture = 'liso') => ({ id: type + color, cat, type, color, texture });
    const neg = i('calzado', 'zapatos', '#1A1A1A');
    const bien = scoreOutfit(i('arriba', 'camisa', '#FFFFFF'), i('abajo', 'vestir', '#1F2A44'), neg, i('cinto', 'cuero', '#1A1A1A'), 'oficina');
    const cinto = scoreOutfit(i('arriba', 'camisa', '#FFFFFF'), i('abajo', 'vestir', '#1F2A44'), neg, i('cinto', 'cuero', '#5A3A1E'), 'oficina');
    const mal = scoreOutfit(i('arriba', 'buzo', '#E02020', 'estampado'), i('abajo', 'jogger', '#20A040', 'cuadros'), neg, null, 'oficina');
    return { bien: bien.score, cinto: cinto.score, mal: mal.score, motivos: cinto.cons, malos: mal.cons };
  });
  assert.ok(r.bien >= 85, `camisa blanca y pantalón de vestir en la oficina: ${r.bien}`);
  assert.ok(r.cinto < r.bien && r.motivos.some(m => /Cinto y calzado/.test(m)));
  assert.ok(r.mal < 20, `buzo estampado con jogger a cuadros y zapatos: ${r.mal}`);
  assert.ok(r.malos.length >= 3);
}));
test('looks: 6 distintos, ordenados y sin repetir siempre lo mismo', () => con({}, async p => {
  const r = await p.evaluate(() => ({ uno: buildOutfits(false).list.map(o => ({ s: o.score, ids: o.parts.slice(0, 3).map(x => x.id) })),
    camisas: items.filter(i => i.cat === 'arriba').map(c => { pinned.clear(); pinned.add(c.id); const o = buildOutfits(false).list[0]; pinned.clear(); return { mia: o.parts[0].id === c.id, pant: o.parts[1].id }; }) }));
  assert.equal(r.uno.length, 6);
  assert.equal(new Set(r.uno.map(o => o.ids.join())).size, 6);
  for (const k of [0, 1, 2]) { const n = {}; r.uno.forEach(o => { n[o.ids[k]] = (n[o.ids[k]] || 0) + 1; }); assert.ok(Object.keys(n).length >= 3, 'muy poca variedad'); }
  assert.ok(r.camisas.every(c => c.mia), 'si elijo una prenda, tiene que estar en el look');
  assert.ok(new Set(r.camisas.map(c => c.pant)).size >= 2, 'con cualquier camisa recomienda el mismo pantalón (falla de la v0.9)');
}));
test('sin una categoría avisa cuál falta, no se rompe', () => con({ ropa: ROPA.filter(i => i.cat !== 'calzado') }, async p => {
  assert.deepEqual(await p.evaluate(() => buildOutfits(false).error), ['calzado']);
  assert.match(await p.textContent('#lookCard'), /Faltan prendas/);
}));
test('me lo pongo: la camisa usada sale, y deshacer la devuelve', () => con({}, async p => {
  const id = await p.evaluate(() => looks[featured].parts[0].id);
  const sale = () => p.evaluate(x => { const l = []; for (let k = 0; k < 5; k++) l.push(...buildOutfits(true).list.flatMap(o => o.parts.map(q => q.id))); return l.includes(x); }, id);
  await p.click('#wear');
  assert.equal(await p.evaluate(x => isDirty(items.find(i => i.id === x)), id), true);
  assert.equal(await sale(), false, 'sugiere ropa usada');
  await p.click('#unwear');
  assert.equal(await p.evaluate(x => isDirty(items.find(i => i.id === x)), id), false);
}));
test('lavadero: lo que está en el lavadero no se sugiere, y vuelve al marcarlo limpio', () => con({ vista: 'placard' }, async p => {
  const carta = p.locator('.card[data-id="p4"]');
  const esta = () => p.evaluate(() => { const l = []; for (let k = 0; k < 8; k++) l.push(...buildOutfits(true).list.flatMap(o => o.parts.map(q => q.id))); return l.includes('p4'); });
  assert.equal(await esta(), true);
  await carta.locator('[data-a=wash]').click();
  assert.equal(await esta(), false);
  await p.locator('.card[data-id="p4"] [data-a=back]').click();
  assert.equal(await esta(), true);
  assert.ok((await p.evaluate(() => FLAGS.filter(f => f.nombre === 'Lavadero').map(f => f.estado))).includes('ok'));
}));
test('copia de seguridad: exportar, perder todo e importar deja lo mismo', () => con({ vista: 'placard' }, async p => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#exportBtn')]);
  const archivo = await d.path(), copia = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  assert.equal(copia.items.length, ROPA.length);
  await p.evaluate(() => { items.forEach(i => dbDel(i.id)); items = []; renderPlacard(); });
  await p.setInputFiles('#importInput', { name: 'copia.json', mimeType: 'application/json', buffer: fs.readFileSync(archivo) });
  await p.waitForFunction(n => items.length === n, ROPA.length);
  assert.deepEqual(await p.evaluate(() => items.map(i => [i.id, i.cat, i.type, i.color]).sort()), ROPA.map(i => [i.id, i.cat, i.type, i.color]).sort());
  await p.waitForTimeout(300);
  assert.equal((await p.evaluate(() => dbAll())).length, ROPA.length, 'tiene que quedar guardado en el navegador');
}));
test('copia de seguridad: un archivo que no sirve avisa y no borra nada', () => con({ vista: 'placard' }, async p => {
  await p.setInputFiles('#importInput', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hola":1}') });
  await p.waitForFunction(() => /no es una copia/.test(document.querySelector('#toast').textContent));
  assert.equal(await p.evaluate(() => items.length), ROPA.length);
  assert.ok(await p.evaluate(() => FLAGS.some(f => f.nombre === 'Importar copia' && f.estado === 'error')));
}));
