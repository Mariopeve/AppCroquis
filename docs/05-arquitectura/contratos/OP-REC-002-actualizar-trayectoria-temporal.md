---
id: OP-REC-002
nombre: Actualizar Trayectorias y Puntos Temporales
modulo: es.puertoreal.rvat.reconstruccion
caso_de_uso: CU-006
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# OP-REC-002: Actualizar Trayectorias y Puntos Temporales

## 1. Identificación y Propósito
- **Identificador:** OP-REC-002
- **Nombre:** Actualizar Trayectorias y Puntos Temporales
- **Propósito:** Persistir la serie de puntos espaciales y cinemáticos en el tiempo ($t, x, y, \theta, v$) para los vehículos intervinientes en una hipótesis concreta, asegurando la consistencia física temporal.
- **Caso de Uso:** CU-006.
- **Módulo Responsable:** `es.puertoreal.rvat.reconstruccion`.
- **Firma Prevista:**
  ```java
  public TrayectoriaDTO actualizarTrayectoria(UUID hipotesisId, UUID vehiculoId, List<PuntoTrayectoriaVO> puntos, UsuarioAutenticado usuario);
  ```

---

## 2. Parámetros de Entrada

| Parámetro | Tipo | Obligatorio | Restricciones / Reglas |
|---|---|---|---|
| `hipotesisId` | `UUID` | Sí | Hipótesis válida de siniestro no cerrado. |
| `vehiculoId` | `UUID` | Sí | Vehículo perteneciente al mismo siniestro. |
| `puntos` | `List<PuntoTrayectoriaVO>` | Sí | Mínimo 2 puntos clave ($t_0$ y $t_{\text{fin}}$). Cada punto contiene: $t\text{ (s)}$, $x\text{ (m)}$, $y\text{ (m)}$, $\theta\text{ (grados [0, 360))}$, $v\text{ (km/h)}$. |

---

## 3. Precondiciones y Validaciones
- `RN-005`: Para la lista de puntos de un mismo vehículo, se debe cumplir estrictamente que $t_{i+1} > t_i$.
- Los valores espaciales ($x, y$) deben ser finitos (no NaN, no infinitos).
- Las velocidades no pueden ser negativas.

---

## 4. Resultado Esperado
- `TrayectoriaDTO` consolidada con los puntos persistidos y la interpolación calculada para la reproducción fluida en el lienzo 2D.
