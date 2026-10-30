---
id: OP-INT-001
nombre: Registrar Vehículo Interviniente
modulo: es.puertoreal.rvat.interviniente
caso_de_uso: CU-003
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-INT-001: Registrar Vehículo Interviniente

## 1. Identificación y Propósito
- **Identificador:** OP-INT-001
- **Nombre:** Registrar Vehículo Interviniente
- **Propósito:** Dar de alta un vehículo implicado en el siniestro con sus cotas geométricas y masa estimada para alimentar el lienzo cenital 2D a escala real y los cálculos físicos.
- **Caso de Uso:** CU-003.
- **Módulo Responsable:** `es.puertoreal.rvat.interviniente`.
- **Firma Prevista:**
  ```java
  public VehiculoDTO registrarVehiculo(UUID siniestroId, RegistrarVehiculoComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro editable. |
| `codigoEscena` | `String` | Sí | e.g. `V1`, `V2`, identificador breve único por siniestro. |
| `categoria` | `CategoriaVehiculo` (Enum) | Sí | `TURISMO`, `MOTOCICLETA`, `CICLOMOTOR`, `FURGONETA`, `CAMION`, `AUTOBUS`, `VMP`, `BICICLETA`. |
| `marcaModelo` | `String` | Sí | Texto descriptivo (e.g. `Renault Mégane`). |
| `matricula` | `String` | No | Formato oficial español o extranjero. |
| `longitudMetros` | `BigDecimal` | Sí | $> 0.5$ y $\le 25.0$ metros, 2 decimales. |
| `anchuraMetros` | `BigDecimal` | Sí | $> 0.3$ y $\le 3.5$ metros, 2 decimales. |
| `masaKg` | `BigDecimal` | No | Masa estimada en kg ($> 10$ y $\le 60000$). |
| `colorHex` | `String` | No | Color representativo en lienzo (e.g. `#0B2545`). |

---

## 3. Precondiciones y Validaciones
- Siniestro abierto y no cerrado.
- `codigoEscena` no repetido dentro del mismo siniestro.
- Dimensiones estrictamente positivas.

---

## 4. Resultado Esperado
- `VehiculoDTO` conteniendo: `id` (UUID), `codigoEscena`, cotas a escala y estado de persistencia.
