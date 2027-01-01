# Outfit IA

**Tu estilista personal con IA:** le subís fotos de tu ropa y te arma el look del día en un maniquí, solo con lo que tenés limpio.

![Demo de Outfit IA: elijo la ocasión, fijo una camisa y veo los looks en el maniquí](media/outfit-ia-demo.gif)

> 🎬 También está en video: [`media/outfit-ia-demo.mp4`](media/outfit-ia-demo.mp4) (19 segundos).

---

## Probar la app

La app está publicada como **Artifact de Claude**:

### 👉 https://claude.ai/artifact/WAHcqyDKHMDfTxtrnKeWr4

**Es privada.** Para usarla necesitás:
1. Una **cuenta de Claude** (sirve la gratuita o cualquier plan).
2. Que te **dé acceso**. Pedilo abriendo un *issue* en este repositorio o escribiéndome por LinkedIn.

Cuando la usás, Claude responde **con tu propia cuenta**. No gastás mi uso ni yo el tuyo.

---

## Qué hace

| Sección | Para qué sirve |
|---|---|
| **Looks** | Elegís la ocasión (casual, oficina, elegante, deportivo) y ves el mejor look en el maniquí, con la foto de cada prenda al costado, a la altura de su parte del cuerpo. **Otra** pasa al siguiente look. |
| **Conjunto** | Te sacás una foto de cuerpo entero y te dice qué tal combina, por qué, y qué prenda tuya lo mejora. |
| **Mi placard** | Tu ropa. Subís todas las fotos juntas y la IA ordena cada una (camisa, pantalón, calzado o cinto). Desde acá mandás prendas al lavadero. |
| **Revisar** | Ves lo que leyó la IA y lo corregís, con opciones o con tus palabras ("jean blanco roto, rayas celestes finas"). Nada se guarda hasta que tocás **Guardar**. |
| **Recomendaciones** | Qué prenda te conviene comprar primero, qué fotos conviene volver a sacar y lo que usaste los últimos días. |
| **Cómo funciona** | Todas las reglas de estilo, la paleta de colores y la formalidad de cada prenda, a la vista. |

Además:
- **Lavadero:** la ropa que mandaste a lavar no aparece en los looks.
- **"Hoy quiero usar esta camisa":** elegís una prenda y arma el resto alrededor.
- **Fotos de detalle:** un primer plano de la tela para que el color y las rayas salgan exactos. No se muestra; es para la IA.
- **Aprende de vos:** cada prenda que corregís pasa a ser un ejemplo para leer mejor las próximas.
- **Maniquí realista:** se viste con la tela real de tus fotos, con volumen, pliegues y el dibujo exacto (rayas verticales u horizontales, finas o gruesas, cuadros).

---

## Cómo funciona por dentro

La app separa dos cosas: **entender** la ropa (eso lo hace la IA) y **decidir** qué combina (eso lo hacen reglas fijas y explicables).

```
 Fotos y textos ──► IA (entiende) ──► tipo, color, dibujo ──► Reglas de estilo (deciden) ──► Look + puntaje + por qué
```

### La IA: Claude con tu cuenta, sin API key
- **Abierta desde claude.ai (Artifact):** las fotos y los textos los lee **Claude** (pide **Opus 5.5**; si tu plan no lo permite, responde el modelo más capaz disponible). Usa la capacidad `sample` de los Artifacts, que consulta a Claude **con la suscripción de quien la usa**. No hay API key ni costo por token.
- **Abierta como archivo (`freestyle.html` con doble clic):** usa un modelo de visión local, **CLIP**, que corre en el navegador con [transformers.js](https://github.com/huggingface/transformers.js). Gratis y sin internet después de la primera descarga.
- Lo que corregís vos **siempre gana** sobre la IA.

### Las reglas: fijas y a la vista
Cada look arranca en 30 puntos y suma o resta según reglas de estilo:
- Colores fuertes.
- Qué pantalón va con cada color de arriba.
- Contraste entre arriba y abajo.
- Cinto de la misma familia que el calzado.
- Formalidad de cada prenda contra la de la ocasión.
- Dibujos que compiten entre sí.

Están todas, con sus valores, en la sección **Cómo funciona → Los criterios** de la app.

---

## ¿Cuánto cuesta?

| | |
|---|---|
| Usarla en claude.ai | Sale de **tu plan de Claude**, como cualquier mensaje. Si llegás al límite del plan, avisa y esperás a que se renueve. No se cobra extra (salvo que tengas activado el uso extra pago en tu cuenta). |
| Usarla como archivo | Gratis. La IA corre en tu compu. |
| Armar looks, tocar **Otra**, el puntaje y las recomendaciones | Nunca usa IA: es gratis siempre. |

---

## Privacidad

- **Tu ropa queda en tu navegador** (IndexedDB). No hay servidor ni base de datos en la nube.
- **No se sube nada a Google Drive ni a otros servicios.**
- Con Claude, las fotos viajan a Claude **solo en el momento en que las analiza**, igual que si se las mandaras en un chat.
- En **Mi placard → Copia de seguridad** exportás e importás tu placard en un archivo `.json`.

---

## Usarla en tu compu (sin claude.ai)

1. Descargá este repositorio.
2. Abrí `freestyle.html` con doble clic (Chrome o Edge).
3. Listo. La primera vez baja el modelo de IA local (unos 150 MB).

---

## Publicar tu propia versión en claude.ai

```bash
python tools/build_artifact.py
```

Esto genera `build/outfit-ia.html` a partir de `freestyle.html`:
- incrusta los íconos (claude.ai no deja cargarlos de afuera);
- saca la envoltura del documento, porque claude.ai pone la suya.

Después publicalo como Artifact desde [Claude Code](https://claude.com/claude-code) con las capacidades `sample` (con imágenes) y `downloads`.

Para incluir un placard que se cargue solo la primera vez, pasale la copia exportada:

```bash
python tools/build_artifact.py --seed freestyle-backup-AAAA-MM-DD.json
```

⚠️ **Ojo:** con `--seed`, las fotos quedan dentro de la página. Cualquiera con acceso las ve.

---

## Estructura

```
freestyle.html            La app completa (HTML, CSS y JS en un solo archivo)
tools/build_artifact.py   Arma la versión para claude.ai
tools/vendor/             Íconos Phosphor (MIT), para incrustarlos
tests/                    Pruebas (npm install una vez, después npm run qa)
media/                    Demo en GIF y MP4
README.md                 Este archivo
STATUS.md                 Qué está hecho, versión por versión
MEMORY.md                 Decisiones de diseño y dónde está cada cosa en el código
```

---

## Cómo se hizo

La construí en dos días conversando con **Claude Code**: yo contaba qué quería y qué no me gustaba, y la app iba cambiando versión a versión (el detalle está en [STATUS.md](STATUS.md)).

**Tecnologías:**
- HTML, CSS y JavaScript sin frameworks.
- [Claude](https://claude.ai) vía Artifacts.
- [CLIP](https://huggingface.co/Xenova/clip-vit-base-patch32) con [transformers.js](https://github.com/huggingface/transformers.js).
- Tipografía [Geist](https://fonts.google.com/specimen/Geist) e íconos [Phosphor](https://phosphoricons.com) (MIT).
- Sistema visual basado en la skill [`landing-page-design`](https://github.com/elayadesign/ai-design-skills).
