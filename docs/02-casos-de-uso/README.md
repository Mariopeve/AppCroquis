---
estado: borrador
version: 1.0
actualizado: 2026-10-30
responsable: Lead Software Architect & Technical Documentation Lead
---

# 02 — Catálogo y Modelo General de Casos de Uso de RVAT

Este directorio contiene la especificación formal del modelo de casos de uso de RVAT. Cada caso de uso describe de manera precisa la interacción entre los actores policiales y el sistema, delimitando flujos principales, alternativas, excepciones, pre/postcondiciones y trazabilidad con requisitos y contratos de operación.

---

## 1. Actores del Sistema

```mermaid
flowchart LR
    classDef actorStyle fill:#0B2545,stroke:#13315C,stroke-width:2px,color:#FFFFFF;
    classDef ucStyle fill:#FFFFFF,stroke:#0B2545,stroke-width:1.5px,color:#1B1F23;

    Agente["👤 Agente de Atestados\n(Toma de datos)"]:::actorStyle
    Instructor["👤 Instructor / Responsable\n(Análisis y reconstrucción)"]:::actorStyle
    Admin["👤 Administrador del Sistema\n(TI y Auditoría)"]:::actorStyle

    Agente --> Instructor
```

1. **Agente de Atestados / Tráfico:** Usuario operativo que interviene en el lugar del siniestro o recopila las diligencias preliminares. Da de alta expedientes, introduce datos de escenario, vehículos, personas y evidencias métricas.
2. **Instructor / Responsable de Equipo:** Especialista policial encargado de la investigación en profundidad. Realiza la reconstrucción cenital, define trayectorias y secuencias temporales, evalúa hipótesis, ejecuta cálculos cinemáticos, cierra el expediente y exporta el informe técnico final. Hereda todos los privilegios del Agente.
3. **Administrador del Sistema:** Personal técnico responsable de la configuración institucional, gestión de usuarios, asignación de roles y supervisión de la auditoría de seguridad del sistema.

---

## 2. Diagrama General de Casos de Uso

```mermaid
flowchart TB
    classDef actorStyle fill:#0B2545,stroke:#13315C,stroke-width:2px,color:#FFFFFF;
    classDef ucStyle fill:#FFFFFF,stroke:#0B2545,stroke-width:1.5px,color:#1B1F23;
    classDef auditStyle fill:#F4F6F8,stroke:#B7791F,stroke-width:1.5px,stroke-dasharray: 5 5,color:#1B1F23;

    Agente(["👤 Agente"]):::actorStyle
    Instructor(["👤 Instructor"]):::actorStyle
    Admin(["👤 Administrador"]):::actorStyle

    subgraph RVAT["Sistema de Reconstrucción Visual de Accidentes de Tráfico"]
        CU001(["CU-001: Gestionar Siniestro"]):::ucStyle
        CU002(["CU-002: Registrar Escenario"]):::ucStyle
        CU003(["CU-003: Registrar Intervinientes"]):::ucStyle
        CU004(["CU-004: Registrar Evidencias y Cotas"]):::ucStyle
        CU005(["CU-005: Dibujar Escena Cenital 2D"]):::ucStyle
        CU006(["CU-006: Definir y Reproducir Secuencia Temporal"]):::ucStyle
        CU007(["CU-007: Gestionar y Comparar Hipótesis"]):::ucStyle
        CU008(["CU-008: Calcular Velocidad Orientativa"]):::ucStyle
        CU009(["CU-009: Exportar Informe Técnico PDF"]):::ucStyle
        CU010(["CU-010: Gestionar Usuarios y Roles"]):::ucStyle
        CU011(["CU-011: Consultar Auditoría"]):::ucStyle

        Auditoria(["«include»\nRegistro de Auditoría"]):::auditStyle
    end

    Agente --> CU001
    Agente --> CU002
    Agente --> CU003
    Agente --> CU004

    Instructor --> CU005
    Instructor --> CU006
    Instructor --> CU007
    Instructor --> CU008
    Instructor --> CU009
    Instructor -.-> CU001

    Admin --> CU010
    Admin --> CU011

    CU001 -.-> Auditoria
    CU005 -.-> Auditoria
    CU007 -.-> Auditoria
    CU008 -.-> Auditoria
    CU009 -.-> Auditoria
    CU010 -.-> Auditoria
```

---

## 3. Matriz de Casos de Uso y Trazabilidad

| ID | Nombre del Caso de Uso | Actor Principal | Requisito Principal | Contrato de Operación | Ficha Detallada |
|---|---|---|---|---|---|
| **CU-001** | Gestionar Expediente de Siniestro | Agente | RF-001 | `OP-SIN-001`, `OP-SIN-002` | [CU-001-gestionar-siniestro.md](CU-001-gestionar-siniestro.md) |
| **CU-002** | Registrar Escenario Vial y Entorno | Agente | RF-002 | `OP-ESC-001` | [CU-002-registrar-escenario.md](CU-002-registrar-escenario.md) |
| **CU-003** | Registrar Intervinientes (Vehículos y Personas) | Agente | RF-003, RF-004 | `OP-INT-001`, `OP-INT-002` | [CU-003-registrar-intervinientes.md](CU-003-registrar-intervinientes.md) |
| **CU-004** | Registrar Evidencias Físicas y Mediciones | Agente | RF-005, RF-006 | `OP-EVI-001` | [CU-004-registrar-evidencias.md](CU-004-registrar-evidencias.md) |
| **CU-005** | Dibujar Escena Cenital 2D a Escala | Instructor | RF-007 | `OP-REC-001` | [CU-005-dibujar-escena.md](CU-005-dibujar-escena.md) |
| **CU-006** | Definir y Reproducir Secuencia Temporal | Instructor | RF-008 | `OP-REC-002` | [CU-006-definir-reproducir-secuencia-temporal.md](CU-006-definir-reproducir-secuencia-temporal.md) |
| **CU-007** | Gestionar y Comparar Hipótesis de Reconstrucción | Instructor | RF-009 | `OP-REC-001` | [CU-007-gestionar-comparar-hipotesis.md](CU-007-gestionar-comparar-hipotesis.md) |
| **CU-008** | Calcular Velocidad Orientativa por Huella | Instructor | RF-010 | `OP-REC-003` | [CU-008-calcular-velocidad-orientativa.md](CU-008-calcular-velocidad-orientativa.md) |
| **CU-009** | Exportar Informe Técnico en PDF | Instructor | RF-011 | `OP-INF-001` | [CU-009-exportar-informe-pdf.md](CU-009-exportar-informe-pdf.md) |
| **CU-010** | Gestionar Usuarios y Asignación de Roles | Administrador | RF-012 | `OP-USU-001` | [CU-010-gestionar-usuarios-roles.md](CU-010-gestionar-usuarios-roles.md) |
| **CU-011** | Consultar Trazabilidad y Registro de Auditoría | Administrador | RF-013 | `OP-AUD-001` | [CU-011-consultar-auditoria.md](CU-011-consultar-auditoria.md) |
