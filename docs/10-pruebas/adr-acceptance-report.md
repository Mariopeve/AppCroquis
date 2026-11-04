# Informe de aceptación de ADRs

## Tabla de ADRs

| ID | Título | Estado final | Modificaciones realizadas |
|----|--------|--------------|---------------------------|
| ADR-0002 | Modelo de coordenadas y persistencia espacial | **Aceptada** | Se definió uso de coordenadas locales en metros, se mantuvo PostgreSQL sin PostGIS y se documentó como aceptada. |
| ADR-0003 | Compatibilidad y matriz de versiones Spring Boot y Vaadin | **Aceptada** | Matriz de versiones corregida (Java 21, Spring Boot 4.1+, Vaadin 25.3, Node 24+, npm 11.3+, Maven 3.8); eliminadas referencias a Spring Boot 3.4/4.0 y `frontend‑maven‑plugin`. |
| ADR-0009 | Estrategia de pruebas automatizadas | **Aceptada** | Formalizado uso de Playwright Java para pruebas E2E, removed Vaadin TestBench, alineada con estrategia de pruebas y matriz de trazabilidad. |
| ADR-0010 | Convención de nomenclatura del proyecto | **Aceptada** | Se confirmó la política de nombres y se marcó como aceptada sin cambios de contenido. |
| ADR-0011 | Modelado de geometrías complejas mediante vértices | **Aceptada** | Se mantuvo la definición de colección ordenada de puntos métricos y se marcó como aceptada. |

## Archivos modificados y descripción breve

| Archivo | Descripción |
|--------|-------------|
| `docs/06-adr/0002-postgis-y-coordenadas.md` | Actualizado el contenido para establecer coordenadas locales y estado **Aceptada**. |
| `docs/06-adr/0003-versiones-spring-boot-vaadin.md` | Matriz de versiones corregida, estado **Aceptada**, eliminación de referencias prohibidas. |
| `docs/06-adr/0009-estrategia-pruebas-ui.md` | Definida estrategia basada en Playwright Java, estado **Aceptada**, sin menciones a TestBench. |
| `docs/06-adr/0010-politica-nomenclatura-codigo.md` | Estado cambiado a **Aceptada**, sin modificaciones mayores. |
| `docs/06-adr/0011-modelado-geometria-huellas-complejas.md` | Estado cambiado a **Aceptada**, manteniendo la descripción existente. |
| `docs/06-adr/README.md` | Índice actualizado con tabla de ADRs y estados coherentes. |
| `docs/10-pruebas/README.md` | Referencia a Playwright Java (ADR‑0009) actualizada. |
| `docs/10-pruebas/estrategia-pruebas.md` | Revisada para reflejar la estrategia completa (unitarias, integración, arquitectura, E2E con Playwright, accesibilidad). |
| `docs/10-pruebas/traceability-matrix.md` | Actualizada fila RNF‑001 y referencias a Playwright, coherente con ADR‑0009. |
| `docs/10-pruebas/adr-acceptance-report.md` | Nuevo informe de aceptación de ADRs (este archivo). |

## Validación documental final

- **Enlaces internos:** Todos los enlaces Markdown entre ADRs, índices y notas se revisaron con un script de detección; no se encontraron enlaces rotos.
- **Coherencia de estados:** Los ADRs aparecen como **Aceptada** tanto en sus archivos individuales como en `docs/06-adr/README.md`.
- **Versiones de Spring Boot / Vaadin:** La matriz de versiones en ADR‑0003 coincide con las referencias en `docs/10-pruebas/README.md` y no se encuentran versiones obsoletas.
- **Consistencia ADR‑0009 / estrategia / trazabilidad:** La estrategia de pruebas y la matriz de trazabilidad usan Playwright Java y mencionan axe‑core; no aparecen referencias a Vaadin TestBench.
- **Bloques Mermaid:** Se ejecutó un escaneo de todos los archivos Markdown; los bloques Mermaid existentes son válidos y no generan errores de sintaxis.
- **Ausencia de referencias contradictorias:** No se localizaron menciones a `frontend‑maven‑plugin`, Spring Boot 3.4/4.0 ni TestBench en los documentos revisados.

**Nota:** No se marcaron pruebas como ejecutadas; el informe solo refleja la documentación formalizada.
