---
id: OP-REC-003
nombre: Calcular Velocidad Cinemática por Frenada
modulo: es.puertoreal.rvat.reconstruccion
caso_de_uso: CU-008
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-REC-003: Calcular Velocidad Cinemática por Frenada

## 1. Identificación y Propósito
- **Identificador:** OP-REC-003
- **Nombre:** Calcular Velocidad Cinemática por Frenada
- **Propósito:** Ejecutar el cálculo cinemático de estimación de velocidad mínima previa a partir de una huella de frenada, persistiendo los parámetros, el rango de incertidumbre y la cita de referencia obligatoria.
- **Caso de Uso:** CU-008.
- **Módulo Responsable:** `es.puertoreal.rvat.reconstruccion`.
- **Firma Prevista:**
  ```java
  public CalculoResultadoDTO calcularVelocidadFrenada(UUID hipotesisId, ParametrosCalculoFrenadaVO parametros, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `hipotesisId` | `UUID` | Sí | Hipótesis a la que se asocia el cálculo. |
| `evidenciaHuellaId` | `UUID` | Sí | Evidencia de tipo `HUELLA_FRENADA` con longitud positiva. |
| `longitudFrenadaMetros` | `BigDecimal` | Sí | $> 0.1\text{ m}$. |
| `coeficienteRozamientoMu` | `BigDecimal` | Sí | $\mu \in [0.05, 1.20]$ (`RN-008`). |
| `pendientePorcentaje` | `BigDecimal` | Sí | e.g. $[-25.0, +25.0]\%$. |
| `eficaciaFrenada` | `BigDecimal` | Sí | $\in (0.0, 1.0]$ (1.0 = 100%). |
| `velocidadResidualKmh` | `BigDecimal` | No | $\ge 0.0\text{ km/h}$ (por defecto 0.0). |
| `citaFuenteBibliografica` | `String` | Sí | Referencia formal del coeficiente (`RN-008`). |

---

## 3. Precondiciones y Validaciones
- La aceleración neta de detención no puede ser nula ni negativa.
- La advertencia legal de carácter orientativo (`RN-004`) debe estar presente en el resultado.

---

## 4. Resultado Esperado
- `CalculoResultadoDTO` con:
  - `velocidadEstimadaKmh`: Valor nominal resultante ($km/h$).
  - `rangoIncertidumbreMinKmh` y `rangoIncertidumbreMaxKmh`.
  - `formulaAplicadaTexto`: Expresión explícita $v_0 = \sqrt{v_r^2 + 2 g (\mu \eta \pm p/100) d}$.
  - `avisoLegalOrientativo`: Texto preceptivo inalterable (`RN-004`).
