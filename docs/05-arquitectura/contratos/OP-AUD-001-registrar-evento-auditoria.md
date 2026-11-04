---
id: OP-AUD-001
nombre: Registrar Evento Inmutable de Auditoría
modulo: es.puertoreal.rvat.auditoria
caso_de_uso: Transversal / CU-011
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-AUD-001: Registrar Evento Inmutable de Auditoría

## 1. Identificación y Propósito
- **Identificador:** OP-AUD-001
- **Nombre:** Registrar Evento Inmutable de Auditoría
- **Propósito:** Registrar de forma automática, desacoplada e inalterable cada acción relevante ejecutada en el sistema, en una transacción independiente que preserve la traza incluso si la operación de negocio posterior fallase por auditoría.
- **Caso de Uso:** Transversal a todos los casos de uso / CU-011.
- **Módulo Responsable:** `es.puertoreal.rvat.auditoria`.
- **Firma Prevista:**
  ```java
  public void registrarEvento(EventoAuditoriaComando evento);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `usuarioId` | `UUID` | Sí | Identificador del usuario que origina la acción. |
| `nombreUsuario` | `String` | Sí | Apodo del usuario actuante en el momento del evento. Sustituye a `nipPlaca`. |
| `tipoAccion` | `TipoAccionAuditoria` (Enum) | Sí | `CREAR_SINIESTRO`, `MODIFICAR_ESCENARIO`, `REGISTRAR_EVIDENCIA`, `GUARDAR_CROQUIS`, `CALCULAR_VELOCIDAD`, `EXPORTAR_PDF`, `CERRAR_SINIESTRO`, `INICIO_SESION`, `REGISTRAR_CUENTA`, `VERIFICAR_CORREO`, `SOLICITAR_RECUPERACION`, `RESTABLECER_PASSWORD`, `GESTION_USUARIO`, `ELIMINAR_CROQUIS`, `GUARDAR_PROYECTO`, `ELIMINAR_PROYECTO`, `EXPORTAR_CROQUIS`, `ADMIN_MODIFICAR_TRABAJO`, `ADMIN_ELIMINAR_TRABAJO`. |
| `entidadNombre` | `String` | Sí | Nombre de la entidad afectada (e.g. `Siniestro`, `Calculo`). |
| `entidadId` | `UUID` | No | UUID del registro modificado. |
| `detallesJson` | `String` | No | Parámetros clave o resumen del cambio en formato JSON estructurado. |
| `direccionIp` | `String` | Sí | IP del cliente HTTP. |

---

## 3. Precondiciones y Validaciones
- La marca temporal se genera siempre en el servidor en hora UTC (`Instant.now()`).
- No existe ningún método en la interfaz ni en el repositorio para actualizar (`UPDATE`) o eliminar (`DELETE`) registros de auditoría (`RS-003`).

---

## 4. Transacción y Concurrencia
- `@Transactional(propagation = Propagation.REQUIRES_NEW)`. Se asegura de comprometer la auditoría de forma aislada.
- Escritura rápida optimizada (< 50 ms).
