---
id: OP-CRO-004
nombre: Administrar Trabajos de Usuarios
modulo: es.puertoreal.rvat.croquis
caso_de_uso: CU-019
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-CRO-004: Administrar Trabajos de Usuarios

## 1. Identificación y Propósito
- **Identificador:** OP-CRO-004
- **Nombre:** Administrar Trabajos de Usuarios
- **Propósito:** Permitir al administrador consultar, modificar y eliminar los proyectos y croquis de cualquier usuario con trazabilidad.
- **Caso de Uso:** CU-019.
- **Módulo Responsable:** `es.puertoreal.rvat.croquis`.
- **Firma de Servicio Prevista:**
  ```java
  public Page<TrabajoResumenDTO> listarTrabajos(FiltroTrabajos filtro, UsuarioAutenticado administrador);
  public CroquisDTO consultarCroquis(UUID croquisId, UsuarioAutenticado administrador);
  public CroquisDTO modificarCroquis(UUID croquisId, GuardarCroquisComando comando, String justificacion, UsuarioAutenticado administrador);
  public void eliminarCroquis(UUID croquisId, String justificacion, UsuarioAutenticado administrador);
  public void eliminarProyecto(UUID proyectoId, String justificacion, UsuarioAutenticado administrador);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `filtro` | `FiltroTrabajos` | No | Por propietario, tipo (proyecto o croquis) y fechas. |
| `croquisId`, `proyectoId` | `UUID` | Sí (según operación) | Trabajo existente de cualquier usuario. |
| `justificacion` | `String` | Sí (modificar y eliminar) | Texto breve, no vacío. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** El invocador está autenticado con perfil `ADMINISTRADOR`.
- **Validaciones de Negocio:**
  1. Se exige justificación en toda modificación o eliminación.
  2. Procedimiento de eliminación (conservación temporal, aviso al propietario, recuperación): **[por definir]** (Q10, `RN-015`).

---

## 4. Resultado Esperado
- Los listados y consultas devuelven los DTO de `OP-CRO-001` y `OP-CRO-002`. Las modificaciones y eliminaciones dejan registro de auditoría.

---

## 5. Errores de Negocio Posibles
- `AccesoDenegadoException`.
- `CroquisNoEncontradoException`, `ProyectoNoEncontradoException`.
- `JustificacionObligatoriaException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Exclusivamente `ADMINISTRADOR`.
- **Límites transaccionales:** `@Transactional(rollbackFor = Exception.class)`.
- **Entidades afectadas:** `CROQUIS`, `PROYECTO`.
- **Auditoría:** `OP-AUD-001` con `ADMIN_MODIFICAR_TRABAJO` y `ADMIN_ELIMINAR_TRABAJO`, registrando administrador, propietario afectado, trabajo y justificación (`RS-012`).
