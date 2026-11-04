---
id: CU-017
nombre: Gestionar la Cuenta Propia
actor_principal: Usuario registrado
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-017: Gestionar la Cuenta Propia

## 1. Identificación y Objetivo
- **Identificador:** CU-017
- **Nombre:** Gestionar la Cuenta Propia
- **Objetivo:** Permitir que el usuario registrado consulte y gestione los datos de su propia cuenta.
- **Actor Principal:** Usuario registrado.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** El usuario tiene sesión abierta con una cuenta `ACTIVA`.
- **Disparador:** El usuario abre **«Mi cuenta»**.

---

## 3. Flujo Principal de Éxito
1. El sistema muestra los datos de la cuenta (apodo, correo, fecha de alta).
2. El usuario realiza una gestión permitida y confirma.
3. El sistema valida, aplica el cambio y lo registra en la auditoría.

> [!NOTE]
> El alcance exacto de la gestión de cuenta (modificar apodo o correo, cambiar la contraseña, cerrar sesiones, solicitar la baja) está **[por definir]**. Un cambio de correo exigiría una nueva verificación. No se asume ninguna operación concreta.

---

## 4. Flujos Alternativos
No definidos hasta cerrar el alcance.

---

## 5. Flujos de Excepción

### FE-1: Apodo o correo en uso
- **Paso 3:** El sistema rechaza el cambio por `RN-010`.

---

## 6. Postcondiciones
- **Éxito:** La cuenta refleja los cambios.
- **Fallo:** La cuenta no se modifica.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-024`, `RN-010`, `RS-007`.
- **Entidades de Dominio:** `Usuario`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-USU-005`.
- **Criterios de Aceptación:** Pendientes de definir el alcance (RF-024).
