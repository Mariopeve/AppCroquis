---
id: OP-REC-001
nombre: Crear o Duplicar Hipótesis de Reconstrucción
modulo: es.puertoreal.rvat.reconstruccion
caso_de_uso: CU-005, CU-007
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-REC-001: Crear o Duplicar Hipótesis de Reconstrucción

## 1. Identificación y Propósito
- **Identificador:** OP-REC-001
- **Nombre:** Crear o Duplicar Hipótesis de Reconstrucción
- **Propósito:** Inicializar o clonar una versión técnica de reconstrucción de la escena para un siniestro, garantizando total independencia de sus trayectorias y croquis respecto a otras hipótesis existentes.
- **Caso de Uso:** CU-005, CU-007.
- **Módulo Responsable:** `es.puertoreal.rvat.reconstruccion`.
- **Firma Prevista:**
  ```java
  public HipotesisDTO crearHipotesis(UUID siniestroId, CrearHipotesisComando comando, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `siniestroId` | `UUID` | Sí | Siniestro en análisis o borrador. |
| `nombre` | `String` | Sí | Entre 3 y 100 caracteres (e.g., `Hipótesis A - Conforme a Huellas`). |
| `descripcion` | `String` | No | Fundamentos técnicos o testimoniales. |
| `hipotesisOrigenId` | `UUID` | No | Si se proporciona, la operación realiza clonación profunda de sus trayectorias y escena. |

---

## 3. Precondiciones y Validaciones
- El siniestro no debe estar en estado `CERRADO`.
- El nombre no debe duplicarse dentro de las hipótesis del mismo siniestro.
- Regla `RN-006`: Los cambios sobre esta hipótesis no afectarán a ninguna otra.

---

## 4. Resultado Esperado
- `HipotesisDTO` persistida con UUID propio, lista para recibir puntos temporales de trayectorias.
