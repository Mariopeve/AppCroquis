---
id: OP-EVI-001
nombre: Registrar Evidencia Física y Mediciones
modulo: es.puertoreal.rvat.evidencia
caso_de_uso: CU-004
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-EVI-001: Registrar Evidencia Física y Mediciones

## 1. Identificación y Propósito
- **Identificador:** OP-EVI-001
- **Nombre:** Registrar Evidencia Física y Mediciones
- **Propósito:** Registrar evidencias materiales levantadas en el lugar de los hechos (huellas de frenada, restos, posiciones finales, punto probable de impacto), exigiendo la vinculación métrica a un punto de referencia fijo.
- **Caso de Uso:** CU-004.
- **Módulo Responsable:** `es.puertoreal.rvat.evidencia`.
- **Firma Prevista:**
  ```java
  public EvidenciaDTO registrarEvidencia(UUID siniestroId, RegistrarEvidenciaComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro editable. |
| `tipoEvidencia` | `TipoEvidencia` (Enum) | Sí | `HUELLA_FRENADA`, `HUELLA_DERRAPE`, `SURCO_CALZADA`, `RESTOS_DISPERSION`, `POSICION_FINAL_VEHICULO`, `PUNTO_IMPACTO`. |
| `descripcion` | `String` | Sí | Detalle descriptivo (máx. 1000 caracteres). |
| `puntoReferenciaId` | `UUID` | Sí | Elemento fijo de referencia en la escena (`RN-003`). |
| `distanciaLongitudinalMetros` | `BigDecimal` | Sí | Cota métrica longitudinal respecto al PR ($m$). |
| `distanciaTransversalMetros` | `BigDecimal` | Sí | Cota métrica transversal ($m$). |
| `longitudPropiaMetros` | `BigDecimal` | Condicional | Obligatorio si el tipo es huella de frenada/derrape ($> 0.1\text{ m}$). |
| `vehiculoAsociadoId` | `UUID` | No | Opcional (si se atribuye al vehículo). |
| `archivoAdjuntoBytes` | `byte[]` / `InputStream` | No | Fotografía probatoria adjunta (JPG/PNG $\le 15\text{ MB}$). |

---

## 3. Precondiciones y Validaciones
- `RN-003`: El `puntoReferenciaId` debe existir y pertenecer al mismo siniestro.
- `longitudPropiaMetros` debe ser mayor que cero si la evidencia es de tipo huella.

---

## 4. Resultado Esperado
- `EvidenciaDTO` persistida con UUID, apta para ser representada en lienzo y utilizada en cálculos.
