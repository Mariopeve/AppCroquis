---
tipo: referencia
estado: verificado
creado: 2026-10-30
actualizado: 2026-12-16
etiquetas: [indice]
---

# Índice del Segundo Cerebro (Obsidian Vault de RVAT)

Punto de entrada de la base de conocimiento del proyecto. Reglas de uso y mantenimiento en `AGENTS.md`.

---

## 1. Contexto del Proyecto
- **Proyecto:** RVAT (Reconstrucción Visual de Accidentes de Tráfico) para la Policía Local de Puerto Real.
- **Fase Actual (2026-12-16):** existe una implementación funcional llamada CroquisPR: aplicación web de cliente (React + TypeScript + Konva), sin backend. La documentación RVAT de `docs/` (Java/Vaadin) es histórica. Estado real: `docs/05-arquitectura/estado-actual-croquispr.md`; decisiones: ADR-0013 y ADR-0014.
- **Diseño Formal:** Ubicado en la carpeta `docs/` del repositorio (la parte histórica RVAT no describe la implementación actual).

---

## 2. Secciones Principales

- [[dominio/README|Dominio]]: Fundamentos técnicos de cinemática vial y atestados policiales.
  - [[dominio/calculo-cinematico-frenada|Cálculo Cinemático de Frenada]]
  - [[dominio/punto-de-referencia-y-triangulacion|Puntos de Referencia y Triangulación Métrica]]
- [[decisiones/README|Decisiones]]: Contexto y deliberaciones previas a los ADRs formales.
  - [[decisiones/2026-11-04-acceso-cuentas-y-croquis|2026-11-04: Acceso Abierto, Cuentas y Organización de Croquis]]
  - [[decisiones/2026-12-16-pizarra-a-todo-el-ancho|2026-12-16: Pizarra a todo el ancho y escalado por CSS]]
- [[lecciones/README|Lecciones Aprendidas]]: Registro de incidencias y pautas preventivas.
  - [[lecciones/2026-12-16-escalar-el-lienzo-solo-con-css|No tocar los canvas de Konva desde el DOM: escalar solo con CSS]]
  - [[lecciones/2026-12-16-hit-test-con-coordenadas-de-pixel|getIntersection necesita coordenadas de píxel]]
  - [[lecciones/2026-12-16-preventdefault-en-pointerdown-bloquea-click|preventDefault en pointerdown bloquea onClick de Konva]]
  - [[lecciones/2026-12-16-controles-superpuestos-con-estado-no-con-refs|Controles que acompañan a un objeto: estado, no refs]]
  - [[lecciones/2026-12-16-gestos-acumulativos-y-borrador|Gestos acumulativos y borrador]]
- [[sesiones/README|Sesiones de Trabajo]]: Bitácora cronológica de avance.
  - [[sesiones/2026-10-30-definicion-inicial|2026-10-30: Definición Inicial]]
  - [[sesiones/2026-11-04-diseno-arquitectura-especificacion|2026-11-04: Formalización de Arquitectura y Especificación Completa]]
  - [[sesiones/2026-11-04-auditoria-consistencia|2026-11-04: Auditoría de Consistencia Funcional y Arquitectónica]]
  - [[sesiones/2026-11-04-cierre-auditoria-y-decisiones|2026-11-04: Cierre de Auditoría y Formalización de Decisiones de Diseño]]
  - [[sesiones/2026-11-05-acceso-cuentas-y-croquis|2026-11-05: Acceso Abierto, Cuentas y Croquis]]
  - [[sesiones/2026-12-16-correccion-pizarra-konva|2026-12-16: Corrección de la pizarra (Konva), ancho completo, borrador y documentación]]
- [[ideas/README|Ideas y Propuestas]]: Propuestas de evolución (3D, drones, SIG).
- [[referencias/README|Referencias]]: Bibliografía técnica (DGT, Centro Zaragoza, Cesvimap).

---

## 3. Plantillas de Notas
- [[plantillas/concepto|Plantilla de Concepto de Dominio]]
- [[plantillas/leccion|Plantilla de Lección Aprendida]]
- [[plantillas/sesion|Plantilla de Registro de Sesión]]
