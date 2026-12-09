---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 04 — Diagramas de Secuencia e Interacción de RVAT

Este directorio contiene los diagramas de interacción y secuencia para los flujos más relevantes del sistema. Cada diagrama modela la colaboración entre los actores policiales, la interfaz de usuario en Vaadin Flow, los servicios de aplicación, el dominio, los repositorios de persistencia y el subsistema de auditoría.

---

## 1. Convenciones de Modelado

- **Participantes con significado de dominio:**
  - `Actor`: Agente de Atestados o Instructor Policial.
  - `Vista`: Componente o vista Vaadin Flow en servidor.
  - `Servicio`: Servicio de aplicación Spring `@Service` que implementa el contrato de operación correspondiente (`OP-XXX`).
  - `Dominio / Entidad`: Agregado o entidad de negocio que encapsula reglas e invariantes (`Siniestro`, `Hipotesis`, `Calculo`).
  - `Repositorio`: Repositorio Spring Data JPA / JDBC hacia PostgreSQL.
  - `Auditoria`: Servicio de registro inmutable de auditoría (`OP-AUD-001`).
- **Flujos Alternativos y Excepciones:** Representados mediante bloques `alt / else` de Mermaid.
- **Límites Transaccionales:** Señalados explícitamente en el inicio y cierre del servicio de aplicación.

---

## 2. Catálogo de Diagramas de Secuencia

| Identificador | Flujo Ilustrado | Caso de Uso Vinculado | Contrato de Operación | Archivo |
|---|---|---|---|---|
| **SEQ-001** | Alta de Expediente de Siniestro | CU-001 | `OP-SIN-001` | [SEQ-001-alta-siniestro.md](SEQ-001-alta-siniestro.md) |
| **SEQ-002** | Configuración de Escenario Vial | CU-002 | `OP-ESC-001` | [SEQ-002-configurar-escenario.md](SEQ-002-configurar-escenario.md) |
| **SEQ-003** | Registro de Evidencias Métricas y Acotación | CU-004 | `OP-EVI-001` | [SEQ-003-registrar-evidencias.md](SEQ-003-registrar-evidencias.md) |
| **SEQ-004** | Definición de Trayectorias y Animación Temporal | CU-006 | `OP-REC-002` | [SEQ-004-definir-trayectorias-animacion.md](SEQ-004-definir-trayectorias-animacion.md) |
| **SEQ-005** | Cálculo Cinemático de Velocidad por Huella | CU-008 | `OP-REC-003` | [SEQ-005-calcular-velocidad-frenada.md](SEQ-005-calcular-velocidad-frenada.md) |
| **SEQ-006** | Generación y Descarga de Informe PDF | CU-009 | `OP-INF-001` | [SEQ-006-exportar-informe-pdf.md](SEQ-006-exportar-informe-pdf.md) |
| **SEQ-007** | Registro de Cuenta y Verificación del Correo | CU-013 | `OP-USU-002`, `OP-USU-003` | [SEQ-007-registro-verificacion-cuenta.md](SEQ-007-registro-verificacion-cuenta.md) |
| **SEQ-008** | Inicio de Sesión con Recordarme | CU-014 | `OP-USU-006` | [SEQ-008-inicio-sesion.md](SEQ-008-inicio-sesion.md) |
| **SEQ-009** | Recuperación de Contraseña | CU-015 | `OP-USU-004` | [SEQ-009-recuperacion-contrasena.md](SEQ-009-recuperacion-contrasena.md) |
| **SEQ-010** | Guardar Croquis (exige sesión) | CU-016 | `OP-CRO-001` | [SEQ-010-guardar-croquis.md](SEQ-010-guardar-croquis.md) |
