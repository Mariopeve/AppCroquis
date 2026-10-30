---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Arquitectura

## Estilo

Monolito modular desplegable como una sola aplicación. Paquetes por funcionalidad. UI servidor-side con Vaadin Flow. Un solo despliegue y una sola base de datos reducen la complejidad operativa, adecuada para un equipo pequeño y un entorno municipal.

## Contexto

```mermaid
flowchart LR
    Agente([Agente]) --> App
    Instructor([Instructor]) --> App
    Admin([Administrador]) --> App
    subgraph App[RVAT]
        UI[Vaadin Flow] --> Aplicacion[Servicios de aplicación]
        Aplicacion --> Dominio[Dominio]
        Aplicacion --> Infra[Infraestructura]
    end
    Infra --> BD[(PostgreSQL)]
    Infra --> Ficheros[(Almacén de adjuntos)]
```

## Módulos

| Módulo | Responsabilidad |
|---|---|
| siniestro | Agregado raíz y ciclo de vida |
| escenario | Vía, señalización, entorno |
| interviniente | Vehículos y personas |
| evidencia | Evidencias y mediciones |
| reconstruccion | Hipótesis, trayectorias, cálculos |
| informe | Generación de PDF |
| usuario | Identidad y roles |
| auditoria | Registro de actividad |
| ui | Layout, tema y componentes compartidos |

Reglas:
- Un módulo expone una API pública y oculta el resto.
- Las dependencias van de `ui` hacia `aplicacion`, de ahí a `dominio`. El dominio no depende de Spring ni de Vaadin salvo anotaciones de persistencia si el ADR lo acepta.
- La verificación automática de límites (Spring Modulith u otra) se decide en un ADR.

## Lienzo de reconstrucción

Componente aislado con su propio contrato de datos (escena en JSON). Opciones a prototipar: Canvas 2D, SVG o librería de gráficos. Debe funcionar sin lógica de negocio: recibe escena y hipótesis, emite cambios. Decisión pendiente en ADR.

## Persistencia

PostgreSQL con migraciones Flyway. Fechas en `timestamptz` (UTC). Geometría con PostGIS si el ADR lo aprueba.

## Pendiente de decidir

Autenticación, almacenamiento de adjuntos, generación de PDF, despliegue y copias de seguridad. Cada punto se cierra con un ADR.
