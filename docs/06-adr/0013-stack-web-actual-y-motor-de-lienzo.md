# ADR-0013: Stack web actual y motor de lienzo (React + Konva)

- **Estado:** Propuesta (implementada y comprobada manualmente el 2026-12-16; pendiente de ratificación por el responsable del proyecto)
- **Fecha:** 2026-12-16
- **Decisores:** Responsable del proyecto

## Contexto

La implementación actual de CroquisPR es una aplicación web de cliente, sin backend ni base de datos, que se ejecuta íntegramente en el navegador. No usa Java, Spring Boot, Vaadin ni PostgreSQL, que son el stack de la documentación histórica RVAT ([ADR-0001](0001-stack-tecnologico.md)). El lienzo, que el [ADR-0004](0004-tecnologia-lienzo-reconstruccion.md) planteaba como Web Component Lit dentro de Vaadin, se resolvió con una librería de canvas. `AGENTS.md` mantenía la elección de librería como «en evaluación».

## Opciones consideradas

1. **Konva + react-konva:** modelo declarativo (los elementos del croquis son datos y React los dibuja), detección de impactos, arrastre y `Transformer` incluidos. Inconvenientes: dependencia adicional (el bundle supera los 500 kB) y obliga a respetar sus reglas de coordenadas y eventos (ver [ADR-0014](0014-espacio-de-trabajo-logico-y-escalado.md)).
2. **Fabric.js:** también completo, con modelo más imperativo; no se ha probado.
3. **Canvas 2D nativo o SVG propio:** sin dependencias, pero habría que implementar selección, arrastre, rotación y detección de impactos a mano.

## Decisión

| Capa | Elección |
|---|---|
| Lenguaje y UI | TypeScript, React 19 |
| Empaquetado | Vite, pnpm |
| Lienzo | Konva 10 con react-konva 19 |
| Estado | Estado de React en `App.tsx` y hook propio `useHistory` (pasado/presente/futuro) |
| Persistencia | Fichero local `.croquispr` (JSON versionado); sin servidor |
| Exportación | PNG (con cabecera) y PDF mediante el diálogo de impresión |
| Pruebas | Playwright |

El croquis es una lista de elementos (`SketchElement`: trazos, líneas, vehículos, escenarios) con coordenadas lógicas; el lienzo se reconstruye a partir de esos datos.

## Consecuencias

- Las decisiones de `AGENTS.md` §11 sobre librería, estado, formatos y pruebas dejan de estar abiertas (a falta de ratificación).
- ADR-0001 a ADR-0003 y ADR-0004 describen la arquitectura histórica RVAT y **no son vigentes en la implementación actual**; no se han marcado como «Obsoletas» hasta que el responsable decida qué hacer con esa documentación.
- No hay persistencia en servidor ni cuentas: lo que describen ADR-0006 y ADR-0012 no está implementado.
- Cualquier dependencia nueva requiere aprobación previa (`AGENTS.md` §7).

## Referencias

- [Estado actual de la implementación](../05-arquitectura/estado-actual-croquispr.md)
- [ADR-0014](0014-espacio-de-trabajo-logico-y-escalado.md)
