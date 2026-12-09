---
id: CU-007
nombre: Gestionar y Comparar Hipótesis de Reconstrucción
actor_principal: Instructor / Responsable
actores_soporte: Agente de Atestados
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-007: Gestionar y Comparar Hipótesis de Reconstrucción

## 1. Identificación y Objetivo
- **Identificador:** CU-007
- **Nombre:** Gestionar y Comparar Hipótesis de Reconstrucción
- **Objetivo:** Permitir la creación, duplicación, modificación y comparación lado a lado de hipótesis técnicas alternativas sobre la dinámica del siniestro (e.g., versión conforme a huellas vs. versiones basadas en declaraciones testimoniales), asegurando la total independencia de datos entre ellas.
- **Actor Principal:** Instructor / Responsable.
- **Actores de Soporte:** Agente de Atestados.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un expediente de siniestro con escenario y vehículos registrados.
- **Disparador:**
  - El Instructor pulsa sobre el selector de hipótesis en la cabecera del editor de reconstrucción.

---

## 3. Flujo Principal de Éxito
1. El Instructor pulsa **"Nueva Hipótesis"** o **"Clonar Hipótesis Actual"**.
2. El sistema despliega un formulario solicitando:
   - Nombre identificativo (e.g. `Hipótesis A - Análisis Técnico según Huellas y Daños`, `Hipótesis B - Manifestación de Conductor V2`).
   - Descripción y fundamentos técnicos o testimoniales que sustentan la versión.
3. El Instructor introduce los datos y pulsa **"Crear Hipótesis"**.
4. El sistema crea una nueva entidad `Hipótesis` vinculada al `Siniestro`, aislada de las demás (`RN-006`).
   - Si se seleccionó clonar, el sistema realiza una copia profunda e independiente de las trayectorias y croquis vigentes.
5. El Instructor edita las trayectorias o posiciones específicas para reflejar la mecánica alternativa de esta hipótesis.
6. El Instructor pulsa **"Comparar Hipótesis"**.
7. El sistema presenta una vista dividida (side-by-side) con:
   - Lienzo A (Hipótesis A) y Lienzo B (Hipótesis B) sincronizados en la línea de tiempo.
   - Tabla comparativa de velocidades de aproximación, tiempos de percepción y puntos probables de impacto resultantes en cada una.
8. El Instructor analiza las discrepancias físicas y puede marcar una de ellas como **"Hipótesis Principal Recomendada para el Informe"**, conservando las restantes como anexos de contraste.
9. El sistema persiste el estado y emite registro de auditoría.

---

## 4. Flujos Alternativos

### FA-1: Eliminación de Hipótesis Secundaria
1. El Instructor selecciona una hipótesis secundaria no marcada como principal y pulsa **"Eliminar Hipótesis"**.
2. El sistema solicita confirmación advirtiendo de la pérdida de sus trayectorias específicas.
3. El sistema elimina la hipótesis sin alterar en ningún caso las restantes hipótesis existentes (`RN-006`).

---

## 5. Flujos de Excepción

### FE-1: Intento de Eliminar la Única Hipótesis Existente
- **Paso 1 (FA-1):** El usuario intenta eliminar la única hipótesis asociada a un expediente.
- **Acción:** El sistema deniega la acción: *"Un siniestro en análisis debe contar como mínimo con una hipótesis de reconstrucción activa"*.

---

## 6. Postcondiciones
- **Éxito:** Múltiples hipótesis técnicas coexisten de manera trazable e independiente bajo el mismo expediente de siniestro.
- **Fallo:** La hipótesis no se crea ni se altera la existente.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-009`, `RN-006`, `RS-003`.
- **Entidades de Dominio:** `Siniestro`, `Hipotesis`, `Trayectoria`.
- **Contratos de Operación:** `OP-REC-001` (Crear Hipótesis).
- **Criterios de Aceptación:**
  1. La modificación de un punto de trayectoria en la Hipótesis B no altera la Hipótesis A.
  2. La vista comparativa reproduce ambas hipótesis con el mismo reloj de tiempo de referencia.
