---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# Puertas de Fase (Phase Gates) del Proyecto RVAT

El proyecto RVAT avanza estrictamente mediante fases secuenciales. **Queda terminantemente prohibido progresar a la siguiente etapa si la puerta actual no ha sido validada y aprobada.**

---

## Catálogo de Puertas de Fase

```mermaid
flowchart LR
    G0["Gate 0:\nEntorno y Git"] --> G1["Gate 1:\nVisión y Requisitos"]
    G1 --> G2["Gate 2:\nDiseño Funcional\n(Casos Uso / Contratos)"]
    G2 --> G3["Gate 3:\nDatos y Arquitectura\n(ERD / ADR)"]
    G3 --> G4["Gate 4:\nImplementación y Tests"]
    G4 --> G5["Gate 5:\nRelease y Merge"]
```

| Puerta | Criterios de Entrada | Entregables Requeridos | Procedimiento de Validación | Criterio de Salida |
|---|---|---|---|---|
| **Gate 0: Entorno y Repositorio** | Repositorio clonado | Rama segura activa, `.gitignore` verificado, Git operativo. | Inspección de `git status`. | Cero trabajo directo en `main`. Árbol limpio. |
| **Gate 1: Visión y Requisitos** | Necesidades policiales recogidas | `00-vision/` y `01-requisitos/` completos con identificadores estables (`RF-XXX`, `RN-XXX`). | Revisión de trazabilidad y ausencia de contradicciones. | Requisitos formalizados con criterios de aceptación cuantificables. |
| **Gate 2: Diseño Funcional** | Gate 1 superado | `02-casos-de-uso/` y `05-arquitectura/contratos/` redactados. | Validación cruzada: cada caso de uso tiene al menos un contrato de operación asociado. | 100% de operaciones de negocio formalizadas. |
| **Gate 3: Datos y Arquitectura** | Gate 2 superado | `03-modelo-datos/`, diagramas de secuencia (`04/`), arquitectura (`05/`) y ADRs (`06/`). | Verificación de tipos en diccionario de datos y consistencia de diagramas Mermaid. | Arquitectura modular validada y ADRs documentados. |
| **Gate 4: Implementación y Pruebas** | Gate 3 superado | Código Java 21, migraciones Flyway y componentes Vaadin. | Ejecución de `mvn clean verify` con Testcontainers (PostgreSQL real) y cobertura $\ge 85\%$. | Suite de pruebas 100% en verde. Cero fallos de arquitectura. |
| **Gate 5: Release y Merge** | Gate 4 superado | PR preparado hacia `main` con diff limpio. | Revisión de pares / aprobación del Lead Architect y cliente. | Merge exitoso en `main` y documentación sincronizada en `docs/brain/`. |
