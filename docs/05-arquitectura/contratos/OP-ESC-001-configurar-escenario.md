---
id: OP-ESC-001
nombre: Configurar Escenario Vial y Entorno
modulo: es.puertoreal.rvat.escenario
caso_de_uso: CU-002
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-ESC-001: Configurar Escenario Vial y Entorno

## 1. Identificación y Propósito
- **Identificador:** OP-ESC-001
- **Nombre:** Configurar Escenario Vial y Entorno
- **Propósito:** Registrar o actualizar las condiciones físicas, geométricas, de señalización y meteorológicas de la vía en el siniestro.
- **Caso de Uso:** CU-002.
- **Módulo Responsable:** `es.puertoreal.rvat.escenario`.
- **Firma Prevista:**
  ```java
  public EscenarioDTO configurarEscenario(UUID siniestroId, ConfigurarEscenarioComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro existente y no cerrado. |
| `tipoVia` | `TipoVia` (Enum) | No | `URBANA`, `TRAVESIA`, `INTERURBANA`, `GLORIETA`. Opcional (decisión 2026-11-04). |
| `configuracionTraza` | `ConfiguracionTraza` (Enum) | Sí | `RECTA`, `CURVA`, `INTERSECCION_T`, `CRUCE_4_VIAS`, `ROTONDA`, `INCORPORACION`. |
| `anchuraCalzadaMetros` | `BigDecimal` | Sí | $> 0.0$ y $\le 100.0$, 2 decimales. |
| `numeroCarriles` | `Integer` | Sí | $\ge 1$ y $\le 12$. |
| `estadoFirme` | `EstadoFirme` (Enum) | Sí | `SECO`, `HUMEDO`, `MOJADO`, `ENCHARCADO`, `HIELO_NIEVE`, `GRAVILLA`. |
| `tipoSuperficie` | `TipoSuperficie` (Enum) | Sí | `ASFALTO`, `HORMIGON`, `ADOQUIN`, `TIERRA`. |
| `limiteVelocidadKmh` | `Integer` | No | $\ge 10$ y $\le 150$. |
| `meteorologia` | `CondicionMeteorologica` (Enum) | Sí | `DESPEJADO`, `LLUVIA_DEBIL`, `LLUVIA_FUERTE`, `NIEBLA`. |
| `iluminacion` | `CondicionIluminacion` (Enum) | Sí | `LUZ_NATURAL_PLENA`, `CREPUSCULO`, `NOCHE_ILUMINADA`, `NOCHE_SIN_ALUMBRADO`. |

---

## 3. Precondiciones y Validaciones
- El siniestro no debe estar en estado `CERRADO`.
- Dimensiones métricas coherentes (anchura por carril entre 2.0 y 5.0 metros como advertencia si se desvía).

---

## 4. Resultado Esperado
- `EscenarioDTO` completo con UUID del escenario, coeficientes sugeridos calculados para fricción y confirmación de guardado.

---

## 5. Errores de Negocio
- `SiniestroCerradoException`.
- `ParametrosEscenarioInvalidosException`.
