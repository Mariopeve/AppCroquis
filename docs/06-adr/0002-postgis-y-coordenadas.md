# ADR-0002: Manejo de Geometría y Coordenadas Locales vs. PostGIS

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
Los accidentes de tráfico se documentan mediante triangulación y acotación métrica local euclídea (metros respecto a bordillos o farolas). A nivel macro, el siniestro se sitúa en un punto geográfico municipal (ETRS89 / WGS84). Se debe decidir si usar tipos nativos geométricos de PostGIS o modelar coordenadas locales cartesianas en PostgreSQL estándar.

## Decisión
1. **Escena y Croquis 2D:** Utilizar coordenadas métricas cartesianas locales ($X, Y$ en metros como `DECIMAL(7,2)`) almacenadas en PostgreSQL estándar. No requiere extensión PostGIS para la operativa local de croquis.
2. **Ubicación Macro del Siniestro:** Almacenar latitud y longitud en campos decimales `DECIMAL(9,6)`.
3. Se posterga la introducción obligatoria de PostGIS hasta que en fases futuras se requiera análisis geoespacial SIG municipal o mapa de calor de accidentalidad.

## Consecuencias
- Simplifica el entorno de base de datos en desarrollo y pruebas con Testcontainers (imagen estándar `postgres:16-alpine`).
- Evita complejidad innecesaria de dependencias GIS en Fase 1.
