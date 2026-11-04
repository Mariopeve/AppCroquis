---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 05 — Arquitectura del Sistema RVAT

## 1. Visión y Estilo Arquitectónico

RVAT está diseñado como un **Monolito Modular** en Java 21 LTS con Spring Boot 4 y Vaadin 25 (Flow), desplegable como un único artefacto ejecutable con base de datos relacional PostgreSQL.

```mermaid
flowchart TD
    subgraph UI_Layer["Capa de Presentación (Vaadin 25 Flow / Server-Side UI)"]
        Views["Vistas de Módulo\n(SiniestroView, ReconstruccionView, etc.)"]
        CanvasComponent["Lienzo 2D Component\n(Custom Lit/JS Web Component - Solo Render y Eventos)"]
    end

    subgraph App_Layer["Capa de Aplicación (Spring @Service)"]
        AppServices["Servicios de Aplicación / Casos de Uso\n(Implementan Contratos OP-XXX)"]
    end

    subgraph Domain_Layer["Capa de Dominio (Puro Java 21)"]
        Aggregates["Agregados y Entidades\n(Siniestro, Hipotesis, Calculo)"]
        ValueObjects["Value Objects e Invariantes\n(PuntoTrayectoria, Magnitudes)"]
    end

    subgraph Infra_Layer["Capa de Infraestructura"]
        RepoAdapters["Repositorios Spring Data JPA / JDBC"]
        PdfGenerator["Motor de Generación PDF (OpenPDF)"]
        FileStore["Almacén de Adjuntos (Volumen Local / Filesystem)"]
    end

    subgraph External["Persistencia Externa"]
        Postgres[(PostgreSQL 16+)]
        DiskStorage[(Almacenamiento Local Seguro)]
    end

    Views --> AppServices
    CanvasComponent <-->|JSON Events| Views
    AppServices --> Aggregates
    AppServices --> ValueObjects
    AppServices --> RepoAdapters
    AppServices --> PdfGenerator
    AppServices --> FileStore
    RepoAdapters --> Postgres
    FileStore --> DiskStorage
```

---

## 2. Límites y Módulos del Sistema (`es.puertoreal.rvat`)

| Módulo | Paquete Base | Responsabilidad Principal | Dependencias Permitidas |
|---|---|---|---|
| `siniestro` | `es.puertoreal.rvat.siniestro` | Agregado raíz del expediente policial, ciclo de vida (`BORRADOR`, `EN_ANALISIS`, `CERRADO`) y diligencias. | `compartido`, `auditoria` |
| `escenario` | `es.puertoreal.rvat.escenario` | Geometría de calzada, carriles, tipo y estado de firme, meteorología, señalización. | `siniestro`, `compartido`, `auditoria` |
| `interviniente` | `es.puertoreal.rvat.interviniente` | Vehículos a escala y personas implicadas con datos mínimos. | `siniestro`, `compartido`, `auditoria` |
| `evidencia` | `es.puertoreal.rvat.evidencia` | Huellas, restos, posiciones finales referenciadas a PR fijos. | `siniestro`, `interviniente`, `compartido`, `auditoria` |
| `reconstruccion` | `es.puertoreal.rvat.reconstruccion` | Hipótesis alternativas, trayectorias en línea de tiempo, cálculos cinemáticos de velocidad. | `siniestro`, `escenario`, `interviniente`, `evidencia`, `compartido`, `auditoria` |
| `informe` | `es.puertoreal.rvat.informe` | Ensamble, rasterizado del croquis y compilación de PDF institucional. | `siniestro`, `reconstruccion`, `compartido`, `auditoria` |
| `usuario` | `es.puertoreal.rvat.usuario` | Autenticación, cuentas policiales y roles (RBAC). | `compartido`, `auditoria` |
| `auditoria` | `es.puertoreal.rvat.auditoria` | Registro inmutable de trazabilidad de acciones (`REQUIRES_NEW`). | `compartido` |
| `ui` | `es.puertoreal.rvat.ui` | Vistas Vaadin Flow, layout general, componentes visuales compartidos. | Todos los servicios de aplicación públicos. |
| `compartido` | `es.puertoreal.rvat.compartido` | Clases base, Value Objects genéricos, excepciones transversales de dominio. | Ninguna |

---

## 3. Reglas de Arquitectura Mandatorias

1. **Cero Lógica de Negocio en Vistas:** Las clases de vista Vaadin (`@Route`) solo orquestan componentes visuales y delegan inmediatamente en los servicios de aplicación (`OP-XXX`).
2. **Dominio Desacoplado:** Las entidades y reglas del dominio no dependen de clases web de Vaadin ni de frameworks externos de presentación.
3. **Aislamiento del Lienzo 2D:** El editor de croquis cenital se encapsula como un componente cliente (JavaScript/Lit) que intercambia exclusivamente estructuras de datos JSON con el servidor, sin contener reglas de negocio.
4. **Verificación Automática:** Las fronteras entre módulos se verifican en tiempo de compilación y prueba mediante **Spring Modulith** / **ArchUnit** (ver `ADR-0008`).
