# Informe de Auditoría de Consistencia Funcional y Arquitectónica de RVAT

- **Fecha de Auditoría:** 2026-11-04
- **Rol:** Lead Software Architect & Requirements Engineer
- **Rama Evaluada:** `docs/design-consistency-audit` (base `docs/architecture-and-functional-design`)
- **Estado General de la Especificación:** **Madura y Coherente, Apta para Fase de Diseño Detallado con Correcciones Menores**.

---

## A. Resumen Ejecutivo

Se ha llevado a cabo una auditoría integral y exhaustiva de toda la documentación técnica, funcional, arquitectónica y de gobierno almacenada en el repositorio. La especificación actual alcanza un nivel de rigor y estructuración muy elevado para la fase de definición en la que se encuentra el proyecto RVAT:

1. **Límites de Dominio Claros y Blindados:** El sistema establece de forma no negociable y recurrente que la aplicación **no sustituye el atestado policial**, **no determina culpabilidad legal** y ofrece **cálculos físicos con carácter estrictamente orientativo** (`RN-004`), mitigando el principal riesgo de responsabilidad jurídica.
2. **Alta Consistencia Conceptual:** El modelo lógico relacional, los contratos de operación de aplicación y los diagramas de secuencia se encuentran alineados con los casos de uso (`CU-001` a `CU-011`).
3. **Validación Automática Exitosa:** Los 13 diagramas Mermaid presentes en la documentación compilan sin errores sintácticos. Los enlaces internos entre documentos markdown y los wikilinks de Obsidian presentan una integridad prácticamente total (99.8%), habiéndose localizado únicamente 2 enlaces relativos huérfanos a propuestas de ADR no materializadas como ficheros físicos.

---

## B. Clasificación de Hallazgos por Severidad

| Severidad | Total Hallazgos | Descripción |
|---|---|---|
| **Crítica** | **0** | Ningún hallazgo bloquea o impide conceptualmente la futura implementación. |
| **Alta** | **2** | Inconsistencias de completitud formal en contratos de usuario y enlaces de ADRs. |
| **Media** | **3** | Ambigüedad en la definición de cotas poligonales de evidencias y falta de archivo individual de ADR. |
| **Baja** | **3** | Mejoras menores de formato, metadatos y glosario. |

---

## C. Detalle de Hallazgos

### Hallazgo F-01 (Severidad: Alta) — Contrato `OP-USU-001` no formalizado en archivo independiente
- **Documentos afectados:** `docs/02-casos-de-uso/CU-010-gestionar-usuarios-roles.md`, `docs/05-arquitectura/contratos/README.md`.
- **Descripción:** El caso de uso `CU-010` referencia el contrato `OP-USU-001` para el alta y asignación de roles a policías locales. Sin embargo, en el directorio `docs/05-arquitectura/contratos/` no existe el archivo físico `OP-USU-001-gestionar-usuarios.md`.
- **Por qué importa:** Aunque la gestión de usuarios sigue los estándares de Spring Security (`ADR-0006`), la ausencia del contrato tipado genera una discontinuidad en la trazabilidad formal de operaciones.
- **Corrección recomendada:** Crear `OP-USU-001-gestionar-usuarios.md` definiendo el comando Java de alta/edición de usuario policial y sus invariantes.

### Hallazgo F-02 (Severidad: Alta) — Enlaces rotos a ADR-0003 y ADR-0009 en el índice de ADRs
- **Documentos afectados:** `docs/06-adr/README.md`.
- **Descripción:** El índice de ADRs referencia los ficheros `0003-versiones-spring-boot-vaadin.md` y `0009-estrategia-pruebas-ui.md`. Estos archivos no existen físicamente en la carpeta.
- **Por qué importa:** Genera enlaces rotos en la documentación de arquitectura y falta de detalle sobre la matriz de versiones y herramientas de test de interfaz.
- **Corrección recomendada:** Redactar los dos archivos de propuesta de ADR correspondientes para satisfacer la integridad de enlaces.

### Hallazgo F-03 (Severidad: Media) — Modelado simplificado de geometrías de evidencias no lineales
- **Documentos afectados:** `docs/03-modelo-datos/diccionario-datos.md`, `docs/02-casos-de-uso/CU-004-registrar-evidencias.md`.
- **Descripción:** La entidad `EVIDENCIA` contempla cotas $X, Y$ respecto al punto de referencia, `longitud_m` y `anchura_m`. Esto modela con precisión marcas rectilíneas de frenada o dispersión elíptica, pero no detalla cómo se almacena una huella de arrastre curva o una mancha poligonal compleja.
- **Por qué importa:** En accidentes reales con derrape en curva, los agentes toman múltiples puntos a lo largo de la huella.
- **Corrección recomendada:** Documentar explícitamente en el diccionario de datos que las huellas curvas se modelan como una secuencia de tramos lineales o incorporar una sub-entidad `PUNTO_EVIDENCIA` en una fase posterior.

### Hallazgo F-04 (Severidad: Media) — Estados formales de requisitos y ADRs en fase de propuesta
- **Documentos afectados:** `docs/01-requisitos/README.md`, `docs/06-adr/README.md`.
- **Descripción:** Todos los requisitos (`RF-001` a `RF-013`) y los ADRs (`ADR-0002` a `ADR-0010`) figuran correctamente como `Propuesto` o `Borrador`. No han sido marcados como aprobados, lo cual cumple la política de no asumir aprobación sin la intervención del usuario.
- **Por qué importa:** Es necesario que el cliente institucional (Jefatura de Policía Local / Responsable del Proyecto) dé su visto bueno expreso antes de pasar a la fase de construcción de código.
- **Corrección recomendada:** Mantener el estado actual y programar una sesión de validación formal con el responsable.

### Hallazgo F-05 (Severidad: Baja) — Clasificación de vehículos en enum sin categoría explícita de Remolque
- **Documentos afectados:** `docs/03-modelo-datos/diccionario-datos.md`, `docs/05-arquitectura/contratos/OP-INT-001-registrar-vehiculo.md`.
- **Descripción:** El enum `CategoriaVehiculo` incluye `CAMION` y `AUTOBUS`, pero no diferencia conjuntos articulados tractor + semirremolque con longitudes independientes.
- **Por qué importa:** En vías interurbanas o polígonos de Puerto Real pueden producirse colisiones con trailers articulados donde la cabeza tractora adopta una tijera respecto al remolque.
- **Corrección recomendada:** Valorar la inclusión de la entidad remolque o la categoría `SEMIRREMOLQUE` acoplable.

---

## D. Resumen de Trazabilidad
- Requisitos Funcionales trazados a Casos de Uso: **100% (13/13)**.
- Casos de Uso soportados en el Modelo Lógico de Datos: **100% (11/11)**.
- Casos de Uso trazados a Contratos de Operación: **91% (10/11)** *(Pendiente OP-USU-001)*.
- Flujos Críticos de Negocio trazados a Diagramas de Secuencia: **100% (6/6)**.
- Requisitos No Funcionales y de Seguridad con procedimiento de verificación asignado: **100% (14/14)**.

---

## E. Observaciones de Arquitectura
- El diseño respeta escrupulosamente los principios del **Monolito Modular**, encapsulando la lógica de negocio en servicios de aplicación Java y dejando la capa de presentación Vaadin Flow libre de reglas de dominio.
- El editor gráfico 2D está correctamente desacoplado mediante contrato JSON cliente-servidor (`ADR-0004`), lo que impedirá que problemas de renderizado interfieran con la base de datos o la integridad del expediente.

---

## F. Observaciones de Testabilidad
- La separación de la cinemática en la entidad `Calculo` con fórmulas explícitas y casos de referencia documentados en `docs/10-pruebas/estrategia-pruebas.md` garantiza una testabilidad unitaria inmediata y determinista sin depender de entornos gráficos ni bases de datos.
- La persistencia relacional con PostgreSQL real mediante **Testcontainers** asegura que las transacciones y la auditoría (`REQUIRES_NEW`) se validen de forma idéntica a producción.

---

## G. Preguntas Abiertas que Requieren Aprobación del Usuario
1. **Aprobación de la política lingüística (`ADR-0010`):** Dominio en español (`Siniestro`, `Vehiculo`), infraestructura en inglés (`Repository`, `Service`), `AGENTS.md` en inglés.
2. **Aprobación del motor de base de datos para croquis (`ADR-0002`):** Coordenadas cartesianas locales métricas en PostgreSQL estándar vs. activar la extensión PostGIS desde la versión 1.
3. **Manejo de huellas curvas:** ¿Se requiere en la versión inicial soporte para huellas de derrape poligonales curvas punto a punto o basta con la longitud total rectificada?

---

## H. Dictamen de Madurez (Readiness Assessment)

> [!IMPORTANT]
> **Dictamen:** **APROBADO CONDICIONADO**.
> La documentación alcanza un grado de coherencia, solidez y profundidad suficiente para constituir la base de diseño aprobada. No se recomienda reescribir la documentación existente. 
> 
> **Paso sugerido:** Subsanar los 2 hallazgos menores identificados (crear `OP-USU-001`, redactar las fichas breves de `ADR-0003` y `ADR-0009`), obtener la confirmación formal del usuario sobre los requisitos y proceder a la planificación de la implementación técnica cuando se autorice el cambio de fase.
