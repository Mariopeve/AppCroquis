---
id: OP-INF-001
nombre: Generar y Compilar Informe Técnico PDF
modulo: es.puertoreal.rvat.informe
caso_de_uso: CU-009
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-INF-001: Generar y Compilar Informe Técnico PDF

## 1. Identificación y Propósito
- **Identificador:** OP-INF-001
- **Nombre:** Generar y Compilar Informe Técnico PDF
- **Propósito:** Ensamblar en servidor todos los bloques del siniestro (carátula, croquis cenital a escala, evidencias métricas, hipótesis y cálculos con su leyenda preceptiva) y emitir el documento binario PDF formal.
- **Caso de Uso:** CU-009.
- **Módulo Responsable:** `es.puertoreal.rvat.informe`.
- **Firma Prevista:**
  ```java
  public InformeGeneradoDTO generarInformePDF(UUID siniestroId, ConfiguracionInformeComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro existente con al menos una hipótesis. |
| `hipotesisPrincipalId` | `UUID` | Sí | Hipótesis cuyo croquis y datos se maquetarán. |
| `incluirComparativaHipotesis` | `Boolean` | Sí | Si es true, añade anexo con hipótesis alternativas. |
| `incluirAnexoFotografico` | `Boolean` | Sí | Si es true, añade fotografías de evidencias. |

---

## 3. Precondiciones y Validaciones
- Debe existir un croquis o escena guardada para la hipótesis seleccionada.
- El informe incorpora forzosamente la leyenda preceptiva de limitación pericial `RN-004`.

---

## 4. Resultado Esperado
- `InformeGeneradoDTO` conteniendo:
  - `documentoPdfBytes`: Flujo de bytes del PDF generado.
  - `nombreFichero`: e.g. `Informe_RVAT_2026_00142_AT.pdf`.
  - `hashSha256`: Hash criptográfico de integridad.
  - `generadoEn`: Timestamp UTC.
