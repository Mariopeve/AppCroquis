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
| **RF-012** | Perfiles de Acceso y Autorización | CU-010, CU-012, CU-014 | `OP-USU-001` | `usuario` | Completo (reescrito 2026-11-04; Pendiente de Aprobación cliente) |
| **RF-013** | Registro Inmutable de Auditoría | CU-011 | `OP-AUD-001` | `auditoria` | Completo (Pendiente de Aprobación cliente) |
| **RF-014** | Acceso al Editor sin Cuenta | CU-012 | `OP-CRO-003` | `croquis` | Completo (Pendiente de Aprobación cliente) |
| **RF-015** | Registro de Cuenta | CU-013 | `OP-USU-002` | `usuario` | Completo (Pendiente de Aprobación cliente) |
| **RF-016** | Verificación del Correo Electrónico | CU-013 | `OP-USU-003` | `usuario` | Completo (Pendiente de Aprobación cliente) |
| **RF-017** | Inicio de Sesión | CU-014 | `OP-USU-006` | `usuario` | Completo (Pendiente de Aprobación cliente) |
| **RF-018** | Recuperación de Contraseña | CU-015 | `OP-USU-004` | `usuario` | Completo (Pendiente de Aprobación cliente) |
| **RF-019** | Conservación del Croquis Abierto | CU-013, CU-014, CU-016 | `OP-CRO-001` | `croquis` | Pendiente de Aprobación (mecánica sin definir, Q7) |
| **RF-020** | Croquis Individuales | CU-016 | `OP-CRO-001` | `croquis` | Completo (Pendiente de Aprobación cliente) |
| **RF-021** | Proyectos de Croquis | CU-016 | `OP-CRO-002` | `croquis` | Pendiente de Aprobación (relación con fases del accidente sin definir, Q3) |
| **RF-022** | Datos Identificativos Opcionales del Croquis | CU-012, CU-016, CU-018 | `OP-CRO-001`, `OP-CRO-003` | `croquis` | Completo (Pendiente de Aprobación cliente) |
| **RF-023** | Exportación de Croquis a PDF y PNG | CU-018 | `OP-CRO-003` | `croquis` | Completo (Pendiente de Aprobación cliente) |
| **RF-024** | Gestión de la Cuenta Propia | CU-017 | `OP-USU-005` | `usuario` | Pendiente de Aprobación (alcance sin definir) |
| **RF-025** | Administración Global de Cuentas y Trabajos | CU-010, CU-019 | `OP-CRO-004` | `croquis`, `usuario` | Completo (Pendiente de Aprobación cliente) |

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
| **CU-010** | Gestionar Usuarios y Permisos | `USUARIO`, `SESION_PERSISTENTE`, `REGISTRO_AUDITORIA` | N/A | Pendiente de formalizar SEQ específico |
| **CU-011** | Consultar Auditoría | `REGISTRO_AUDITORIA`, `USUARIO` | N/A (Lectura paginada) | Completo |
| **CU-012** | Acceder al Editor sin Cuenta | N/A (sin persistencia) | N/A (editor / exportación) | Completo |
| **CU-013** | Registrar Cuenta y Verificar Correo | `USUARIO`, `TOKEN_CUENTA`, `REGISTRO_AUDITORIA` | `SEQ-007` | Completo |
| **CU-014** | Iniciar Sesión y Mantener la Sesión | `USUARIO`, `SESION_PERSISTENTE`, `REGISTRO_AUDITORIA` | `SEQ-008` | Completo |
| **CU-015** | Recuperar Contraseña | `USUARIO`, `TOKEN_CUENTA`, `SESION_PERSISTENTE`, `REGISTRO_AUDITORIA` | `SEQ-009` | Completo |
| **CU-016** | Guardar y Gestionar Croquis y Proyectos Propios | `PROYECTO`, `CROQUIS`, `REGISTRO_AUDITORIA` | `SEQ-010` | Completo |
| **CU-017** | Gestionar la Cuenta Propia | `USUARIO`, `REGISTRO_AUDITORIA` | N/A | Pendiente de Aprobación (alcance sin definir, RF-024) |
| **CU-018** | Exportar Croquis a PDF y PNG | `CROQUIS` (si está guardado) | N/A (exportación) | Completo |
| **CU-019** | Administrar Proyectos y Croquis de Cualquier Usuario | `PROYECTO`, `CROQUIS`, `REGISTRO_AUDITORIA` | N/A | Pendiente de formalizar SEQ específico |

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
| **RNF-007** | Disponibilidad | Despliegue on-premise en Linux con PostgreSQL | Smoke test de contenedor Docker | Inconsistente (registro abierto y envío de correo exigen revisión, Q8) |
| **RNF-008** | Backup | RPO $\le 24$ horas con copia de base de datos y adjuntos | Procedimiento de restauración periódica | Pendiente de Aprobación |
| **RS-001** | Control de Acceso por Perfiles | Perfiles Usuario sin cuenta, Usuario registrado, Administrador | Pruebas de integración Spring Security | Completo (reescrito 2026-11-04) |
| **RS-002** | Cifrado | HTTPS / TLS 1.3, BCrypt coste 12, disco cifrado | Análisis de seguridad y configuración SSL | Completo |
| **RS-003** | Auditoría Inmutable | Tabla `REGISTRO_AUDITORIA` append-only | Test unitario verificando ausencia de UPDATE/DELETE | Completo |
| **RS-004** | Protección Web | CSRF, cabeceras seguras, consultas parametrizadas | OWASP ZAP / análisis estático SonarQube | Completo |
| **RS-005** | Datos Sintéticos | Prohibido el uso de datos reales policiales | Inspección estricta de fixtures de prueba | Completo |
| **RS-006** | Menor Privilegio BD | Usuario de app sin permisos DDL (solo DML) | Verificación de esquema de permisos PostgreSQL | Completo |
| **RS-007** | Protección de Credenciales | Contraseña solo en hash BCrypt, nunca en el navegador | Inspección de almacenamiento cliente y de registros | Completo |
| **RS-008** | Enlaces de Verificación y Recuperación | Enlaces de un solo uso, caducidad y hash almacenado | Test unitario de caducidad y de uso único | Pendiente de Aprobación (plazo de caducidad sin definir) |
| **RS-009** | Sesión Persistente Protegida | Token revocable, invalidado al cerrar sesión o cambiar contraseña | Test de integración de revocación de sesión | Pendiente de Aprobación (plazo de caducidad sin definir) |
| **RS-010** | Autorización de Acceso a Trabajos | Comprobación de propietario o administrador en servidor | Pruebas de integración de autorización por recurso | Completo |
| **RS-011** | Limitación de Abuso en Registro y Correos | Límites de registro, envíos y CAPTCHA, sin bloqueo por IP compartida | Pendiente: medidas y umbrales sin definir (Q6) | Pendiente de Aprobación |
| **RS-012** | Trazabilidad de Acciones Administrativas | Toda modificación o eliminación administrativa queda auditada | Test unitario de registro de auditoría con justificación | Completo |

---

## 4. Resumen Estadístico de Trazabilidad
- **Requisitos Funcionales cubiertos con Caso de Uso:** 25/25 (100%).
- **Requisitos Funcionales cubiertos con Contrato formal:** 25/25 (100%).
- **Requisitos Funcionales con trazabilidad completa (sin cuestiones abiertas):** 20/25; 5 pendientes de aprobación por depender de Q3, Q6, Q7 o de un alcance sin definir (`RF-019`, `RF-021`, `RF-024`; `RNF-007`, `RS-008`, `RS-009`, `RS-011` adicionalmente afectados).
- **Casos de Uso cubiertos en Modelo de Datos:** 19/19 (100%).
- **Flujos críticos cubiertos con Diagrama de Secuencia:** 10/10 (100%).
- **Requisitos No Funcionales y de Seguridad con procedimiento de verificación:** 21/21 (100% con procedimiento identificado; 4 pendientes de aprobación: `RNF-007`, `RS-008`, `RS-009`, `RS-011`).

> [!NOTE]
> Actualizado 2026-11-04 con las decisiones de acceso abierto, cuentas y croquis. Los nuevos identificadores y las cuestiones abiertas (Q1 a Q11) están en [docs/brain/decisiones](../brain/decisiones/2026-11-04-acceso-cuentas-y-croquis.md) y en [ADR-0012](../06-adr/0012-modelo-acceso-cuentas-y-verificacion.md).
