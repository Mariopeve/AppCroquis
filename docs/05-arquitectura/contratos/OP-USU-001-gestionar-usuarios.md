---
id: OP-USU-001
nombre: Gestionar Usuarios y Permisos
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-010
estado: borrador
version: 2.0
actualizado: 2026-11-04
---

# OP-USU-001: Gestionar Usuarios y Permisos

> [!NOTE]
> Versión 2.0. Sustituye a la versión 1.0 (alta de usuarios policiales por el administrador con NIP/placa y correo `@puertoreal.es`). El alta de cuentas es ahora autorregistro (`OP-USU-002`).

## 1. Identificación y Propósito
- **Identificador:** OP-USU-001
- **Nombre:** Gestionar Usuarios y Permisos
- **Propósito:** Permitir al administrador consultar las cuentas, suspenderlas o reactivarlas, cambiar su perfil y eliminarlas.
- **Caso de Uso:** CU-010.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public Page<UsuarioDTO> listarUsuarios(FiltroUsuarios filtro, UsuarioAutenticado administrador);
  public UsuarioDTO cambiarEstadoCuenta(UUID usuarioId, EstadoCuenta nuevoEstado, String justificacion, UsuarioAutenticado administrador);
  public UsuarioDTO cambiarRol(UUID usuarioId, RolUsuario nuevoRol, String justificacion, UsuarioAutenticado administrador);
  public void eliminarCuenta(UUID usuarioId, String justificacion, UsuarioAutenticado administrador);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `usuarioId` | `UUID` | Sí | Cuenta existente. |
| `filtro` | `FiltroUsuarios` | No | Búsqueda por apodo o correo, estado y perfil. |
| `nuevoEstado` | `EstadoCuenta` (Enum) | Sí (en cambio de estado) | `ACTIVA`, `SUSPENDIDA`. Una cuenta `PENDIENTE_VERIFICACION` solo pasa a `ACTIVA` por verificación (`OP-USU-003`). |
| `nuevoRol` | `RolUsuario` (Enum) | Sí (en cambio de rol) | `REGISTRADO`, `ADMINISTRADOR`. |
| `justificacion` | `String` | Sí (en modificaciones) | Texto breve, no vacío. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** El invocador está autenticado con perfil `ADMINISTRADOR`.
- **Validaciones de Negocio:**
  1. **Protección del último administrador:** no se puede suspender, eliminar ni quitar el perfil de administrador a la única cuenta de administrador activa (incluida la propia).
  2. La eliminación de cuenta y el destino de los trabajos del usuario siguen el procedimiento **[por definir]** (Q10, `RN-015`).

---

## 4. Resultado Esperado
- `UsuarioDTO` con: `id`, `nombreUsuario`, `email`, `rol`, `estadoCuenta`, `creadoEn`, `ultimoAcceso`. La contraseña y los hashes nunca se devuelven.

---

## 5. Errores de Negocio Posibles
- `AccesoDenegadoException`: el invocador no es `ADMINISTRADOR`.
- `UsuarioNoEncontradoException`.
- `UltimoAdministradorBloqueadoException`.
- `JustificacionObligatoriaException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** exclusivamente `ADMINISTRADOR`.
- **Límites transaccionales:** `@Transactional(rollbackFor = Exception.class)`.
- **Efectos secundarios:** Al suspender o eliminar, se revocan las sesiones persistentes del usuario.
- **Entidades afectadas:** `USUARIO`, `SESION_PERSISTENTE`.
- **Auditoría:** Invoca a `OP-AUD-001` con `GESTION_USUARIO`, registrando la cuenta afectada, el cambio y la justificación (`RS-012`).
