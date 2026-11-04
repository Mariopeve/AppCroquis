---
id: OP-SIN-001
nombre: Alta de Expediente de Siniestro
modulo: es.puertoreal.rvat.siniestro
caso_de_uso: CU-001
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-SIN-001: Alta de Expediente de Siniestro

## 1. Identificación y Propósito
- **Identificador:** OP-SIN-001
- **Nombre:** Alta de Expediente de Siniestro
- **Propósito:** Registrar un nuevo expediente de siniestro de tráfico en estado inicial `Borrador`, asignando referencia de diligencias y metadatos de espacio-tiempo.
- **Caso de Uso:** CU-001 (Gestionar Expediente de Siniestro).
- **Módulo Responsable:** `es.puertoreal.rvat.siniestro`.
- **Firma de Servicio Prevista:**
  ```java
  public SiniestroIdDTO crearSiniestro(CrearSiniestroComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `referenciaDiligencias` | `String` | Sí | No vacío, longitud entre 5 y 50 caracteres, formato alfanumérico con barra o guion (e.g., `2026/00142-AT`). |
| `fechaHoraSuceso` | `Instant` / `ZonedDateTime` | Sí | No puede ser posterior al instante actual (`<= now()`), zona `Europe/Madrid`. |
| `localizacionTexto` | `String` | Sí | Descripción legible del lugar (calle, número o PK), entre 5 y 255 caracteres. |
| `coordenadasGeograficas` | `PuntoGeograficoVO` | No | Latitud $[-90, 90]$, Longitud $[-180, 180]$ (WGS84 / ETRS89). |
| `descripcionPreliminar` | `String` | No | Texto libre explicativo (máx. 2000 caracteres). |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:**
  1. El usuario está autenticado y tiene rol `Agente` o `Instructor`.
- **Validaciones de Dominio:**
  1. `RN-001`: No existe otro siniestro registrado con la misma `referenciaDiligencias` en el año judicial correspondiente.
  2. La fecha-hora no es futura.

---

## 4. Resultado Esperado
- Objeto inmutable `SiniestroIdDTO` conteniendo:
  - `id`: `UUID` generado unívocamente.
  - `referenciaDiligencias`: Cadena normalizada.
  - `estado`: Enum `EstadoSiniestro.BORRADOR`.
  - `creadoEn`: `Instant` en UTC.

---

## 5. Errores de Negocio Posibles
- `ReferenciaDiligenciasDuplicadaException`: Si se vulnera la regla `RN-001`.
- `FechaSiniestroInvalidaException`: Si la fecha es futura.
- `DatosIncompletosSiniestroException`: Si faltan campos obligatorios.

---

## 6. Autorización, Transacción y Efectos Secundarios
- **Roles Autorizados:** `Agente`, `Instructor`, `Administrador`.
- **Límites Transaccionales:** `@Transactional(rollbackFor = Exception.class)`. Escritura atómica en PostgreSQL.
- **Entidades Afectadas:** `Siniestro` (INSERT).
- **Requisitos de Auditoría:** Invoca a `OP-AUD-001` con acción `CREAR_SINIESTRO`, identificando al usuario y UUID creado.
- **Pruebas Asociadas:** `CrearSiniestroUseCaseTest` (unitario), `SiniestroRepositoryIT` (integración con Testcontainers).
