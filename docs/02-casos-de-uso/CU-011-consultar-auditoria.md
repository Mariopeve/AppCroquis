---
id: CU-011
nombre: Consultar Trazabilidad y Registro de Auditoría
actor_principal: Administrador del Sistema
actores_soporte: Instructor / Responsable (solo lectura de expedientes propios)
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-011: Consultar Trazabilidad y Registro de Auditoría

## 1. Identificación y Objetivo
- **Identificador:** CU-011
- **Nombre:** Consultar Trazabilidad y Registro de Auditoría
- **Objetivo:** Permitir al Administrador (o al Instructor sobre sus propios expedientes) consultar de forma inmutable y filtrada el historial completo de accesos, modificaciones, cálculos cinemáticos, cambios de estado y exportaciones de informes, garantizando la trazabilidad probatoria y la rendición de cuentas según el RGPD y el ENS.
- **Actor Principal:** Administrador del Sistema.
- **Actores de Soporte:** Instructor / Responsable.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. El usuario está autenticado y tiene rol `Administrador` o `Instructor`.
- **Disparador:**
  - El usuario pulsa sobre la opción **"Auditoría y Trazabilidad"** o la pestaña de auditoría del expediente.

---

## 3. Flujo Principal de Éxito
1. El sistema despliega el panel de auditoría presentando una cuadrícula inmutable ordenada cronológicamente de forma descendente:
   - Marca temporal exacta en UTC y local (`dd/MM/yyyy HH:mm:ss`).
   - Identificador del Usuario actuante y NIP profesional.
   - Tipo de acción (`CREAR_SINIESTRO`, `MODIFICAR_ESCENARIO`, `MODIFICAR_TRAYECTORIA`, `CALCULO_VELOCIDAD`, `EXPORTAR_INFORME`, `CERRAR_EXPEDIENTE`, `INICIO_SESION`).
   - Entidad afectada y su identificador UUID.
   - Resumen del cambio o parámetros utilizados.
   - Dirección IP de origen del cliente.
2. El Administrador aplica filtros multicriterio:
   - Rango de fechas.
   - Usuario específico.
   - Tipo de acción.
   - Referencia de atestado/diligencias.
3. El sistema ejecuta una consulta paginada de solo lectura sobre la tabla `REGISTRO_AUDITORIA`.
4. El sistema muestra los resultados de forma clara. La interfaz no dispone de ningún botón ni opción de edición o eliminación de registros (`RS-003`).
5. El Administrador puede pulsar **"Exportar Traza de Auditoría a CSV/PDF"** para aportarlo como prueba de cadena de custodia ante requerimiento judicial.

---

## 4. Flujos Alternativos

### FA-1: Consulta de Auditoría Específica de un Expediente
1. Un `Instructor` accede a la pestaña **"Historial / Auditoría"** dentro de la ficha de un siniestro concreto.
2. El sistema filtra automáticamente para mostrar únicamente los eventos acontecidos sobre ese siniestro y sus entidades hijas.

---

## 5. Flujos de Excepción

### FE-1: Acceso No Autorizado
- **Paso 1:** Un usuario con rol `Agente` intenta acceder a la ruta global de auditoría del sistema.
- **Acción:** El sistema deniega el acceso mediante `HTTP 403 Forbidden` / vista de acceso denegado, registrando el intento de acceso indebido en la propia tabla de auditoría.

---

## 6. Postcondiciones
- **Éxito:** Los registros de auditoría son consultados sin que exista ninguna vía en la aplicación para alterarlos o suprimirlos.
- **Fallo:** En caso de error de base de datos, se muestra un mensaje de fallo de conexión sin exponer trazas técnicas internas.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-013`, `RNF-007`, `RS-001`, `RS-003`.
- **Entidades de Dominio:** `RegistroAuditoria`, `Usuario`, `Siniestro`.
- **Contratos de Operación:** `OP-AUD-001`.
- **Criterios de Aceptación:**
  1. No existe ninguna operación DML de actualización (`UPDATE`) ni borrado (`DELETE`) sobre la tabla de auditoría.
  2. Cada acción sensible (cálculo de velocidad, cierre de siniestro, exportación de informe) queda registrada en menos de 100 ms.
