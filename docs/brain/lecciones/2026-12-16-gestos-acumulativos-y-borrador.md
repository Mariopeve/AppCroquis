---
tipo: leccion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [borrador, gestos, historial]
---

# Gestos que acumulan resultados: no sobrescribir en cada movimiento (borrador)

## Qué pasó

El borrador no borraba, o borraba de forma irregular.

## Causa

- En cada `pointermove` se sustituía el conjunto de elementos a borrar por uno nuevo; al soltar solo contaba el último movimiento, normalmente vacío.
- Solo se comprobaba el píxel exacto bajo el puntero: con trazos de 1 a 4 px o movimientos rápidos se «saltaba» el trazo.
- Si se soltaba el botón fuera de la pizarra, el gesto quedaba sin cerrar.

## Regla para no repetirlo

- Acumular (`add`) sobre el conjunto del gesto y confirmar una sola vez al soltar, en una sola entrada del historial.
- Detectar el impacto geométricamente sobre el tramo recorrido entre dos eventos (`strokeHitBySegment`), no solo en el punto actual.
- Escuchar `pointerup` y `pointercancel` en `window` para terminar el gesto aunque se suelte fuera.
- Dar feedback visual (atenuar) mientras se arrastra.

Enlaces: [[lecciones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
