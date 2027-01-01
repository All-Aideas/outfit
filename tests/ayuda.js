// Abre la app en un Chrome real, sin ventana, con un placard inventado. Nunca usa tus fotos ni tu copia.
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright-core');

const RAIZ = path.join(__dirname, '..');
const APP = path.join(RAIZ, 'freestyle.html');
const VISTAS = ['looks', 'conjunto', 'placard', 'revisar', 'recos', 'ayuda', 'como'];
const ANCHOS = [1440, 1024, 768, 390];
// [categoría, tipo, color, textura]
const ROPA = [
  ['arriba', 'camisa', '#FFFFFF', 'liso'], ['arriba', 'camisa', '#8DB8E0', 'rayas'], ['arriba', 'remera', '#1A1A1A', 'liso'], ['arriba', 'chomba', '#7A1F2B', 'liso'],
  ['abajo', 'jean', '#3B5B8C', 'liso'], ['abajo', 'chino', '#C6B08A', 'liso'], ['abajo', 'vestir', '#1F2A44', 'liso'],
  ['calzado', 'zapatillas', '#FFFFFF', 'liso'], ['calzado', 'zapatos', '#1A1A1A', 'liso'], ['calzado', 'mocasines', '#5B3A22', 'liso'],
  ['cinto', 'cuero', '#1A1A1A', 'liso'], ['cinto', 'cuero', '#5A3A1E', 'liso'],
].map(([cat, type, color, texture], i) => ({ id: `p${i}`, cat, type, color, texture }));

async function levantar(archivo = APP) {
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(archivo)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}/`;
  let nav, motivo;
  for (const channel of ['chrome', 'msedge']) { try { nav = await chromium.launch({ channel }); break; } catch (e) { motivo = e; } }
  if (!nav) { srv.close(); throw new Error(`No encontré Chrome ni Edge para probar: ${motivo.message.split('\n')[0]}`); }
  return {
    async abrir({ vista = 'looks', ancho = 1440, ropa = ROPA, antes } = {}) {
      const ctx = await nav.newContext({ viewport: { width: ancho, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
      await ctx.route('**/*', r => (r.request().url().startsWith(url) ? r.continue() : r.abort()));   // sin internet
      const p = await ctx.newPage();
      if (antes) await antes(p);
      await p.goto(url, { waitUntil: 'load' });
      await p.waitForFunction(() => db !== null);
      // Foto inventada: un fondo claro con un rectángulo del color de la prenda
      await p.evaluate(lista => {
        items = lista.map(x => { const c = document.createElement('canvas'); c.width = 120; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#e9e4da'; g.fillRect(0, 0, 120, 160); g.fillStyle = x.color; g.fillRect(25, 25, 70, 110);
          return { ...x, img: c.toDataURL('image/png'), swatch: makeSwatch(c, [.2, .15, .8, .85]), bbox: [.2, .15, .8, .85], confirmed: true, manual: true, manualTex: true, colorManual: true, photoIssues: [], av: ANALYSIS_V, mv: MEASURE_V, added: '2026-01-01T00:00:00Z' }; });
        items.forEach(i => dbPut(i));
      }, ropa);
      await p.evaluate(v => { location.hash = v; show(v); }, vista);
      await p.waitForTimeout(400);
      return p;
    },
    async cerrar() { await nav.close(); srv.closeAllConnections(); srv.close(); },
  };
}
module.exports = { RAIZ, APP, VISTAS, ANCHOS, ROPA, levantar };
