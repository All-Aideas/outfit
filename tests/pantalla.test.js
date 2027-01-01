// QA de pantalla: cada vista en compu, tablet y celular. Están los botones, hacen algo y nada se corta.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { VISTAS, ANCHOS, levantar } = require('./ayuda');
let app;
before(async () => { app = await levantar(); });
after(() => app && app.cerrar());
const con = async (op, fn) => { const p = await app.abrir(op); try { return await fn(p); } finally { await p.context().close(); } };
const PARTES = {
  looks: ['#ocasion .chip', '.toggle', '#go', '#lookCard svg', '#shuffle', '#wear', '#detailWrap .reasons', '.alt'],
  conjunto: ['#comboCamBtn', '#comboFileBtn'],
  placard: ['.card [data-a=fix]', '.card [data-a=wash]', '.card [data-a=use]', '.card [data-a=del]', '#exportBtn', '#importBtn'],
  revisar: ['#view-revisar h1, #view-revisar h2'], recos: ['#view-recos h1, #view-recos h2'], ayuda: ['#view-ayuda h1, #view-ayuda h2', '#faq'], como: ['#view-como h1, #view-como h2'],
};
for (const vista of VISTAS) for (const ancho of ANCHOS) test(`${vista} a ${ancho} px: completa, sin cortes y legible`, () => con({ vista, ancho }, async p => {
  const r = await p.evaluate(({ vista, partes }) => {
    const raiz = document.getElementById('view-' + vista), W = document.documentElement.clientWidth;
    const ve = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && !e.matches('input[type=checkbox]'); };
    const quien = e => `${e.tagName.toLowerCase()}#${e.id}.${typeof e.className === 'string' ? e.className : ''} «${e.textContent.trim().slice(0, 30)}»`;
    const recortado = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowX !== 'visible') return true; return false; };
    const todos = [...raiz.querySelectorAll('*')].filter(e => ve(e) && !e.closest('svg'));
    return {
      visible: ve(raiz), sobra: document.documentElement.scrollWidth - W,
      faltan: partes.filter(s => ![...document.querySelectorAll(s)].some(ve)),
      fuera: todos.filter(e => { const b = e.getBoundingClientRect(); return (b.right > W + 1 || b.left < -1) && !recortado(e); }).map(quien).slice(0, 5),
      cortados: todos.filter(e => e.matches('button, a.btn') && e.scrollWidth > e.clientWidth + 2).map(quien).slice(0, 5),
      sinNombre: todos.filter(e => e.matches('button, a') && !(e.textContent.trim() || e.getAttribute('aria-label'))).map(quien),
      sinAlt: todos.filter(e => e.matches('img:not([alt])')).map(quien),
      chicos: todos.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 10).map(quien).slice(0, 5),
      errores: FLAGS.filter(f => f.estado === 'error'),
    };
  }, { vista, partes: PARTES[vista] });
  assert.equal(r.visible, true);
  assert.equal(r.sobra, 0, 'la página se va de costado');
  for (const k of ['faltan', 'fuera', 'cortados', 'sinNombre', 'sinAlt', 'chicos', 'errores']) assert.deepEqual(r[k], [], k);
}));
test('looks: ocasión, cinto y Otra cambian lo que se ve', () => con({}, async p => {
  await p.click('#ocasion .chip[data-v="oficina"]');
  assert.match(await p.textContent('#lookCard'), /Oficina/);
  const n = await p.evaluate(() => featured);
  await p.click('#shuffle');
  assert.equal(await p.evaluate(() => featured), n + 1);
  const con4 = await p.evaluate(() => looks[0].parts.length);
  await p.evaluate(() => document.querySelector('#useBelt').click());
  assert.notEqual(await p.evaluate(() => looks[0].parts.length), con4);
}));
for (const ancho of [390, 768]) test(`menú a ${ancho} px: abre y lleva a cada vista`, () => con({ ancho }, async p => {
  for (const v of VISTAS) {
    await p.click('#menuBtn');
    assert.ok(await p.isVisible(`.mobile-panel a[href="#${v}"]`), `${v} no está en el menú`);
    await p.click(`.mobile-panel a[href="#${v}"]`);
    await p.waitForFunction(x => document.getElementById('view-' + x).classList.contains('on') && !document.body.classList.contains('menu-open'), v);
  }
}));
test('placard: borrar pide confirmación y Cancelar no borra', () => con({ vista: 'placard' }, async p => {
  const n = await p.evaluate(() => items.length), c = '.card[data-id="p0"] ';
  await p.click(c + '[data-a=del2]');
  await p.click(c + '[data-a=no]');
  assert.equal(await p.evaluate(() => items.length), n);
  await p.click(c + '[data-a=del2]');
  await p.click(c + '[data-a=yes]');
  assert.equal(await p.evaluate(() => items.length), n - 1);
}));
test('placard: Corregir abre la ficha y Usar hoy arma el look con esa prenda', () => con({ vista: 'placard' }, async p => {
  await p.click('.card[data-id="p3"] [data-a=fix]');
  assert.ok(await p.isVisible('dialog[open]'));
  await p.keyboard.press('Escape');
  await p.click('.card[data-id="p3"] [data-a=use]');
  await p.waitForFunction(() => document.getElementById('view-looks').classList.contains('on'));
  assert.equal(await p.evaluate(() => looks.every(o => o.parts[0].id === 'p3')), true);
}));
test('flags: si una función se rompe, el cartel dice cuál y el error sigue su camino', () => con({}, async p => {
  const r = await p.evaluate(async () => {
    const rota = conFlag('Función de prueba', () => { throw new Error('rotura'); }), lenta = conFlag('Lenta de prueba', async () => { throw new Error('sin red'); });
    let a = 0, b = 0; try { rota(); } catch (e) { a = 1; } try { await lenta(); } catch (e) { b = 1; }
    return { a, b, f: FLAGS.filter(x => x.estado === 'error').map(x => [x.nombre, x.error, /línea \d+/.test(x.donde)]), c: document.getElementById('flagsCartel').textContent };
  });
  assert.deepEqual([r.a, r.b], [1, 1]);
  assert.deepEqual(r.f, [['Función de prueba', 'rotura', true], ['Lenta de prueba', 'sin red', true]]);
  assert.match(r.c, /Función de prueba/);
  assert.ok(await p.evaluate(() => FLAGS_CUENTA.Puntaje > 0));
}));
