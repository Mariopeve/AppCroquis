---
id: OP-CRO-002
nombre: Gestionar Proyectos
modulo: es.puertoreal.rvat.croquis
caso_de_uso: CU-016
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-CRO-002: Gestionar Proyectos

## 1. Identificación y Propósito
- **Identificador:** OP-CRO-002
- **Nombre:** Gestionar Proyectos
- **Propósito:** Crear, renombrar, consultar y eliminar los proyectos propios del usuario registrado.
- **Caso de Uso:** CU-016.
- **Módulo Responsable:** `es.puertoreal.rvat.croquis`.
- **Firma de Servicio Prevista:**
  ```java
  public ProyectoDTO crearProyecto(CrearProyectoComando comando, UsuarioAutenticado usuario);
  public ProyectoDTO renombrarProyecto(UUID proyectoId, String nombre, UsuarioAutenticado usuario);
  public ProyectoDTO obtenerProyecto(UUID proyectoId, UsuarioAutenticado usuario);
  public void eliminarProyecto(UUID proyectoId, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `proyectoId` | `UUID` | Sí (salvo alta) | Proyecto del usuario. |
| `nombre` | `String` | Sí | No vacío, hasta 150 caracteres. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Usuario autenticado con cuenta `ACTIVA`.
- **Validaciones de Negocio:**
  1. El proyecto pertenece al usuario (`RN-011`, `RS-010`).
  2. Si el proyecto tiene croquis, el efecto de eliminarlo (borrar los croquis o dejarlos como individuales) está **[por definir]**.
  3. La organización del proyecto en fases del mismo accidente está **pendiente** (Q3).

---

## 4. Resultado Esperado
- `ProyectoDTO` con `id`, `nombre`, croquis contenidos y fechas.

---

## 5. Errores de Negocio Posibles
- `CuentaNoVerificadaException`.
- `AccesoDenegadoException`.
- `ProyectoNoEncontradoException`.
- `NombreProyectoInvalidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** `REGISTRADO` (sobre sus proyectos).
- **Límites transaccionales:** `@Transactional`.
- **Entidades afectadas:** `PROYECTO`, `CROQUIS`.
- **Auditoría:** `OP-AUD-001` con `GUARDAR_PROYECTO` y `ELIMINAR_PROYECTO`.
