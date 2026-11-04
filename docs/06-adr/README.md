---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 06 — Catálogo de Decisiones de Arquitectura (ADR)

Este directorio documenta formalmente las decisiones de arquitectura de RVAT, sus alternativas analizadas, justificaciones técnicas y consecuencias.

---

## 1. Índice y Estado de Decisiones

| ID | Título | Estado | Fecha | Decisores | Archivo |
|---|---|---|---|---|---|
| **ADR-0001** | Stack Tecnológico Base (Java 21, Spring Boot 4, Vaadin 25, PostgreSQL) | Aceptada | 2026-10-30 | Equipo Arquitectura | [0001-stack-tecnologico.md](0001-stack-tecnologico.md) |
| **ADR-0002** | Manejo de Geometría y Coordenadas Locales vs. PostGIS | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación Cliente) | [0002-postgis-y-coordenadas.md](0002-postgis-y-coordenadas.md) |
| **ADR-0003** | Compatibilidad y Matriz de Versiones Spring Boot 4 y Vaadin 25 | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0003-versiones-spring-boot-vaadin.md](0003-versiones-spring-boot-vaadin.md) |
| **ADR-0004** | Tecnología del Lienzo 2D Cenital (HTML5 Canvas vs. SVG) | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0004-tecnologia-lienzo-reconstruccion.md](0004-tecnologia-lienzo-reconstruccion.md) |
| **ADR-0005** | Estrategia de Almacenamiento de Ficheros y Fotografías | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0005-almacenamiento-adjuntos.md](0005-almacenamiento-adjuntos.md) |
| **ADR-0006** | Mecanismo de Autenticación y Control de Acceso Policial | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0006-autenticacion-y-autorizacion.md](0006-autenticacion-y-autorizacion.md) |
| **ADR-0007** | Motor de Generación y Compilación de Informes PDF | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0007-generacion-informes-pdf.md](0007-generacion-informes-pdf.md) |
| **ADR-0008** | Verificación de Fronteras Modulares con Spring Modulith | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0008-limites-modulares-spring-modulith.md](0008-limites-modulares-spring-modulith.md) |
| **ADR-0009** | Estrategia y Framework para Pruebas de Interfaz (UI) | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación) | [0009-estrategia-pruebas-ui.md](0009-estrategia-pruebas-ui.md) |
| **ADR-0010** | Política Lingüística en Código, Dominio e Identificadores | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación Cliente) | [0010-politica-nomenclatura-codigo.md](0010-politica-nomenclatura-codigo.md) |
| **ADR-0011** | Modelado Geométrico de Huellas y Evidencias Complejas | Propuesta | 2026-11-04 | Lead Architect (Pendiente Aprobación Cliente) | [0011-modelado-geometria-huellas-complejas.md](0011-modelado-geometria-huellas-complejas.md) |

---

## 2. Convenciones de Estados de ADR
- **Propuesta:** Sometida a revisión del equipo o del cliente. No debe implementarse como definitiva hasta su confirmación.
- **Aceptada:** Aprobada formalmente por el responsable del proyecto. Rige la arquitectura y el código.
- **Rechazada:** Descartada tras análisis de alternativas.
- **Superada / Obsoleta:** Reemplazada por un ADR posterior.
