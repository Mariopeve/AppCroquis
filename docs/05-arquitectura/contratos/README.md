---
estado: borrador
version: 1.0
actualizado: 2026-10-30
responsable: Lead Software Architect & Technical Documentation Lead
---

# Especificación Formal de Contratos de Operación de Aplicación

## 1. Propósito y Principios de Diseño

Este directorio define los **Contratos de Operación de Aplicación (Application Operation Contracts)** de RVAT. Un contrato de operación especifica formalmente qué hace el sistema cuando un caso de uso invoca una operación sobre los servicios de aplicación del dominio, independientemente del mecanismo de entrega.

### Directiva Arquitectónica Fundamental:
> [!IMPORTANT]
> **No asumir que cada operación es un endpoint REST.**
> RVAT es una aplicación web basada en **Spring Boot 4** y **Vaadin 25 (Flow)**, donde las vistas de usuario residen y se ejecutan en el servidor Java.
> Por consiguiente, los contratos de operación aquí especificados corresponden a **métodos de interfaces de servicios de aplicación Java** (e.g. `SiniestroComandosService`, `ReconstruccionComandosService`), que operan con DTOs inmutables (Java 21 `record`), gestionan límites transaccionales declarativos (`@Transactional`) y publican eventos de dominio y auditoría.

---

## 2. Catálogo de Contratos de Operación

| Identificador | Nombre de la Operación | Módulo Responsable | Caso de Uso Vinculado | Nivel Transaccional |
|---|---|---|---|---|
| **OP-SIN-001** | Alta de Expediente de Siniestro | `siniestro` | CU-001 | Transaccional (Escritura) |
| **OP-SIN-002** | Cambiar Estado del Siniestro | `siniestro` | CU-001 | Transaccional (Escritura) |
| **OP-ESC-001** | Configurar Escenario Vial y Entorno | `escenario` | CU-002 | Transaccional (Escritura) |
| **OP-INT-001** | Registrar Vehículo Interviniente | `interviniente` | CU-003 | Transaccional (Escritura) |
| **OP-INT-002** | Registrar Persona Interviniente | `interviniente` | CU-003 | Transaccional (Escritura) |
| **OP-EVI-001** | Registrar Evidencia Física y Mediciones | `evidencia` | CU-004 | Transaccional (Escritura) |
| **OP-REC-001** | Crear o Duplicar Hipótesis de Reconstrucción | `reconstruccion` | CU-005, CU-007 | Transaccional (Escritura) |
| **OP-REC-002** | Actualizar Trayectorias y Puntos Temporales | `reconstruccion` | CU-006 | Transaccional (Escritura) |
| **OP-REC-003** | Calcular Velocidad Cinemática por Frenada | `reconstruccion` | CU-008 | Transaccional (Cálculo y Persistencia) |
| **OP-INF-001** | Generar y Compilar Informe Técnico PDF | `informe` | CU-009 | Solo Lectura + Registro Auditoría |
| **OP-AUD-001** | Registrar Evento Inmutable de Auditoría | `auditoria` | Transversal / CU-011 | Transaccional (`REQUIRES_NEW`) |

---

## 3. Estructura Estándar de cada Contrato

Cada archivo de contrato incluye de manera obligatoria:
1. **Identificador y Nombre de Operación**.
2. **Propósito y Caso de Uso Vinculado**.
3. **Módulo Responsable y Firma de Servicio Java**.
4. **Parámetros de Entrada (DTOs, tipos, nulabilidad y restricciones)**.
5. **Precondiciones y Reglas de Validación**.
6. **Resultado Esperado (DTO de salida)**.
7. **Errores de Negocio Posibles (Excepciones de dominio tipadas)**.
8. **Requisitos de Autorización (Roles permitidos)**.
9. **Efectos Secundarios y Límites Transaccionales**.
10. **Requisitos de Auditoría y Pruebas Asociadas**.
