---
tipo: leccion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [eventos, konva, rotacion]
---

# `preventDefault()` en `pointerdown` impide que Konva dispare `onClick`

## Qué pasó

Los botones de rotación del vehículo no hacían nada al pulsarlos.

## Causa

Los manejadores de `onPointerDown` de los botones llamaban a `e.evt.preventDefault()`. Según la especificación, eso suprime los eventos de ratón de compatibilidad (`mousedown`, `mouseup`). En Konva 10, `onClick` solo se dispara a partir de eventos de ratón; con eventos de puntero el evento equivalente es `pointerclick`. Resultado: el clic nunca llegaba.

## Regla para no repetirlo

- No llamar a `preventDefault()` en `pointerdown` de nodos de Konva; para impedir que el evento llegue al `Stage` basta `e.cancelBubble = true`.
- Para acciones de clic, usar `onPointerClick` (o `onClick`/`onTap` sin `preventDefault`, pero nunca ambos a la vez para no duplicar la acción).
- Comprobar el comportamiento en un navegador real, no solo que el botón sea visible.

Enlaces: [[lecciones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
