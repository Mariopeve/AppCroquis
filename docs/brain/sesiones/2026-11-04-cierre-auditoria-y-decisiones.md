---
tipo: sesion
estado: verificado
creado: 2026-11-04
actualizado: 2026-11-04
etiquetas: [sesion, auditoria, subsanacion, adr, contratos]
---

# 2026-11-04: Cierre de Auditoría y Formalización de Decisiones de Diseño

## 1. Objetivo de la Sesión
Completar el cierre documental de la auditoría de consistencia de RVAT, subsanar los hallazgos de severidad alta identificados, formalizar las propuestas de decisiones pendientes (ADRs) y preparar la base documental para la futura fase de implementación sobre la rama `docs/audit-closure`.

---

## 2. Hallazgos Subsanados

1. **Formalización del Contrato `OP-USU-001`:**
   - Creado [`docs/05-arquitectura/contratos/OP-USU-001-gestionar-usuarios.md`](../../05-arquitectura/contratos/OP-USU-001-gestionar-usuarios.md) cubriendo el alta, modificación de NIP/placa, asignación de roles RBAC (`AGENTE`, `INSTRUCTOR`, `ADMINISTRADOR`) y la regla de protección del último administrador activo.
2. **Subsanación de Enlaces Rotos y Creación de ADRs Pendientes:**
   - Creado [`docs/06-adr/0003-versiones-spring-boot-vaadin.md`](../../06-adr/0003-versiones-spring-boot-vaadin.md) formalizando la matriz de compatibilidad de Java 21 LTS, Spring Boot 4 y Vaadin 25 Flow.
   - Creado [`docs/06-adr/0009-estrategia-pruebas-ui.md`](../../06-adr/0009-estrategia-pruebas-ui.md) evaluando alternativas de test de interfaz (Playwright vs. Vaadin TestBench) y proponiendo Playwright por ausencia de costes de licenciamiento municipal.
   - Corregido el índice [`docs/06-adr/README.md`](../../06-adr/README.md) alcanzando 0 enlaces rotos (100% íntegro).
3. **Formalización de Propuesta para Huellas Complejas:**
   - Creado [`docs/06-adr/0011-modelado-geometria-huellas-complejas.md`](../../06-adr/0011-modelado-geometria-huellas-complejas.md) proponiendo la sub-colección ordenada de vértices (`PUNTO_EVIDENCIA`) para representar huellas de derrape curvas, manteniendo la longitud como dato derivado euclídeo.
4. **Actualización de la Matriz de Trazabilidad:**
   - Actualizado [`docs/10-pruebas/traceability-matrix.md`](../../10-pruebas/traceability-matrix.md) reflejando cobertura del 100% en contratos de requisitos funcionales (13/13).

---

## 3. Decisiones Propuestas Pendientes de Aprobación del Cliente

| Decisión | Propuesta Planteada | Decisor Requerido |
|---|---|---|
| **ADR-0002** (Almacenamiento Geométrico) | Coordenadas cartesianas locales ($X, Y$ en metros) en PostgreSQL estándar para Fase 1; sin forzar extensión PostGIS hasta SIG municipal. | Responsable del Proyecto |
| **ADR-0010** (Política Lingüística) | Código de dominio en español (`Siniestro`, `Vehiculo`), infraestructura y patrones en inglés (`Repository`, `Service`), `AGENTS.md` en inglés. | Responsable del Proyecto |
| **ADR-0011** (Huellas Complejas) | Sub-colección de vértices métricos (`PUNTO_EVIDENCIA`) con longitud calculada derivada. | Responsable del Proyecto |
| **ADR-0003** (Matriz de Versiones) | Java 21 LTS + Spring Boot 4 + Vaadin 25 Flow. | Responsable del Proyecto |
| **ADR-0009** (Pruebas UI) | Microsoft Playwright en CI. | Responsable del Proyecto |

---

## 4. Consecuencias para las Siguientes Fases
- La especificación documental ha superado con éxito el **Gate 2 (Diseño Funcional)** y el **Gate 3 (Datos y Arquitectura)** descritos en `docs/10-pruebas/puertas-de-fase.md`.
- El repositorio queda limpio y preparado para que, una vez aprobadas formalmente las propuestas pendientes por el responsable del producto, se pueda abordar con total seguridad el scaffolding técnico inicial sin incertidumbre funcional.
