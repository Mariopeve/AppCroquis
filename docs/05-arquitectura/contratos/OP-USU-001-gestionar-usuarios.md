---
id: OP-USU-001
nombre: Gestionar Usuarios y Asignación de Roles
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-010
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-001: Gestionar Usuarios y Asignación de Roles

## 1. Identificación y Propósito
- **Identificador:** OP-USU-001
- **Nombre:** Gestionar Usuarios y Asignación de Roles
- **Propósito:** Permitir al Administrador dar de alta usuarios policiales, actualizar su número de identificación profesional (NIP/Placa), modificar roles operativos (`AGENTE`, `INSTRUCTOR`, `ADMINISTRADOR`) y habilitar o inhabilitar cuentas conforme al principio de menor privilegio (`RS-001`).
- **Caso de Uso:** CU-010 (Gestionar Usuarios y Asignación de Roles).
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public UsuarioDTO registrarOUsuario(RegistrarUsuarioComando comando, UsuarioAutenticado administrador);
  public UsuarioDTO cambiarEstadoCuenta(UUID usuarioId, boolean activo, UsuarioAutenticado administrador);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `usuarioId` | `UUID` | No | Opcional (presente solo en modificación; ausente en alta). |
| `nombreUsuario` | `String` | Sí | No vacío, alfanumérico entre 3 y 50 caracteres, sin espacios. Único global. |
| `nipPlaca` | `String` | Sí | Número de placa profesional policial, entre 3 y 20 caracteres. Único global. |
| `email` | `String` | Sí | Correo corporativo institucional `@puertoreal.es`. |
| `rol` | `RolUsuario` (Enum) | Sí | Valores permitidos: `AGENTE`, `INSTRUCTOR`, `ADMINISTRADOR`. |
| `activo` | `Boolean` | Sí | Por defecto `true`. |
| `passwordProvisional`| `String` | Condicional | Obligatorio en alta si no se usa enlace temporal (mínimo 12 caracteres, mayúsculas, minúsculas, dígitos y símbolos). |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:**
  1. El usuario que ejecuta la operación debe estar autenticado y disponer estrictamente del rol `ADMINISTRADOR`.
- **Validaciones de Negocio:**
  1. `nombreUsuario` y `nipPlaca` no deben existir previamente en la base de datos (salvo que correspondan al mismo `usuarioId` en actualización).
  2. **Regla de Protección de Último Administrador:** No es posible desactivar ni despojar del rol `ADMINISTRADOR` al único administrador activo en el sistema.

---

## 4. Resultado Esperado
- Objeto inmutable `UsuarioDTO` con: `id`, `nombreUsuario`, `nipPlaca`, `email`, `rol`, `activo`, `ultimoAcceso`. La contraseña nunca se retorna en el DTO.

---

## 5. Errores de Negocio Posibles
- `AccesoDenegadoException`: Si el usuario invocador no es `ADMINISTRADOR`.
- `NombreUsuarioDuplicadoException`: Si el login ya está en uso.
- `NipPlacaDuplicadoException`: Si la placa policial ya pertenece a otro usuario.
- `UltimoAdministradorBloqueadoException`: Al intentar revocar o desactivar al único admin.

---

## 6. Autorización, Transacción y Auditoría
- **Roles Autorizados:** Exclusivamente `ADMINISTRADOR`.
- **Límites Transaccionales:** `@Transactional(rollbackFor = Exception.class)`.
- **Entidades Afectadas:** `USUARIO` (INSERT / UPDATE).
- **Requisitos de Auditoría:** Invoca a `OP-AUD-001` con acción `GESTION_USUARIO`, registrando el usuario modificado, rol asignado y el administrador actuante.
