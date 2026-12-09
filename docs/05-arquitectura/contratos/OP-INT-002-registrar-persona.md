---
id: OP-INT-002
nombre: Registrar Persona Interviniente
modulo: es.puertoreal.rvat.interviniente
caso_de_uso: CU-003
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-INT-002: Registrar Persona Interviniente

## 1. Identificación y Propósito
- **Identificador:** OP-INT-002
- **Nombre:** Registrar Persona Interviniente
- **Propósito:** Asociar una persona implicada (conductor, ocupante, peatón) a un expediente y, opcionalmente, a un vehículo registrado, bajo principios estrictos de minimización de datos personales.
- **Caso de Uso:** CU-003.
- **Módulo Responsable:** `es.puertoreal.rvat.interviniente`.
- **Firma Prevista:**
  ```java
  public PersonaDTO registrarPersona(UUID siniestroId, RegistrarPersonaComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro editable. |
| `vehiculoId` | `UUID` | No | Opcional (obligatorio si el rol es conductor u ocupante). |
| `rol` | `RolInterviniente` (Enum) | Sí | `CONDUCTOR`, `OCUPANTE`, `PEATON`, `CICLISTA`. |
| `identificadorPseudonimizado` | `String` | Sí | e.g. `Iniciales M.P.V.` o NIF anonimizado según política DPO. |
| `gravedadLesion` | `GravedadLesion` (Enum) | Sí | `ILESO`, `LEVE`, `GRAVE`, `FALLECIDO`. |
| `resultadoAlcoholemia` | `ResultadoTest` (Enum) | No | `NEGATIVO`, `POSITIVO_TASA`, `NEGATIVA_A_SOMETERSE`, `NO_PRACTICADA`. |

---

## 3. Precondiciones y Validaciones
- Si el rol es `CONDUCTOR`, el vehículo asociado no debe tener ya asignado otro conductor en el momento del siniestro.
- El siniestro no debe estar cerrado.

---

## 4. Resultado Esperado
- `PersonaDTO` con su UUID asignado y vinculaciones.
