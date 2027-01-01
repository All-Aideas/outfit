# Pruebas y riesgos · Outfit IA

Se corren todas con `npm run qa`. Usan un placard inventado y un Claude simulado: no tocan tu ropa ni gastan uso. También corren solas en GitHub con cada cambio.

| Función | Prueba | Riesgo si falla | Último resultado |
|---|---|---|---|
| Leer prendas con la IA | `tests/ia.test.js` | Prenda mal clasificada | pasa (01/01/2027) |
| Subir fotos | `tests/ia.test.js` | No se guarda la prenda | pasa (01/01/2027) |
| Puntaje y elección del look | `tests/looks.test.js` | Recomienda siempre lo mismo (ya pasó en v0.9) | pasa (01/01/2027) |
| Me lo pongo y deshacer | `tests/looks.test.js` | Sugiere ropa usada | pasa (01/01/2027) |
| Lavadero | `tests/looks.test.js` | Sugiere ropa sucia | pasa (01/01/2027) |
| Copia de seguridad | `tests/looks.test.js` | Se pierde el placard | pasa (01/01/2027) |
| Armar la versión publicable | `tests/publicable.test.js` | Se publica código distinto al del repo | pasa (01/01/2027) |
| Cada vista a 1440, 1024, 768 y 390 px | `tests/pantalla.test.js` | Algo cortado o un botón que desapareció | pasa (01/01/2027) |
| Menú, borrar, corregir y usar hoy | `tests/pantalla.test.js` | Botón que no hace nada | pasa (01/01/2027) |
| Flags | `tests/pantalla.test.js` | Algo se rompe y no se sabe dónde | pasa (01/01/2027) |
| Acierto de la IA con fotos reales | falta | Lee mal tu ropa | sin prueba |
| Analizar una foto de cuerpo entero | falta | Conjunto mal leído | sin prueba |
| Sincronizar entre dispositivos | falta | Placard distinto en cada uno | sin prueba |
