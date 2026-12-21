---
estado: revisado
version: 1.4
actualizado: 2026-12-16
responsable: Lead Software Architect & Technical Documentation Lead
---

# 06 — Catálogo de Decisiones de Arquitectura (ADR)

Este directorio documenta formalmente las decisiones de arquitectura de RVAT / App Croquis, sus alternativas analizadas, justificaciones técnicas y consecuencias.

---

## 1. Índice y Estado de Decisiones

| ID | Título | Estado | Fecha | Decisores | Archivo |
|---|---|---|---|---|---|
| **ADR-0001** | Stack Tecnológico Base (Java 21, Spring Boot 4, Vaadin 25, PostgreSQL) | Aceptada | 2026-10-30 | Equipo Arquitectura | [0001-stack-tecnologico.md](0001-stack-tecnologico.md) |
| **ADR-0002** | Modelo de Coordenadas y Persistencia Espacial | **Aceptada** | 2026-11-04 | Lead Architect, Responsable del Proyecto | [0002-postgis-y-coordenadas.md](0002-postgis-y-coordenadas.md) |
| **ADR-0003** | Compatibilidad y Matriz de Versiones Spring Boot y Vaadin | **Aceptada** | 2026-11-04 | Lead Architect, Responsable del Proyecto | [0003-versiones-spring-boot-vaadin.md](0003-versiones-spring-boot-vaadin.md) |
| **ADR-0004** | Tecnología del Lienzo 2D Cenital (HTML5 Canvas vs. SVG) | Propuesta | 2026-11-04 | Lead Architect | [0004-tecnologia-lienzo-reconstruccion.md](0004-tecnologia-lienzo-reconstruccion.md) |
| **ADR-0005** | Estrategia de Almacenamiento de Ficheros y Fotografías | Propuesta | 2026-11-04 | Lead Architect | [0005-almacenamiento-adjuntos.md](0005-almacenamiento-adjuntos.md) |
| **ADR-0006** | Mecanismo de Autenticación y Control de Acceso Policial | Superada parcialmente por ADR-0012 | 2026-11-04 | Lead Architect | [0006-autenticacion-y-autorizacion.md](0006-autenticacion-y-autorizacion.md) |
| **ADR-0007** | Motor de Generación y Compilación de Informes PDF | Propuesta | 2026-11-04 | Lead Architect | [0007-generacion-informes-pdf.md](0007-generacion-informes-pdf.md) |
| **ADR-0008** | Verificación de Fronteras Modulares con Spring Modulith | Propuesta | 2026-11-04 | Lead Architect | [0008-limites-modulares-spring-modulith.md](0008-limites-modulares-spring-modulith.md) |
| **ADR-0009** | Estrategia de Pruebas Automatizadas | **Aceptada** | 2026-11-04 | Lead Architect, Responsable del Proyecto | [0009-estrategia-pruebas-ui.md](0009-estrategia-pruebas-ui.md) |
| **ADR-0010** | Convención de Nomenclatura del Proyecto | **Aceptada** | 2026-11-04 | Lead Architect, Responsable del Proyecto | [0010-politica-nomenclatura-codigo.md](0010-politica-nomenclatura-codigo.md) |
| **ADR-0011** | Modelado de Geometrías Complejas Mediante Vértices | **Aceptada** | 2026-11-04 | Lead Architect, Responsable del Proyecto | [0011-modelado-geometria-huellas-complejas.md](0011-modelado-geometria-huellas-complejas.md) |
| **ADR-0012** | Modelo de Acceso, Cuentas y Verificación de Correo | Propuesta | 2026-11-04 | Responsable del Proyecto, Lead Architect | [0012-modelo-acceso-cuentas-y-verificacion.md](0012-modelo-acceso-cuentas-y-verificacion.md) |
| **ADR-0013** | Stack web actual y motor de lienzo (React + Konva) | Propuesta (implementada) | 2026-12-16 | Responsable del Proyecto | [0013-stack-web-actual-y-motor-de-lienzo.md](0013-stack-web-actual-y-motor-de-lienzo.md) |
| **ADR-0014** | Espacio de trabajo lógico, escalado y coordenadas del lienzo | Propuesta (implementada) | 2026-12-16 | Responsable del Proyecto | [0014-espacio-de-trabajo-logico-y-escalado.md](0014-espacio-de-trabajo-logico-y-escalado.md) |
| **ADR-0015** | Redimensionado proporcional con asas de esquina propias | Propuesta (implementada) | 2026-12-21 | Responsable del Proyecto | [0015-redimensionado-con-asas-de-esquina.md](0015-redimensionado-con-asas-de-esquina.md) |

---

> **Nota (2026-12-16):** ADR-0001 a ADR-0012 describen la arquitectura histórica RVAT (Java/Vaadin). La implementación actual es web de cliente con React y Konva ([ADR-0013](0013-stack-web-actual-y-motor-de-lienzo.md), [ADR-0014](0014-espacio-de-trabajo-logico-y-escalado.md)); ADR-0001 a ADR-0004 no son vigentes en ella. No se han marcado como obsoletos a la espera de decisión del responsable.

## 2. Convenciones de Estados de ADR
- **Propuesta:** Sometida a revisión del equipo o del cliente. No debe implementarse como definitiva hasta su confirmación.
- **Aceptada:** Aprobada formalmente por el responsable del proyecto. Rige la arquitectura, el diseño y el código.
- **Rechazada:** Descartada tras análisis de alternativas.
- **Superada / Obsoleta:** Reemplazada por un ADR posterior.
