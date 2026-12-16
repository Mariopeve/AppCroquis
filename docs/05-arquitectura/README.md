---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 05 — Arquitectura del Sistema RVAT

> **Aviso (2026-12-16):** este documento describe la arquitectura histórica RVAT (Java/Vaadin). Para lo que existe hoy, ver [estado-actual-croquispr.md](estado-actual-croquispr.md).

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
| `usuario` | `es.puertoreal.rvat.usuario` | Autenticación, autorregistro, verificación de correo, recuperación de contraseña, sesión persistente, cuentas y perfiles (sin cuenta, registrado, administrador). | `compartido`, `auditoria` |
| `croquis` | `es.puertoreal.rvat.croquis` | Proyectos y croquis del usuario, guardado estructurado, exportación a PDF y PNG y administración de trabajos de cualquier usuario. Módulo nuevo (decisión 2026-11-04); su incorporación a `AGENTS.md` está pendiente. | `usuario` (solo servicios publicados), `compartido`, `auditoria` |
| `auditoria` | `es.puertoreal.rvat.auditoria` | Registro inmutable de trazabilidad de acciones (`REQUIRES_NEW`). | `compartido` |
| `ui` | `es.puertoreal.rvat.ui` | Vistas Vaadin Flow, layout general, componentes visuales compartidos. | Todos los servicios de aplicación públicos. |
| `compartido` | `es.puertoreal.rvat.compartido` | Clases base, Value Objects genéricos, excepciones transversales de dominio. | Ninguna |

---

## 3. Reglas de Arquitectura Mandatorias

1. **Cero Lógica de Negocio en Vistas:** Las clases de vista Vaadin (`@Route`) solo orquestan componentes visuales y delegan inmediatamente en los servicios de aplicación (`OP-XXX`).
2. **Dominio Desacoplado:** Las entidades y reglas del dominio no dependen de clases web de Vaadin ni de frameworks externos de presentación.
3. **Aislamiento del Lienzo 2D:** El editor de croquis cenital se encapsula como un componente cliente (JavaScript/Lit) que intercambia exclusivamente estructuras de datos JSON con el servidor, sin contener reglas de negocio.
4. **Verificación Automática:** Las fronteras entre módulos se verifican en tiempo de compilación y prueba mediante **Spring Modulith** / **ArchUnit** (ver `ADR-0008`).
5. **Acceso sin Cuenta por Defecto:** El editor y la exportación de croquis (`OP-CRO-003`) son accesibles sin autenticación. Guardar, consultar y gestionar trabajos exige sesión con cuenta `ACTIVA`. La autorización se comprueba en servidor en cada operación (`RS-010`) y no depende del estado de la interfaz. Ver `ADR-0012`.
6. **Envío de Correo como Puerto de Salida:** La verificación de correo y la recuperación de contraseña usan un puerto de notificación por correo del módulo `usuario`. La tecnología de envío no está decidida (Q8) y requerirá un ADR propio.
7. **Croquis sin Cuenta no Persistente:** El estado de un croquis de un usuario sin cuenta existe solo mientras dura su sesión. La mecánica para conservarlo al registrarse o iniciar sesión (`RF-019`) está pendiente (Q7).
