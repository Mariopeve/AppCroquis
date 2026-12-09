---
id: OP-CRO-001
nombre: Guardar y Consultar Croquis
modulo: es.puertoreal.rvat.croquis
caso_de_uso: CU-016
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-CRO-001: Guardar y Consultar Croquis

> [!NOTE]
> El módulo `croquis` es nuevo. Su incorporación a la lista de paquetes de `AGENTS.md` está pendiente de aprobación del responsable.

## 1. Identificación y Propósito
- **Identificador:** OP-CRO-001
- **Nombre:** Guardar y Consultar Croquis
- **Propósito:** Guardar, consultar, listar y eliminar los croquis propios del usuario registrado, de forma estructurada.
- **Caso de Uso:** CU-016.
- **Módulo Responsable:** `es.puertoreal.rvat.croquis`.
- **Firma de Servicio Prevista:**
  ```java
  public CroquisDTO guardarCroquis(GuardarCroquisComando comando, UsuarioAutenticado usuario);
  public CroquisDTO obtenerCroquis(UUID croquisId, UsuarioAutenticado usuario);
  public Page<TrabajoResumenDTO> listarMisTrabajos(UsuarioAutenticado usuario);
  public void eliminarCroquis(UUID croquisId, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `croquisId` | `UUID` | No | Ausente en alta, presente en actualización. |
| `proyectoId` | `UUID` | No | Si está ausente, el croquis es individual. Debe ser un proyecto del mismo propietario. |
| `titulo` | `String` | No | Hasta 150 caracteres. |
| `escalaNominal` | `Integer` | Sí | Escala 1:N. |
| `contenido` | Estructura del croquis | Sí | Elementos, posiciones, dimensiones y capas. Estructura definida en el diseño del editor (fase 9). |
| `expedienteReferencia` | `String` | No | Hasta 50 caracteres, formato libre (`RN-013`). |
| `fechaAccidente` | `LocalDate` | No | Opcional. |
| `lugar` | `String` | No | Hasta 255 caracteres. |
| `observaciones` | `String` | No | Hasta 4000 caracteres. |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** El usuario está autenticado con una cuenta `ACTIVA` (`RN-009`).
- **Validaciones de Negocio:**
  1. Ningún dato del accidente es obligatorio (`RN-013`).
  2. El croquis y el proyecto pertenecen al usuario (`RN-011`, `RS-010`).
  3. El contenido es válido y se guarda la `version_esquema` vigente.

---

## 4. Resultado Esperado
- `CroquisDTO` con identificador, título, proyecto (si procede), contenido y datos opcionales, suficiente para reconstruir y editar el croquis.

---

## 5. Errores de Negocio Posibles
- `CuentaNoVerificadaException`.
- `AccesoDenegadoException`.
- `CroquisNoEncontradoException`, `ProyectoNoEncontradoException`.
- `ContenidoCroquisInvalidoException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** `REGISTRADO` (sobre sus croquis) y `ADMINISTRADOR` (mediante `OP-CRO-004`).
- **Límites transaccionales:** `@Transactional(rollbackFor = Exception.class)`.
- **Entidades afectadas:** `CROQUIS`.
- **Auditoría:** `OP-AUD-001` con `GUARDAR_CROQUIS` y `ELIMINAR_CROQUIS`.
