---
id: OP-USU-002
nombre: Registrar Cuenta
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-013
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-002: Registrar Cuenta

## 1. Identificación y Propósito
- **Identificador:** OP-USU-002
- **Nombre:** Registrar Cuenta
- **Propósito:** Crear una cuenta gratuita en estado `PENDIENTE_VERIFICACION` y enviar el enlace de verificación del correo.
- **Caso de Uso:** CU-013.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public CuentaRegistradaDTO registrarCuenta(RegistrarCuentaComando comando);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `nombreUsuario` | `String` | Sí | Apodo. Único (`RN-010`). Longitud y caracteres permitidos **[por definir]**. |
| `email` | `String` | Sí | Formato de correo válido. Único (`RN-010`). |
| `password` | `String` | Sí | Requisitos mínimos **[por definir]**. |
| `confirmacionPassword` | `String` | Sí | Igual a `password`. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Ninguna. La operación es pública.
- **Validaciones de Negocio:**
  1. Formato del correo.
  2. El apodo y el correo no existen (`RN-010`).
  3. Las contraseñas coinciden y cumplen los requisitos mínimos.
  4. Se respetan los límites de registro y envío (`RS-011`), sin bloquear por IP compartida.

---

## 4. Resultado Esperado
- `CuentaRegistradaDTO` con `id`, `nombreUsuario`, `email`, `estadoCuenta` (`PENDIENTE_VERIFICACION`).
- Se crea un `TokenCuenta` de tipo `VERIFICACION_CORREO` y se solicita el envío del correo mediante un puerto de salida de notificación por correo. La tecnología de envío no está decidida (Q8).

---

## 5. Errores de Negocio Posibles
- `NombreUsuarioDuplicadoException`.
- `CorreoDuplicadoException`.
- `CorreoInvalidoException`.
- `PasswordNoCoincideException`.
- `PasswordDebilException`.
- `LimiteRegistroExcedidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Usuario sin cuenta (acceso público).
- **Límites transaccionales:** `@Transactional`. La cuenta y el token se confirman antes del envío del correo. Si el envío falla, la cuenta se conserva y se puede reenviar (`OP-USU-003`).
- **Entidades afectadas:** `USUARIO` (INSERT), `TOKEN_CUENTA` (INSERT).
- **Auditoría:** `OP-AUD-001` con `REGISTRAR_CUENTA`.
