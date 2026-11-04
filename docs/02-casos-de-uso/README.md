---
estado: borrador
version: 2.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 02 — Catálogo y Modelo General de Casos de Uso

Este directorio contiene la especificación formal de los casos de uso. Cada caso de uso describe la interacción entre los actores y el sistema, delimitando flujos principales, alternativos, excepciones, pre/postcondiciones y trazabilidad con requisitos y contratos de operación.

---

## 1. Actores del Sistema

> [!NOTE]
> Versión 2.0 (2026-11-04). La aplicación es de acceso abierto y distingue tres perfiles de acceso (`RF-012`). Los casos de uso CU-001 a CU-009 (reconstrucción de siniestros) conservan los actores funcionales **Agente** e **Instructor**. Su correspondencia con el perfil Usuario registrado está pendiente de decisión (Q4).

### 1.1 Perfiles de acceso

1. **Usuario sin cuenta:** perfil por defecto. Accede directamente al editor, crea croquis individuales y los exporta a PDF y PNG, pero no puede guardarlos. Puede iniciar sesión o crear una cuenta en cualquier momento.
2. **Usuario registrado:** cuenta con correo verificado. Gestiona su cuenta, crea, guarda y edita proyectos y croquis individuales y los consulta desde otros dispositivos. Solo accede a sus propios trabajos.
3. **Administrador:** control global. Gestiona todas las cuentas, permisos, proyectos y croquis, con trazabilidad (inicialmente, el propietario del producto).

### 1.2 Actores funcionales del módulo de reconstrucción (CU-001 a CU-009)

1. **Agente de Atestados / Tráfico:** da de alta expedientes e introduce datos de escenario, intervinientes y evidencias.
2. **Instructor / Responsable de Equipo:** realiza la reconstrucción cenital, define trayectorias, evalúa hipótesis, ejecuta cálculos, cierra el expediente y exporta el informe técnico. Hereda los privilegios del Agente.

---

## 2. Diagrama General de Casos de Uso

```mermaid
flowchart TB
    classDef actorStyle fill:#0B2545,stroke:#13315C,stroke-width:2px,color:#FFFFFF;
    classDef ucStyle fill:#FFFFFF,stroke:#0B2545,stroke-width:1.5px,color:#1B1F23;
    classDef auditStyle fill:#F4F6F8,stroke:#B7791F,stroke-width:1.5px,stroke-dasharray: 5 5,color:#1B1F23;

    Anonimo(["Usuario sin cuenta"]):::actorStyle
    Registrado(["Usuario registrado"]):::actorStyle
    Admin(["Administrador"]):::actorStyle

    subgraph Acceso["Acceso, cuentas y croquis"]
        CU012(["CU-012: Acceder al Editor sin Cuenta"]):::ucStyle
        CU013(["CU-013: Registrar Cuenta y Verificar Correo"]):::ucStyle
        CU014(["CU-014: Iniciar Sesión"]):::ucStyle
        CU015(["CU-015: Recuperar Contraseña"]):::ucStyle
        CU016(["CU-016: Guardar y Gestionar Croquis y Proyectos"]):::ucStyle
        CU017(["CU-017: Gestionar la Cuenta Propia"]):::ucStyle
        CU018(["CU-018: Exportar Croquis a PDF y PNG"]):::ucStyle
        CU010(["CU-010: Gestionar Usuarios y Permisos"]):::ucStyle
        CU019(["CU-019: Administrar Trabajos de Usuarios"]):::ucStyle
        CU011(["CU-011: Consultar Auditoría"]):::ucStyle
        Auditoria(["include: Registro de Auditoría"]):::auditStyle
    end

    subgraph Reconstruccion["Reconstrucción de siniestros (actores Agente e Instructor)"]
        CU001(["CU-001 a CU-009"]):::ucStyle
    end

    Anonimo --> CU012
    Anonimo --> CU013
    Anonimo --> CU014
    Anonimo --> CU018
    Registrado --> CU014
    Registrado --> CU015
    Registrado --> CU016
    Registrado --> CU017
    Registrado --> CU018
    Registrado -.-> CU001
    Admin --> CU010
    Admin --> CU019
    Admin --> CU011

    CU014 -.-> Auditoria
    CU016 -.-> Auditoria
    CU010 -.-> Auditoria
    CU019 -.-> Auditoria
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
| **CU-010** | Gestionar Usuarios y Permisos | Administrador | RF-012, RF-025 | `OP-USU-001` | [CU-010-gestionar-usuarios-roles.md](CU-010-gestionar-usuarios-roles.md) |
| **CU-011** | Consultar Trazabilidad y Registro de Auditoría | Administrador | RF-013 | `OP-AUD-001` | [CU-011-consultar-auditoria.md](CU-011-consultar-auditoria.md) |
| **CU-012** | Acceder al Editor sin Cuenta | Usuario sin cuenta | RF-014, RF-022 | `OP-CRO-003` | [CU-012-acceder-editor-sin-cuenta.md](CU-012-acceder-editor-sin-cuenta.md) |
| **CU-013** | Registrar Cuenta y Verificar Correo | Usuario sin cuenta | RF-015, RF-016 | `OP-USU-002`, `OP-USU-003` | [CU-013-registrar-cuenta-verificar-correo.md](CU-013-registrar-cuenta-verificar-correo.md) |
| **CU-014** | Iniciar Sesión y Mantener la Sesión | Usuario registrado | RF-017 | `OP-USU-006` | [CU-014-iniciar-sesion.md](CU-014-iniciar-sesion.md) |
| **CU-015** | Recuperar Contraseña | Usuario registrado | RF-018 | `OP-USU-004` | [CU-015-recuperar-contrasena.md](CU-015-recuperar-contrasena.md) |
| **CU-016** | Guardar y Gestionar Croquis y Proyectos Propios | Usuario registrado | RF-019, RF-020, RF-021 | `OP-CRO-001`, `OP-CRO-002` | [CU-016-gestionar-croquis-proyectos.md](CU-016-gestionar-croquis-proyectos.md) |
| **CU-017** | Gestionar la Cuenta Propia | Usuario registrado | RF-024 | `OP-USU-005` | [CU-017-gestionar-cuenta-propia.md](CU-017-gestionar-cuenta-propia.md) |
| **CU-018** | Exportar Croquis a PDF y PNG | Usuario sin cuenta o registrado | RF-023 | `OP-CRO-003` | [CU-018-exportar-croquis.md](CU-018-exportar-croquis.md) |
| **CU-019** | Administrar Proyectos y Croquis de Cualquier Usuario | Administrador | RF-025 | `OP-CRO-004` | [CU-019-administrar-trabajos-usuarios.md](CU-019-administrar-trabajos-usuarios.md) |
