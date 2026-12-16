# ADR-0014: Espacio de trabajo lógico, escalado y coordenadas del lienzo

- **Estado:** Propuesta (implementada y comprobada manualmente el 2026-12-16; pendiente de ratificación por el responsable del proyecto)
- **Fecha:** 2026-12-16
- **Decisores:** Responsable del proyecto

## Contexto

Antes de esta decisión la pizarra mostraba varios fallos relacionados (selección desplazada hacia la derecha, borrador irregular, botones de rotación inoperantes, aspecto de «dos pizarras», animación de crecimiento al arrancar). Las causas encontradas en el código fueron:

- El `Stage` de Konva tenía 1200x800 px con un `scale` aplicado, y además se cambiaban a mano el tamaño y la resolución del primer `<canvas>` del documento, lo que dejaba capas con tamaños distintos.
- A `getIntersection()` se le pasaban coordenadas lógicas en lugar de píxeles del `Stage`.
- La escala empezaba en 1 y se corregía después del primer pintado.

Además, el responsable pidió que la pizarra aproveche todo el espacio disponible, también en horizontal, sin deformarse.

## Opciones consideradas

1. **`scale` del `Stage` de Konva:** obliga a convertir coordenadas en cada interacción y a ajustar la exportación. Es la fuente de los fallos anteriores.
2. **Tamaño fijo 1200x800 con escala «contain» y márgenes laterales:** simple, pero deja bandas vacías a los lados (descartada por el responsable).
3. **Espacio lógico adaptable con escala por CSS (elegida).**

## Decisión

- El `Stage` mide `ancho x alto` **lógicos**, calculados como (tamaño del contenedor) / (escala).
- La escala es `min(ancho_contenedor / 1200, alto_contenedor / 800)`: siempre se ve como mínimo el área base de 1200x800 y el espacio sobrante en cualquier eje se convierte en lienzo adicional. No hay deformación.
- La escala se aplica **solo con CSS** (`transform: scale()` en el `Stage`, dentro de un contenedor `.canvas-fit` del tamaño visible). Konva no recibe `scale`, y calcula él mismo la posición del puntero compensando la escala CSS, de modo que las coordenadas leídas ya son lógicas.
- La escala se calcula con `useLayoutEffect` antes del primer pintado y se recalcula con `ResizeObserver`; hasta entonces el lienzo permanece oculto (`visibility: hidden`), por lo que no hay animación de crecimiento.
- Konva se configura con `pixelRatio = max(2, devicePixelRatio)` para que el escalado CSS no degrade la nitidez.
- Las coordenadas guardadas son lógicas con origen en la esquina superior izquierda; los ficheros `.croquispr` existentes siguen siendo válidos.
- `getIntersection()` recibe `getPointerPosition()` (píxeles); `getRelativePointerPosition()` se usa solo para obtener coordenadas lógicas que se almacenan.
- Está prohibido modificar desde el DOM los `<canvas>` que crea Konva.

## Consecuencias

- La exportación usa `stage.width()` y `stage.height()`: el tamaño de la imagen exportada **depende del tamaño de la ventana** en el momento de exportar. **[Pendiente de decidir: fijar 1200x800 o recortar al contenido.]**
- Si se reduce la ventana, el contenido dibujado en la zona extra queda fuera de la vista, pero no se pierde.
- El contenedor ocupa el espacio bajo la barra de herramientas (`.app` con altura de la ventana, `.app-main` en flex) con un margen de 1 rem.
- Las reglas de eventos y sincronización de controles asociadas se recogen en `docs/brain/lecciones/` y en `AGENTS.md` §12.

## Referencias

- [ADR-0013](0013-stack-web-actual-y-motor-de-lienzo.md)
- [Estado actual de la implementación](../05-arquitectura/estado-actual-croquispr.md)
- [Sesión 2026-12-16](../brain/sesiones/2026-12-16-correccion-pizarra-konva.md)
