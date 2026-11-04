---
id: CU-013
nombre: Registrar Cuenta y Verificar Correo
actor_principal: Usuario sin cuenta
actores_soporte: Servicio de correo electrónico
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-013: Registrar Cuenta y Verificar Correo

## 1. Identificación y Objetivo
- **Identificador:** CU-013
- **Nombre:** Registrar Cuenta y Verificar Correo
- **Objetivo:** Permitir que cualquier persona cree una cuenta gratuita, sin aprobación del administrador, y la active confirmando su correo.
- **Actor Principal:** Usuario sin cuenta.
- **Actores de Soporte:** Servicio de correo electrónico.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** Ninguna.
- **Disparador:** El usuario pulsa **«Crear cuenta»**.

---

## 3. Flujo Principal de Éxito
1. El sistema muestra el formulario: **Usuario** (apodo), **Correo electrónico**, **Contraseña** y **Confirmar contraseña**.
2. El usuario rellena los campos y pulsa **«Crear cuenta»**.
3. El sistema valida el formato del correo, que el apodo y el correo no estén en uso (`RN-010`), que ambas contraseñas coincidan y los requisitos mínimos de la contraseña **[por definir]**.
4. El sistema crea la cuenta en estado `PENDIENTE_VERIFICACION` y envía un correo con un enlace de confirmación (`RS-008`).
5. El sistema informa de que debe confirmar su correo. Mientras tanto, el usuario puede seguir usando el editor como usuario sin cuenta (`RN-009`).
6. El usuario abre el enlace del correo.
7. El sistema marca el correo como verificado y la cuenta como `ACTIVA`, sin intervención del administrador.
8. El usuario puede iniciar sesión y guardar sus trabajos (`CU-014`, `CU-016`).

---

## 4. Flujos Alternativos

### FA-1: Había un croquis abierto
1. En el paso 2 el usuario tenía un croquis abierto como usuario sin cuenta.
2. Una vez verificada la cuenta e iniciada la sesión, el usuario puede guardar ese croquis sin empezar de nuevo (`RF-019`). Mecánica pendiente (Q7).

### FA-2: Enlace caducado o ya usado
1. El usuario abre un enlace caducado o utilizado.
2. El sistema informa y permite solicitar un nuevo enlace de verificación, sujeto a los límites de `RS-011`.

---

## 5. Flujos de Excepción

### FE-1: Apodo o correo en uso
- **Paso 3:** El sistema indica en el campo afectado que ya está en uso y no crea la cuenta.

### FE-2: Contraseñas distintas o contraseña débil
- **Paso 3:** El sistema indica el error en el campo y no crea la cuenta.

### FE-3: Fallo en el envío del correo
- **Paso 4:** El sistema informa del fallo y permite reintentar el envío.

---

## 6. Postcondiciones
- **Éxito:** Existe una cuenta `ACTIVA` con correo verificado.
- **Fallo:** No se crea la cuenta, o queda `PENDIENTE_VERIFICACION` sin capacidad de guardar.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-015`, `RF-016`, `RF-019`, `RN-009`, `RN-010`, `RS-007`, `RS-008`, `RS-011`.
- **Entidades de Dominio:** `Usuario`, `TokenCuenta`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-USU-002`, `OP-USU-003`.
- **Diagrama de Secuencia:** `SEQ-007`.
- **Criterios de Aceptación:**
  1. No se puede crear una cuenta con un apodo o correo ya registrados.
  2. Una cuenta sin verificar no guarda trabajos en el servidor.
  3. Al confirmar el enlace la cuenta queda activa sin intervención del administrador.
  4. No se aprueba ni se exige acreditar la condición de agente de policía.
