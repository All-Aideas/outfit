# Outfit IA: reglas para cualquier IA

1. Leé `STATUS.md` y `MEMORY.md` antes de cambiar algo. Mirá `git status` y no pises cambios de otra sesión.
2. Cada función nueva o cambiada deja un flag: dónde empezó, dónde terminó o dónde se rompió. Sin claves ni datos personales.
3. Cada función tiene su propia prueba, en el lenguaje del proyecto, con un caso bueno y uno que falle. Se conserva y corre en cada cambio.
4. Si algo falla, buscá la causa con el flag. No repitas intentos a ciegas.
5. Cada variable de entorno va en `.env.example`, sin valores reales. `.env` no se lee ni se sube.
6. Al terminar, actualizá `MATRIZ.md`, `STATUS.md` y `BITACORA.md`. Firmá en la bitácora si sos Claude o ChatGPT.
7. Publicar en producción necesita el OK de César.

## De este proyecto
- Pruebas: `npm install` una sola vez y después `npm run qa`. Usan el Chrome o Edge instalado y un placard inventado.
- Función nueva: sumala a la lista «Flags de cada función», al final de `freestyle.html`.
- Para armar la versión publicable: `python tools/build_artifact.py`.
- Nunca subas fotos ni copias del placard. `build/` puede llevarlas adentro y está ignorado.
