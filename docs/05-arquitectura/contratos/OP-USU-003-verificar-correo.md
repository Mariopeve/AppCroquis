---
id: OP-USU-003
nombre: Verificar Correo Electrónico
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-013
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-003: Verificar Correo Electrónico

## 1. Identificación y Propósito
- **Identificador:** OP-USU-003
- **Nombre:** Verificar Correo Electrónico
- **Propósito:** Activar la cuenta al confirmar el enlace recibido por correo, y permitir solicitar un enlace nuevo.
- **Caso de Uso:** CU-013.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public CuentaDTO verificarCorreo(String token);
  public void reenviarVerificacion(String email);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `token` | `String` | Sí (verificar) | Token del enlace. Se compara por su hash (`RS-008`). |
| `email` | `String` | Sí (reenviar) | Correo de una cuenta pendiente. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Ninguna. La operación es pública.
- **Validaciones de Negocio:**
  1. El token existe, no ha caducado y no se ha usado.
  2. El reenvío invalida el enlace anterior y respeta los límites de `RS-011`. La respuesta es la misma exista o no la cuenta.

---

## 4. Resultado Esperado
- `verificarCorreo`: `CuentaDTO` con `estadoCuenta = ACTIVA`. Se rellena `correo_verificado_en` y `usado_en` del token. No interviene el administrador.
- `reenviarVerificacion`: sin contenido.

---

## 5. Errores de Negocio Posibles
- `TokenInvalidoException`.
- `TokenCaducadoException`.
- `TokenYaUsadoException`.
- `LimiteEnviosExcedidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Acceso público.
- **Límites transaccionales:** `@Transactional`.
- **Entidades afectadas:** `USUARIO` (UPDATE), `TOKEN_CUENTA` (UPDATE/INSERT).
- **Auditoría:** `OP-AUD-001` con `VERIFICAR_CORREO`.
