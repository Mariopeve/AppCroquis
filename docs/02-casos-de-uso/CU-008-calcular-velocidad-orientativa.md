---
id: CU-008
nombre: Calcular Velocidad Orientativa por Huella de Frenada
actor_principal: Instructor / Responsable
actores_soporte: Agente de Atestados
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-008: Calcular Velocidad Orientativa por Huella de Frenada

## 1. Identificación y Objetivo
- **Identificador:** CU-008
- **Nombre:** Calcular Velocidad Orientativa por Huella de Frenada
- **Objetivo:** Calcular la velocidad mínima estimada previa a la frenada de un vehículo a partir de la longitud métrica de la huella de frenada registrada, el coeficiente de rozamiento ($\mu$) del firme y la pendiente longitudinal ($p$) de la vía, mostrando obligatoriamente en pantalla la fórmula física, los parámetros y la advertencia preceptiva de estimación orientativa.
- **Actor Principal:** Instructor / Responsable.
- **Actores de Soporte:** Agente de Atestados.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un siniestro con al menos una evidencia de tipo `Huella de frenada` con longitud medida en metros (`CU-004`).
  2. Existe un escenario vial configurado con tipo de firme y estado (`CU-002`).
- **Disparador:**
  - El usuario pulsa el botón **"Calcular Velocidad"** en la sección de Cálculos Cinemáticos o en la ficha de la huella de frenada.

---

## 3. Flujo Principal de Éxito
1. El sistema abre el módulo de cálculo cinemático de velocidad por frenada:
   - Muestra de forma destacada y permanente el aviso: *"AVISO LEGAL Y TÉCNICO: Este cálculo cinemático proporciona una estimación física teórica mínima orientativa y no sustituye al peritaje judicial"*.
2. El sistema solicita al Instructor los parámetros de entrada:
   - **Selección de Huella:** Lista desplegable de huellas registradas en el siniestro (e.g. `HF-01: 28.50 m`).
   - **Longitud de frenada ($d$):** Precargada automáticamente de la evidencia métrica seleccionada ($28.50\text{ m}$).
   - **Coeficiente de rozamiento / adherencia ($\mu$):** El sistema propone un rango sugerido en función del tipo y estado del firme guardado en el `Escenario` (e.g. Asfalto seco: $\mu \in [0.70, 0.80]$; Asfalto mojado: $\mu \in [0.45, 0.55]$). El Instructor puede seleccionar el valor medio o introducir un valor empírico fundamentado.
   - **Pendiente longitudinal de la vía ($p$ en %):** (e.g. $+2.5\%$ cuesta arriba o $-1.0\%$ en bajada).
   - **Eficacia del sistema de frenado ($\eta$):** Por defecto $100\%$ ($1.0$), ajustable si se constató anomalía en la inspección técnica ocular.
   - **Velocidad residual al final de la huella ($v_r$):** Por defecto $0\text{ km/h}$ (detención completa); o valor de velocidad estimada en el momento del impacto si la huella terminó en colisión.
3. El Instructor pulsa **"Ejecutar Cálculo"**.
4. El sistema ejecuta el modelo cinemático determinista en el servidor:
   $$v_0 = \sqrt{v_r^2 + 2 \cdot g \cdot (\mu \cdot \eta \pm \frac{p}{100}) \cdot d}$$
   *(con $g = 9.81\text{ m/s}^2$ y conversión a $\text{km/h}$ multiplicando por $3.6$)*.
5. El sistema presenta los resultados de manera detallada:
   - **Velocidad estimada resultante:** Mostrada con un solo decimal y en negrita (e.g. **$78.4\text{ km/h}$**).
   - **Rango de incertidumbre:** Calculado aplicando el intervalo $[\mu_{\min}, \mu_{\max}]$ (e.g. **$74.2\text{ km/h} - 82.5\text{ km/h}$**).
   - **Desglose completo de la fórmula empleada y sustitución explícita de valores.**
   - **Justificación bibliográfica del coeficiente:** Cita formal del manual de referencia según la regla `RN-008`.
6. El Instructor pulsa **"Vincular Cálculo a Hipótesis"**.
7. El sistema guarda la entidad `Calculo` asociada a la `Hipotesis`, almacena los parámetros íntegros y genera una anotación en auditoría.

---

## 4. Flujos Alternativos

### FA-1: Inclusión del Tiempo de Reacción del Conductor
1. El Instructor activa la casilla **"Añadir Distancia de Percepción y Reacción"**.
2. El sistema solicita el tiempo de reacción estimado ($t_r$, por defecto $1.0\text{ s}$ según la DGT) y calcula:
   $$d_r = v_0 \cdot t_r$$
   $$d_{\text{total}} = d_r + d_{\text{frenada}}$$
3. El sistema muestra la distancia total de detención estimada desde el punto de percepción.

---

## 5. Flujos de Excepción

### FE-1: Coeficiente de Rozamiento Fuera de Rango Físico
- **Paso 3:** El usuario introduce un coeficiente de rozamiento inverosímil (e.g., $\mu \le 0$ o $\mu > 1.2$ en vías públicas convencionales).
- **Acción:** El sistema cancela el cálculo y alerta: *"El coeficiente de rozamiento debe situarse entre 0.05 (hielo) y 1.20 (competición/adherencia extrema). Verifique el valor introducido"*.

---

## 6. Postcondiciones
- **Éxito:** El resultado numérico, los supuestos, la fórmula y la cita bibliográfica quedan registrados de forma inmutable vinculados a la hipótesis y listos para ser incorporados al informe PDF.
- **Fallo:** No se guarda ningún cálculo erróneo.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-010`, `RN-004`, `RN-008`.
- **Entidades de Dominio:** `Siniestro`, `Hipotesis`, `Calculo`, `Evidencia`.
- **Contratos de Operación:** `OP-REC-003` (Calcular Velocidad Cinemática).
- **Criterios de Aceptación:**
  1. Es obligatorio que en la interfaz aparezca la advertencia de valor orientativo.
  2. Todo cálculo guardado debe registrar los parámetros exactos y la fórmula física utilizada.
