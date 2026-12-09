---
id: CU-014
nombre: Iniciar Sesión y Mantener la Sesión
actor_principal: Usuario registrado
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-014: Iniciar Sesión y Mantener la Sesión

## 1. Identificación y Objetivo
- **Identificador:** CU-014
- **Nombre:** Iniciar Sesión y Mantener la Sesión
- **Objetivo:** Permitir que un usuario con cuenta verificada se identifique, acceda a sus trabajos y, si lo desea, mantenga la sesión iniciada de forma segura.
- **Actor Principal:** Usuario registrado.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** El usuario tiene una cuenta `ACTIVA`.
- **Disparador:** El usuario pulsa **«Iniciar sesión»**.

---

## 3. Flujo Principal de Éxito
1. El sistema muestra el formulario: **Usuario o correo electrónico**, **Contraseña**, casilla **«Recordarme»**, enlace **«¿Has olvidado tu contraseña?»** y acceso a **«Crear cuenta»**.
2. El usuario introduce su apodo o su correo y su contraseña y pulsa **«Iniciar sesión»**.
3. El sistema valida las credenciales.
4. El sistema abre la sesión y muestra el acceso a sus proyectos y croquis.
5. Si marcó **«Recordarme»**, el sistema crea una sesión persistente protegida (`RS-009`). Nunca se almacena la contraseña en el navegador (`RS-007`).
6. El sistema registra el inicio de sesión en la auditoría.

---

## 4. Flujos Alternativos

### FA-1: Había un croquis abierto sin cuenta
1. El usuario tenía un croquis abierto antes de iniciar sesión.
2. El sistema permite guardarlo en su cuenta (`RF-019`). Mecánica pendiente (Q7).

### FA-2: Recuperación de contraseña
1. El usuario pulsa **«¿Has olvidado tu contraseña?»** y continúa en `CU-015`.

---

## 5. Flujos de Excepción

### FE-1: Credenciales incorrectas
- **Paso 3:** El sistema muestra un mensaje genérico que no revela si falló el usuario o la contraseña.

### FE-2: Cuenta pendiente de verificación o suspendida
- **Paso 3:** Si está pendiente, el sistema indica que debe verificar su correo y ofrece reenviar el enlace. Si está suspendida, niega el acceso e informa de que contacte con el administrador.

---

## 6. Postcondiciones
- **Éxito:** Sesión abierta. Con «Recordarme», existe una sesión persistente revocable.
- **Fallo:** No se abre sesión.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-012`, `RF-017`, `RF-019`, `RS-007`, `RS-009`, `RS-011`.
- **Entidades de Dominio:** `Usuario`, `SesionPersistente`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-USU-006`.
- **Diagrama de Secuencia:** `SEQ-008`.
- **Criterios de Aceptación:**
  1. Se puede entrar con apodo o con correo.
  2. La contraseña no se guarda en el navegador en ningún caso.
  3. Una cuenta suspendida no puede iniciar sesión ni usar una sesión persistente.
