# Revisión de calidad

Desde la raíz ejecutá `python scripts/cierre.py`. El control comprueba los documentos de trabajo, las reglas compartidas y los archivos de prueba registrados. Ante un error indica la etapa y el motivo. No cambia ramas ni publica.

Usar las pruebas instaladas con datos de control. No copiar recursos privados ni cambiar permisos de publicación.

Antes de cerrar una función, documentá el comportamiento esperado, conservá pruebas de éxito, error y borde y registrá su riesgo. Agregá señales de inicio, fin y error con ubicación y causa segura, sin datos privados. En interfaces comprobá acciones, contraste y recortes a 1440, 768 y 390 píxeles. Registrá en estado, memoria y bitácora qué se comprobó y qué queda pendiente. Verificá que el commit de la rama revisada corresponda con la copia local.

🟢 ChatGPT · 01/01/2027
