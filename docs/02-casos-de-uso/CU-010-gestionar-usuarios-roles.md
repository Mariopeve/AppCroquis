---
id: CU-010
nombre: Gestionar Usuarios y Asignación de Roles
actor_principal: Administrador del Sistema
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-010: Gestionar Usuarios y Asignación de Roles

## 1. Identificación y Objetivo
- **Identificador:** CU-010
- **Nombre:** Gestionar Usuarios y Asignación de Roles
- **Objetivo:** Permitir al Administrador dar de alta usuarios del cuerpo de la Policía Local, asignar número de placa profesional, credenciales seguras, habilitar/deshabilitar cuentas y asignar roles de acceso según el principio de mínimo privilegio (`Agente`, `Instructor`, `Administrador`).
- **Actor Principal:** Administrador del Sistema.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. El usuario está autenticado y posee exclusivamente el rol `Administrador`.
- **Disparador:**
  - El usuario pulsa la opción **"Administración > Usuarios"** en el menú de navegación.

---

## 3. Flujo Principal de Éxito
1. El Administrador accede a la tabla de usuarios registrados, donde visualiza número de placa profesional, nombre/alias, rol asignado, estado de cuenta (`Activa`, `Suspendida`) y fecha de último acceso.
2. El Administrador pulsa **"Nuevo Usuario"**.
3. El sistema solicita:
   - Nombre de usuario / login.
   - Número de Identificación Profesional (NIP / Placa).
   - Rol del sistema: `Agente`, `Instructor / Responsable`, `Administrador`.
   - Correo electrónico institucional `@puertoreal.es`.
4. El Administrador pulsa **"Crear Usuario"**.
5. El sistema valida que el nombre de usuario y el NIP no estén duplicados.
6. El sistema genera la cuenta, emite un enlace de activación temporal o contraseña provisional robusta y persiste la entidad `Usuario`.
7. El sistema registra el alta en la auditoría inmutable (`RS-003`).
8. El sistema muestra mensaje de confirmación y actualiza la cuadrícula de usuarios.

---

## 4. Flujos Alternativos

### FA-1: Modificación de Rol o Desactivación de Cuenta
1. El Administrador selecciona un usuario existente y pulsa **"Editar"** o **"Desactivar Cuenta"**.
2. El sistema aplica el cambio de rol o inhabilita el inicio de sesión del usuario de forma inmediata.
3. Se genera un registro de auditoría con la justificación del cambio.

---

## 5. Flujos de Excepción

### FE-1: Intento de Auto-Desactivación del Último Administrador
- **Paso 1 (FA-1):** El Administrador intenta desactivar su propia cuenta o revocar su rol de Administrador cuando es el único administrador activo del sistema.
- **Acción:** El sistema bloquea la acción informando: *"No es posible deshabilitar o despojar de rol al único administrador activo del sistema"*.

---

## 6. Postcondiciones
- **Éxito:** La cuenta de usuario queda gestionada y sus permisos se aplican en la siguiente sesión o petición.
- **Fallo:** La cuenta no se modifica.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-012`, `RS-001`, `RS-003`.
- **Entidades de Dominio:** `Usuario`, `Rol`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-USU-001`.
- **Criterios de Aceptación:**
  1. Los roles no administradores no tienen visibilidad de la sección de administración de usuarios.
  2. Todo cambio de rol queda auditado con indicación de autoría y momento.
