---
id: OP-USU-004
nombre: Recuperar Contraseña
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-015
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-004: Recuperar Contraseña

## 1. Identificación y Propósito
- **Identificador:** OP-USU-004
- **Nombre:** Recuperar Contraseña
- **Propósito:** Permitir establecer una contraseña nueva mediante un enlace seguro enviado al correo de la cuenta.
- **Caso de Uso:** CU-015.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public void solicitarRecuperacion(String email);
  public void restablecerPassword(RestablecerPasswordComando comando);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `email` | `String` | Sí (solicitar) | Correo asociado a la cuenta. |
| `token` | `String` | Sí (restablecer) | Token del enlace. Se compara por su hash. |
| `nuevaPassword` | `String` | Sí (restablecer) | Requisitos mínimos **[por definir]**. |
| `confirmacionPassword` | `String` | Sí (restablecer) | Igual a `nuevaPassword`. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Ninguna. La operación es pública.
- **Validaciones de Negocio:**
  1. `solicitarRecuperacion` responde igual exista o no la cuenta (`RS-008`) y respeta `RS-011`.
  2. El token existe, no ha caducado y no se ha usado.
  3. Las contraseñas coinciden y cumplen los requisitos mínimos.

---

## 4. Resultado Esperado
- `solicitarRecuperacion`: sin contenido. Si existe la cuenta, se crea un `TokenCuenta` `RECUPERACION_PASSWORD` y se solicita el envío del correo.
- `restablecerPassword`: se guarda el nuevo hash, se marca el token como usado y se revocan todas las sesiones persistentes de la cuenta (`RS-009`).

---

## 5. Errores de Negocio Posibles
- `TokenInvalidoException`, `TokenCaducadoException`, `TokenYaUsadoException`.
- `PasswordNoCoincideException`, `PasswordDebilException`.
- `LimiteEnviosExcedidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Acceso público.
- **Límites transaccionales:** `@Transactional`.
- **Entidades afectadas:** `TOKEN_CUENTA`, `USUARIO` (UPDATE), `SESION_PERSISTENTE` (UPDATE).
- **Auditoría:** `OP-AUD-001` con `SOLICITAR_RECUPERACION` y `RESTABLECER_PASSWORD`.
