# Matriz de Trazabilidad del Sistema RVAT

Este documento establece la trazabilidad bidireccional completa entre Requisitos, Casos de Uso, Contratos de Operación, Entidades de Datos, Diagramas de Secuencia, Criterios de Aceptación y Módulos de Arquitectura, conforme a los estándares de ingeniería de requisitos y la gobernanza del proyecto RVAT.

---

## Convención de Estados de Trazabilidad
- **Completo:** La relación está explícita, documentada y verificada entre ambos artefactos.
- **Pendiente de Aprobación:** La relación existe en la especificación pero su requisito/decisión base está en estado `Propuesto` o `Borrador`.
- **Inconsistente:** Existe discrepancia o falta de sincronía entre los artefactos vinculados.
- **Faltante:** La relación debería existir según el alcance pero no dispone de especificación formal.
- **No Aplicable (N/A):** No aplica relación directa por la naturaleza del artefacto.

---

## 1. Trazabilidad: Requisitos Funcionales → Casos de Uso → Contratos de Operación → Módulos

| Requisito ID | Nombre del Requisito | Caso de Uso | Contrato de Operación | Módulo Responsable | Estado de Trazabilidad |
|---|---|---|---|---|---|
| **RF-001** | Gestión de Expediente de Siniestro | CU-001 | `OP-SIN-001`, `OP-SIN-002` | `siniestro` | Completo (Pendiente de Aprobación cliente) |
| **RF-002** | Registro de Escenario Vial y Entorno | CU-002 | `OP-ESC-001` | `escenario` | Completo (Pendiente de Aprobación cliente) |
| **RF-003** | Registro de Vehículos Intervinientes | CU-003 | `OP-INT-001` | `interviniente` | Completo (Pendiente de Aprobación cliente) |
| **RF-004** | Registro de Personas Intervinientes | CU-003 | `OP-INT-002` | `interviniente` | Completo (Pendiente de Aprobación cliente) |
| **RF-005** | Registro de Evidencias Físicas y Mediciones | CU-004 | `OP-EVI-001` | `evidencia` | Completo (Pendiente de Aprobación cliente) |
| **RF-006** | Gestión de Archivos Adjuntos Fotográficos | CU-004 | `OP-EVI-001` (Almacén) | `evidencia` | Completo (Pendiente de Aprobación cliente) |
| **RF-007** | Lienzo Cenital 2D a Escala | CU-005 | `OP-REC-001` | `reconstruccion` / `ui` | Completo (Pendiente de Aprobación cliente) |
| **RF-008** | Línea Temporal y Trayectorias Cinemáticas | CU-006 | `OP-REC-002` | `reconstruccion` | Completo (Pendiente de Aprobación cliente) |
| **RF-009** | Gestión de Hipótesis Técnicas Múltiples | CU-007 | `OP-REC-001` | `reconstruccion` | Completo (Pendiente de Aprobación cliente) |
| **RF-010** | Cálculo Cinemático Orientativo de Velocidad | CU-008 | `OP-REC-003` | `reconstruccion` | Completo (Pendiente de Aprobación cliente) |
| **RF-011** | Generación y Exportación de Informe PDF | CU-009 | `OP-INF-001` | `informe` | Completo (Pendiente de Aprobación cliente) |
| **RF-012** | Control de Accesos y Gestión de Usuarios | CU-010 | `OP-USU-001` | `usuario` | Completo (Pendiente de Aprobación cliente) |
| **RF-013** | Registro Inmutable de Auditoría | CU-011 | `OP-AUD-001` | `auditoria` | Completo (Pendiente de Aprobación cliente) |

---

## 2. Trazabilidad: Casos de Uso → Entidades de Datos → Diagramas de Secuencia

| Caso de Uso ID | Nombre | Entidades de Datos Vinculadas | Diagrama de Secuencia | Estado |
|---|---|---|---|---|
| **CU-001** | Gestionar Expediente de Siniestro | `SINIESTRO`, `USUARIO`, `REGISTRO_AUDITORIA` | `SEQ-001` | Completo |
| **CU-002** | Registrar Escenario Vial | `ESCENARIO`, `SINIESTRO`, `REGISTRO_AUDITORIA` | `SEQ-002` | Completo |
| **CU-003** | Registrar Intervinientes | `VEHICULO`, `PERSONA`, `SINIESTRO` | N/A (Derivado de SEQ-001/003) | Completo |
| **CU-004** | Registrar Evidencias Físicas | `EVIDENCIA`, `PUNTO_REFERENCIA`, `ADJUNTO` | `SEQ-003` | Completo |
| **CU-005** | Dibujar Escena Cenital 2D | `HIPOTESIS`, `VEHICULO`, `EVIDENCIA`, `ESCENARIO` | N/A (UI / Lienzo) | Completo |
| **CU-006** | Definir y Reproducir Secuencia Temporal | `TRAYECTORIA`, `PUNTO_TRAYECTORIA`, `VEHICULO` | `SEQ-004` | Completo |
| **CU-007** | Gestionar y Comparar Hipótesis | `HIPOTESIS`, `SINIESTRO` | N/A (Lógica de Hipótesis) | Completo |
| **CU-008** | Calcular Velocidad Orientativa | `CALCULO`, `EVIDENCIA`, `HIPOTESIS` | `SEQ-005` | Completo |
| **CU-009** | Exportar Informe Técnico PDF | `INFORME`, `SINIESTRO`, `HIPOTESIS` | `SEQ-006` | Completo |
| **CU-010** | Gestionar Usuarios y Roles | `USUARIO`, `REGISTRO_AUDITORIA` | N/A | Pendiente de formalizar SEQ específico |
| **CU-011** | Consultar Auditoría | `REGISTRO_AUDITORIA`, `USUARIO` | N/A (Lectura paginada) | Completo |

---

## 3. Trazabilidad: Requisitos No Funcionales y de Seguridad → Mecanismo de Verificación / Pruebas

| Requisito ID | Categoría | Criterio de Aceptación / Restricción | Procedimiento de Verificación / Prueba | Estado |
|---|---|---|---|---|
| **RNF-001** | Accesibilidad | WCAG 2.1 AA y operación completa por teclado | Playwright Java con axe-core integrado + Revisión manual | Completo |
| **RNF-002** | Rendimiento Lienzo | Animación a $\ge 50$ FPS con 5 vehículos y 50 puntos | Benchmarking gráfico en navegador de referencia | Completo |
| **RNF-003** | Localización | Español (`es-ES`), zona `Europe/Madrid`, unidades SI | Pruebas unitarias de formateo y UI | Completo |
| **RNF-004** | Integridad Transaccional| Transacciones ACID en PostgreSQL, sin huérfanos | Testcontainers con rollback de integridad | Completo |
| **RNF-005** | Modularidad | Paquetes por funcionalidad, cero lógica en UI | Pruebas ArchUnit y Spring Modulith | Completo |
| **RNF-006** | Mantenibilidad | Cobertura $\ge 85\%$ en dominio/cinemática | Reporte JaCoCo en pipeline de CI | Completo |
| **RNF-007** | Disponibilidad | Despliegue on-premise en Linux con PostgreSQL | Smoke test de contenedor Docker | Completo |
| **RNF-008** | Backup | RPO $\le 24$ horas con copia de base de datos y adjuntos | Procedimiento de restauración periódica | Pendiente de Aprobación |
| **RS-001** | Control Acceso RBAC | Perfiles Agente, Instructor, Administrador | Pruebas de integración Spring Security | Completo |
| **RS-002** | Cifrado | HTTPS / TLS 1.3, BCrypt coste 12, disco cifrado | Análisis de seguridad y configuración SSL | Completo |
| **RS-003** | Auditoría Inmutable | Tabla `REGISTRO_AUDITORIA` append-only | Test unitario verificando ausencia de UPDATE/DELETE | Completo |
| **RS-004** | Protección Web | CSRF, cabeceras seguras, consultas parametrizadas | OWASP ZAP / análisis estático SonarQube | Completo |
| **RS-005** | Datos Sintéticos | Prohibido el uso de datos reales policiales | Inspección estricta de fixtures de prueba | Completo |
| **RS-006** | Menor Privilegio BD | Usuario de app sin permisos DDL (solo DML) | Verificación de esquema de permisos PostgreSQL | Completo |

---

## 4. Resumen Estadístico de Trazabilidad
- **Requisitos Funcionales cubiertos con Caso de Uso:** 13/13 (100%).
- **Requisitos Funcionales cubiertos con Contrato formal:** 13/13 (100% — `OP-USU-001` formalizado).
- **Casos de Uso cubiertos en Modelo de Datos:** 11/11 (100%).
- **Flujos críticos cubiertos con Diagrama de Secuencia:** 6/6 (100%).
- **Requisitos No Funcionales y de Seguridad con procedimiento de verificación:** 14/14 (100%).
