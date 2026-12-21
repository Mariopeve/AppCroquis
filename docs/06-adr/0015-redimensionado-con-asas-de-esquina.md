# ADR-0015: Redimensionado proporcional con asas de esquina propias

- **Estado:** Propuesta (implementada y comprobada con pruebas automatizadas; pendiente de validación visual y ratificación por el responsable del proyecto)
- **Fecha:** 2026-12-21
- **Decisores:** Responsable del proyecto

## Contexto

El `Transformer` de Konva existía en la capa de interfaz pero nunca se conectaba a ningún nodo (no se llamaba a `.nodes()`), por lo que no aparecían anclas. Además:

- Los grupos de vehículos incluyen una zona de interacción invisible 1,5x mayor que su marco naranja (0,95x), así que un `Transformer` habría medido una geometría distinta de la visible.
- Pulsar un ancla se interpretaba en el `Stage` como pulsar el fondo (deselección).
- `boundBoxFunc` devolvía `oldBox` al alcanzar un límite, provocando bloqueos y saltos.
- La aplicación persiste `width`/`height`, no escalas.

## Decisión

Se elimina el `Transformer` y se dibujan **cuatro asas propias** (`Rect` naranja `#D57340`, 11 px lógicos; menores si el marco es muy pequeño) en `ui-layer`, posicionadas desde el estado de React sobre las esquinas del marco de selección (0,95x en vehículos, 1x en escenarios).

- Al arrastrar un asa se calcula (`computeCornerResize`, en `src/utils/geometry.ts`) el ancho proyectando el puntero sobre la diagonal del marco, en el sistema local del objeto. La esquina opuesta queda fija por construcción, la proporción se conserva y el ancho se limita a los mínimos y máximos (vehículos 0,5x-4x, escenarios 0,25x-3x) sin saltos.
- Durante el gesto solo cambia un borrador (`resizeDraft`); al soltar se hace un único `onCommit` con `x`, `y`, `width` y `height` (una entrada de historial). `Escape` cancela.
- Los eventos de las asas detienen la propagación al `Stage`, que no las interpreta como clic en el fondo.
- Formato `.croquispr` sin cambios.

## Consecuencias

- Funciona con cualquier rotación, también la importada desde archivo.
- En objetos de tamaño mínimo (p. ej. motocicleta 15x30) las asas se reducen a 5 px y ocupan buena parte del objeto.
- El cursor de redimensionado (`nwse`/`nesw`) es una aproximación para rotaciones que no son múltiplos de 90°.
