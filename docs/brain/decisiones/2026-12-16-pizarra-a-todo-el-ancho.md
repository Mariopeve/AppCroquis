---
tipo: decision
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [decisiones, lienzo, escalado]
---

# 2026-12-16: Pizarra a todo el ancho y escalado por CSS

Contexto y debate previo a [[../../06-adr/0014-espacio-de-trabajo-logico-y-escalado|ADR-0014]]. La fuente de verdad formal es `docs/`.

## Petición

Tras corregir los fallos de la pizarra, el responsable pidió que se adaptara no solo en altura sino también en anchura, para eliminar las bandas vacías a los lados (con una captura de cómo estaba y cómo debía quedar).

## Alternativas

1. Mantener 1200x800 con escala «contain» y márgenes laterales: simple, deja bandas vacías. Descartada por el responsable.
2. Escalar con el `scale` del `Stage`: exige convertir coordenadas y ajustar la exportación; origen de los fallos previos.
3. Espacio lógico adaptable con escala solo por CSS (elegida): siempre se ve el área base de 1200x800 y el sobrante se convierte en lienzo.

## Consecuencias aceptadas / abiertas

- Aceptado: las coordenadas guardadas no cambian y los ficheros antiguos siguen funcionando.
- Abierto: el tamaño exportado depende de la ventana; decidir si se fija a 1200x800 o se recorta al contenido.
- Abierto: el contenido dibujado en la zona extra queda fuera de la vista si se reduce la ventana (no se pierde).

Estado de confirmación: implementada y confirmada por el responsable el 2026-12-16; ADR-0014 queda como propuesta pendiente de ratificación.

Enlaces: [[decisiones/README]], [[sesiones/2026-12-16-correccion-pizarra-konva]]
