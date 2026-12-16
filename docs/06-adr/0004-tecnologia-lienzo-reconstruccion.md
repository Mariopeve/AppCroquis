# ADR-0004: Tecnología del Lienzo 2D Cenital (HTML5 Canvas vs. SVG)

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

> **Nota 2026-12-16:** la implementación actual no usa Lit ni Vaadin: el lienzo se construye con Konva y react-konva; ver [ADR-0013](0013-stack-web-actual-y-motor-de-lienzo.md) y [ADR-0014](0014-espacio-de-trabajo-logico-y-escalado.md).

## Contexto
El lienzo de reconstrucción requiere renderizar vía, marcas viales, cotas métricas y animar hasta 5 vehículos a 50+ FPS con rotaciones suaves e interpolación temporal.

## Decisión
Implementar el lienzo como un **Custom Web Component (Lit / JavaScript ES6)** integrado con Vaadin Flow, empleando la API de **HTML5 Canvas 2D**.
- El servidor Java envía la escena en JSON y calcula las trayectorias interpoladas.
- El cliente ejecuta el bucle de animación con `requestAnimationFrame` en el canvas 2D.
- Las capas estáticas de cotas y vía se pre-renderizan en un offscreen buffer para máximo rendimiento.

## Consecuencias
- Garantiza los 50+ FPS requeridos por `RNF-002` sin sobrecargar el DOM de elementos SVG individuales.
- Desacoplamiento total: el motor gráfico puede ser probado independientemente de Vaadin.
