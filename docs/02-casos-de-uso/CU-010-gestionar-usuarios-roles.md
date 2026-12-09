---
id: CU-010
nombre: Gestionar Usuarios y Permisos
actor_principal: Administrador
actores_soporte: Ninguno
estado: borrador
version: 2.0
actualizado: 2026-11-04
---

# CU-010: Gestionar Usuarios y Permisos

> [!NOTE]
> Versión 2.0 (2026-11-04). Sustituye a la versión 1.0, en la que el administrador daba de alta a usuarios policiales con NIP/placa y correo institucional. El registro de cuentas es ahora abierto y lo realiza cada persona (CU-013). El administrador gestiona las cuentas existentes.

## 1. Identificación y Objetivo
- **Identificador:** CU-010
- **Nombre:** Gestionar Usuarios y Permisos
- **Objetivo:** Permitir al administrador consultar todas las cuentas, suspenderlas o reactivarlas, cambiar su perfil y eliminarlas, con trazabilidad completa.
- **Actor Principal:** Administrador.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. El usuario está autenticado y tiene el perfil `ADMINISTRADOR`.
- **Disparador:**
  - El administrador pulsa **«Administración > Usuarios»**.

---

## 3. Flujo Principal de Éxito
1. El sistema muestra la tabla de cuentas con apodo, correo, estado de cuenta (`PENDIENTE_VERIFICACION`, `ACTIVA`, `SUSPENDIDA`), perfil (`REGISTRADO`, `ADMINISTRADOR`), fecha de alta y último acceso, con búsqueda por apodo o correo.
2. El administrador selecciona una cuenta y elige una acción: **«Suspender»**, **«Reactivar»** o **«Cambiar perfil»**.
3. El sistema solicita una justificación breve.
4. El administrador confirma.
5. El sistema aplica el cambio de forma inmediata (una cuenta suspendida no puede iniciar sesión y se invalidan sus sesiones persistentes).
6. El sistema registra la acción en la auditoría con la identidad del administrador y la cuenta afectada (`RS-012`).
7. El sistema actualiza la tabla y confirma la operación.

---

## 4. Flujos Alternativos

### FA-1: Eliminar una cuenta
1. El administrador selecciona **«Eliminar cuenta»**.
2. El sistema aplica el procedimiento definido para la eliminación y el destino de los trabajos del usuario: **[por definir]** (Q10).
3. La eliminación queda registrada en la auditoría (`RN-015`).

---

## 5. Flujos de Excepción

### FE-1: Último Administrador Activo
- **Paso 2:** El administrador intenta suspender, eliminar o quitar el perfil de administrador a la única cuenta de administrador activa (incluida la propia).
- **Acción:** El sistema bloquea la acción e informa: *«No es posible deshabilitar o despojar de perfil al único administrador activo del sistema»*.

---

## 6. Postcondiciones
- **Éxito:** La cuenta queda modificada y el cambio se aplica en la siguiente petición. Existe registro de auditoría.
- **Fallo:** La cuenta no se modifica.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-012`, `RF-025`, `RS-001`, `RS-003`, `RS-012`, `RN-015`.
- **Entidades de Dominio:** `Usuario`, `RegistroAuditoria`, `SesionPersistente`.
- **Contratos de Operación:** `OP-USU-001`.
- **Criterios de Aceptación:**
  1. Solo el perfil `ADMINISTRADOR` ve y accede a la sección de administración de usuarios.
  2. Todo cambio de estado o de perfil queda auditado con autoría, momento y justificación.
  3. No puede quedar el sistema sin un administrador activo.
