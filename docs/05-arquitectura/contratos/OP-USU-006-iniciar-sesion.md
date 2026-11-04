---
id: OP-USU-006
nombre: Iniciar y Cerrar Sesión
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-014
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-006: Iniciar y Cerrar Sesión

## 1. Identificación y Propósito
- **Identificador:** OP-USU-006
- **Nombre:** Iniciar y Cerrar Sesión
- **Propósito:** Autenticar al usuario con su apodo o correo y su contraseña, y gestionar la sesión, incluida la sesión persistente de «Recordarme».
- **Caso de Uso:** CU-014.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario` (autenticación con Spring Security, `ADR-0006`).
- **Firma de Servicio Prevista:**
  ```java
  public SesionDTO iniciarSesion(IniciarSesionComando comando);
  public void cerrarSesion(UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `identificador` | `String` | Sí | Apodo o correo electrónico. |
| `password` | `String` | Sí | Contraseña. Nunca se almacena en el navegador (`RS-007`). |
| `recordarme` | `boolean` | No | Por defecto `false`. Si es `true`, se crea una `SesionPersistente` (`RS-009`). |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Ninguna. La operación es pública.
- **Validaciones de Negocio:**
  1. Las credenciales coinciden con una cuenta. El error es genérico y no distingue entre usuario y contraseña.
  2. La cuenta está `ACTIVA`.
  3. Se respetan los límites frente a intentos repetidos (`RS-011`) **[por definir]**.

---

## 4. Resultado Esperado
- `SesionDTO` con el perfil del usuario. Se actualiza `ultimo_acceso`. Con `recordarme`, se crea una sesión persistente con caducidad **[por definir]**.
- `cerrarSesion`: invalida la sesión actual y la persistente asociada.

---

## 5. Errores de Negocio Posibles
- `CredencialesInvalidasException`.
- `CuentaPendienteVerificacionException`.
- `CuentaSuspendidaException`.
- `LimiteIntentosExcedidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Acceso público (iniciar). `REGISTRADO` y `ADMINISTRADOR` (cerrar).
- **Límites transaccionales:** `@Transactional`.
- **Entidades afectadas:** `USUARIO` (UPDATE), `SESION_PERSISTENTE` (INSERT/UPDATE).
- **Auditoría:** `OP-AUD-001` con `INICIO_SESION`.
