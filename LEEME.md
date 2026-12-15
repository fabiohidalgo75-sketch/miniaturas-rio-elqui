# Miniaturas individuales · Río Elqui

Un HTML por cada una de las 44 miniaturas del sistema 3D, enfocado solo en el diseño: cómo se ve, qué elementos tiene,
qué se mueve y cómo se comporta en pantalla (proyector, diapositiva, móvil). Sin texto metodológico.

- `index.html`: índice con filtros por etapa, vista y tipo, y búsqueda.
- `NN_EEE-CCC_titulo.html`: una página por miniatura (44). Se recorren con ← →.
- Abre con doble clic; también funciona con servidor (`python -m http.server`). Las fuentes se cargan de internet.

## En cada página
- **Ver:** animada (la escena en vivo, en bucle) o fija (la imagen 1280 × 720).
- **Capas:** tercios, zona segura 90 %, lupa ×3, reiniciar, pantalla completa.
- **En terreno:** simula sala oscura, proyector, luz fuerte y escala de grises.
- **Tamaño:** completa, ½ diapositiva, tarjeta 640 px, móvil 360 px.
- **Etiquetas:** identidad, formato, elementos visuales, movimiento y leyenda; al tocarlas explican qué significan.
- **Paleta:** colores dominantes del dibujo; al tocarlos se copia el código.
- **Usar en una presentación:** link, link limpio (`?embed=1`, solo el lienzo; `&fija=1` para la imagen quieta) y código `<iframe>`.
- Teclas: ← → · A · G · Z · L · P · R · F.

## Regenerar
`python herramientas/generar.py` rehace las 44 páginas. Si la carpeta `Miniaturas_Metodologia_Elqui_3D` está al lado (en el Escritorio), primero vuelve a copiar desde ahí `datos.js`, `img/` y `video/`; si no, usa las copias que ya trae el proyecto.
Las descripciones de diseño están en `herramientas/disenos.py`.
La copia de `video/solo.js` y `video/solo.css` lleva dos ajustes: modo `limpio=1` (sin barra de controles) y apertura con doble clic sin errores.
