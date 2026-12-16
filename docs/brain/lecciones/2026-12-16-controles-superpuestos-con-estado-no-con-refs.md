---
tipo: leccion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [arrastre, estado, react]
---

# Los controles que acompañan a un objeto deben depender de estado de React

## Qué pasó

Los botones de rotación se quedaban en su sitio mientras se arrastraba el vehículo.

## Causa

La posición en vivo del arrastre se guardaba solo en un `ref`, que no provoca un nuevo render. Los botones solo se recolocaban al soltar. Además, los botones tenían el mismo `id` que el vehículo, lo que ensucia las búsquedas por `id` en Konva y la lógica de selección.

## Regla para no repetirlo

- Cualquier elemento que deba moverse con un objeto durante el arrastre lee su posición de estado de React (en `onDragMove`) o se coloca dentro del mismo grupo.
- Los `id` de nodos de Konva son únicos; los controles auxiliares usan `name`.

Enlaces: [[lecciones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
