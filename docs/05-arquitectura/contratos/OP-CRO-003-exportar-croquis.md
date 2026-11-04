---
id: OP-CRO-003
nombre: Exportar Croquis a PDF y PNG
modulo: es.puertoreal.rvat.croquis
caso_de_uso: CU-018
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-CRO-003: Exportar Croquis a PDF y PNG

## 1. Identificación y Propósito
- **Identificador:** OP-CRO-003
- **Nombre:** Exportar Croquis a PDF y PNG
- **Propósito:** Generar un archivo PDF o PNG del croquis abierto, con o sin cuenta, conservando la escala.
- **Caso de Uso:** CU-018 (y CU-012).
- **Módulo Responsable:** `es.puertoreal.rvat.croquis`.
- **Firma de Servicio Prevista:**
  ```java
  public ArchivoExportadoDTO exportarCroquis(ExportarCroquisComando comando, UsuarioAutenticado usuarioOpcional);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `formato` | `FormatoExportacion` (Enum) | Sí | `PDF`, `PNG`. |
| `croquisId` | `UUID` | No | Para un croquis guardado, del propietario. |
| `contenido` | Estructura del croquis | No | Para un croquis abierto sin guardar (usuario sin cuenta). Uno de los dos, `croquisId` o `contenido`, es obligatorio. |
| `datosAccidente` | `DatosAccidente` | No | Si están rellenos, el PDF los incluye. Ninguno es obligatorio (`RN-013`). |

---

## 3. Precondiciones y Validaciones
- **Precondiciones:** Ninguna para un croquis abierto. Para un `croquisId`, el solicitante es el propietario (`RS-010`).
- **Validaciones de Negocio:**
  1. El formato es soportado.
  2. El contenido es válido.
  3. La exportación se genera a partir de los datos estructurados, conservando escala y cotas.
  4. El archivo no se presenta como documento policial oficial (`RN-012`).

---

## 4. Resultado Esperado
- `ArchivoExportadoDTO` con nombre, tipo MIME y contenido. Sin cuenta, no se almacena nada en el servidor (`RN-014`).

---

## 5. Errores de Negocio Posibles
- `FormatoNoSoportadoException`.
- `ContenidoCroquisInvalidoException`.
- `AccesoDenegadoException`.
- `FalloGeneracionExportacionException`.

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** Acceso público (croquis abierto), propietario o administrador (croquis guardado).
- **Límites transaccionales:** Solo lectura.
- **Auditoría:** Con sesión iniciada, `OP-AUD-001` con `EXPORTAR_CROQUIS`. Sin sesión, no hay usuario que auditar.
- **Relación:** El informe técnico de siniestro es otra operación (`OP-INF-001`).
