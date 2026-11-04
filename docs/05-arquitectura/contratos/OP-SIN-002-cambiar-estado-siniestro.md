---
id: OP-SIN-002
nombre: Cambiar Estado del Siniestro
modulo: es.puertoreal.rvat.siniestro
caso_de_uso: CU-001
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-SIN-002: Cambiar Estado del Siniestro

## 1. Identificación y Propósito
- **Identificador:** OP-SIN-002
- **Nombre:** Cambiar Estado del Siniestro
- **Propósito:** Gestionar la máquina de estados del expediente de siniestro (`BORRADOR -> EN_ANALISIS -> CERRADO`), validando las condiciones previas y aplicando la inmutabilidad sobre siniestros cerrados.
- **Caso de Uso:** CU-001.
- **Módulo Responsable:** `es.puertoreal.rvat.siniestro`.
- **Firma Prevista:**
  ```java
  public SiniestroEstadoDTO cambiarEstado(UUID siniestroId, EstadoSiniestro nuevoEstado, String motivo, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Debe existir en la base de datos. |
| `nuevoEstado` | `EstadoSiniestro` (Enum) | Sí | Valores válidos: `BORRADOR`, `EN_ANALISIS`, `CERRADO`. |
| `motivo` | `String` | Condicional | Obligatorio si se solicita reapertura de un siniestro `CERRADO` a `EN_ANALISIS`. |

---

## 3. Precondiciones y Validaciones
- **Transiciones válidas:**
  - `BORRADOR` $\rightarrow$ `EN_ANALISIS` (Permitido a `Agente` e `Instructor`).
  - `EN_ANALISIS` $\rightarrow$ `CERRADO` (Permitido únicamente a `Instructor` o `Administrador`).
  - `CERRADO` $\rightarrow$ `EN_ANALISIS` (Excepcional; requiere rol `Administrador` y `motivo` formal de reapertura).
- **Validaciones para Cierre:**
  - El siniestro debe contar con al menos una hipótesis de reconstrucción activa y un croquis guardado.

---

## 4. Resultado Esperado
- `SiniestroEstadoDTO` con: `id`, `estadoAnterior`, `nuevoEstado`, `fechaCambioUTC`.

---

## 5. Errores de Negocio
- `SiniestroNoEncontradoException`.
- `TransicionEstadoInvalidaException`.
- `RequisitosCierreIncompletosException`.
- `AccionDenegadaSiniestroCerradoException` (`RN-002`).

---

## 6. Transacción y Auditoría
- `@Transactional`. Modifica `Siniestro.estado`.
- Emite `OP-AUD-001` con acción `CAMBIO_ESTADO_SINIESTRO` registrando estados previo y resultante.
