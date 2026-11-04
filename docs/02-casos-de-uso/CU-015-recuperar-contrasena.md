---
id: CU-015
nombre: Recuperar Contraseña
actor_principal: Usuario registrado
actores_soporte: Servicio de correo electrónico
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-015: Recuperar Contraseña

## 1. Identificación y Objetivo
- **Identificador:** CU-015
- **Nombre:** Recuperar Contraseña
- **Objetivo:** Permitir que un usuario que ha olvidado su contraseña establezca una nueva mediante un enlace enviado a su correo.
- **Actor Principal:** Usuario registrado.
- **Actores de Soporte:** Servicio de correo electrónico.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** El usuario tiene acceso al correo asociado a su cuenta.
- **Disparador:** El usuario pulsa **«¿Has olvidado tu contraseña?»**.

---

## 3. Flujo Principal de Éxito
1. El usuario introduce su correo electrónico.
2. El sistema responde con el mismo mensaje exista o no una cuenta con ese correo (`RS-008`) y, si existe, envía un correo con un enlace seguro de recuperación.
3. El usuario abre el enlace.
4. El sistema muestra el formulario de contraseña nueva y su confirmación, con los requisitos mínimos **[por definir]**.
5. El usuario introduce la contraseña nueva.
6. El sistema guarda el hash de la nueva contraseña, invalida el enlace y las sesiones persistentes existentes (`RS-009`) y lo registra en la auditoría.
7. El usuario puede iniciar sesión (`CU-014`).

---

## 4. Flujos Alternativos

### FA-1: Solicitudes repetidas
1. Si el usuario solicita varios enlaces seguidos, el sistema aplica los límites de `RS-011`.

---

## 5. Flujos de Excepción

### FE-1: Enlace caducado o ya usado
- **Paso 3:** El sistema informa y permite solicitar un enlace nuevo.

### FE-2: Contraseñas distintas o no válidas
- **Paso 5:** El sistema indica el error y mantiene el enlace válido.

---

## 6. Postcondiciones
- **Éxito:** La contraseña queda cambiada y el enlace usado queda inválido.
- **Fallo:** La contraseña no cambia.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-018`, `RS-007`, `RS-008`, `RS-009`, `RS-011`.
- **Entidades de Dominio:** `Usuario`, `TokenCuenta`, `SesionPersistente`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-USU-004`.
- **Diagrama de Secuencia:** `SEQ-009`.
- **Criterios de Aceptación:**
  1. El enlace es de un solo uso y caduca.
  2. La solicitud no revela si el correo está registrado.
  3. Tras el cambio, las sesiones persistentes anteriores dejan de ser válidas.
