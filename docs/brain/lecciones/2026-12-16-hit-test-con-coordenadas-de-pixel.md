---
tipo: leccion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [coordenadas, konva, seleccion]
---

# `getIntersection` necesita coordenadas de píxel, no lógicas

## Qué pasó

Para seleccionar un vehículo o un escenario había que pulsar bastante a la derecha y abajo de su dibujo. El borrador fallaba por el mismo motivo.

## Causa

Se llamaba a `stage.getIntersection(pos)` con `pos` obtenido de `getRelativePointerPosition()` (coordenadas lógicas, ya divididas por la escala). La función espera la posición en píxeles del `Stage`. Con escala distinta de 1, la zona de impacto se desplazaba.

## Regla para no repetirlo

- `getIntersection()` recibe `stage.getPointerPosition()`.
- `getRelativePointerPosition()` se usa solo para obtener coordenadas lógicas que se guardan en los elementos.
- No corregir el desfase con desplazamientos manuales por objeto: unificar el sistema de coordenadas.

Enlaces: [[lecciones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
