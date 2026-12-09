# ADR-0007: Motor de Generación y Compilación de Informes PDF

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
El informe técnico oficial en PDF debe generarse en servidor con membrete de la Policía Local, textos tabulados de evidencias, croquis cenital rasterizado a alta resolución y fórmulas cinemáticas.

## Decisión
Utilizar la librería de código abierto **OpenPDF** (fork mantenido de iText 2 bajo licencia LGPL/MPL) junto con un renderizador de gráficos Java2D para incrustar el croquis vectorial en el documento.

## Consecuencias
- Licencia permisiva sin costes de royalties para el ayuntamiento.
- Generación rápida y determinista en el servidor sin necesidad de levantar navegadores headless como Chromium.
