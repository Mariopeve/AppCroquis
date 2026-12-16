---
tipo: leccion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [escalado, canvas, konva]
---

# No tocar los canvas de Konva desde el DOM: escalar solo con CSS

## Qué pasó

La pizarra mostraba «dos pizarras» superpuestas, trazos de peor calidad y una animación de crecimiento al arrancar.

## Causa

Un `ResizeObserver` modificaba `width`, `height` y estilos de `document.querySelector('canvas')`, es decir, solo del primer canvas del documento. Eso borraba su contenido, perdía su resolución interna y lo dejaba con un tamaño distinto al de la capa de interfaz. A la vez, el `Stage` tenía un `scale` aplicado y la escala empezaba en 1 y se corregía después del primer pintado.

## Regla para no repetirlo

- Nunca redimensionar ni cambiar el estilo de los `<canvas>` que crea Konva.
- Mantener el `Stage` en dimensiones lógicas y escalarlo con `transform: scale()` del contenedor; Konva compensa la escala CSS al leer el puntero.
- Calcular la escala con `useLayoutEffect` antes del primer pintado y ocultar el lienzo hasta tenerla.
- Subir `Konva.pixelRatio` para no perder nitidez.
- Decisión asociada: ADR-0014.

Enlaces: [[lecciones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
