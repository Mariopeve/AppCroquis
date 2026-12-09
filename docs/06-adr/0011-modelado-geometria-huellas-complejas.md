# ADR-0011: Modelado de Geometrías Complejas Mediante Vértices

- **Estado:** Aceptada
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect, Responsable del Proyecto

## Contexto
En la investigación de siniestros viales se recogen evidencias lineales simples (e.g. huella de frenada recta en un tramo plano) y evidencias geométricas complejas (e.g. huellas de derrape o derribo en curva, surcos sinuosos de llanta metálica sobre asfalto, manchas irregulares de fluidos o polígonos de dispersión de restos). El sistema debe representar fielmente la forma espacial de estas marcas y acotarlas respecto a puntos de referencia fijos (`PR`).

## Decisión
1. **Entidad Principal y Colección de Vértices:** Las evidencias geométricas complejas se representarán mediante la entidad principal `EVIDENCIA` vinculada a una colección ordenada de vértices asociados.
2. **Tabla Hija `PUNTO_EVIDENCIA`:** Los vértices se almacenarán en la tabla hija `PUNTO_EVIDENCIA` con relación `1:N`:
   - `id` (UUID PK).
   - `evidencia_id` (UUID FK hacia `EVIDENCIA`).
   - `orden_secuencia` (INT $\ge 0$, explícitamente persistido).
   - `cota_x_m` (DECIMAL(7,2), metros respecto al origen/PR).
   - `cota_y_m` (DECIMAL(7,2), metros respecto al origen/PR).
3. **Reconstrucción Geométrica:** La geometría se reconstruirá en el lienzo cenital 2D uniendo la secuencia ordenada de vértices mediante segmentos métricos.
4. **Cálculo de Longitud Geométrica Derivada:** La longitud geométrica se calculará automáticamente mediante la suma euclídea de los segmentos consecutivos:
   $$d_{\text{calculada}} = \sum_{i=1}^{n-1} \sqrt{(x_{i+1} - x_i)^2 + (y_{i+1} - y_i)^2}$$
5. **Diferenciación Estricta entre Longitud Medida y Longitud Calculada:**
   - **Longitud Medida Manualmente:** Si los agentes midieron la longitud in situ con cinta métrica flexible (e.g. sobre el desarrollo curvo del asfalto) y consta en el atestado físico, este valor se conservará en un campo específico (`longitud_medida_manual_m`).
   - **Longitud Geométrica Calculada:** Se mantendrá como valor derivado del polígono de vértices (`longitud_geometrica_m`).
   - **Fuente y Naturaleza del Dato:** Quedará siempre documentado si el dato procede de medición directa de campo o de cálculo derivado.
   - **Invariante:** Está terminantemente prohibido sobrescribir una medición manual con un cálculo geométrico o presentar ambos valores como si fueran idénticos o equivalentes.

## Consecuencias
- **Precisión Croquística:** El croquis cenital reproduce fielmente huellas curvas y dispersiones sin aproximaciones groseras.
- **Rigor Pericial:** Se preserva la verdad material recogida por la Policía Local en el lugar del suceso, distinguiendo claramente el hecho empírico medido del valor geométrico interpolado.
- **Consistencia Arquitectónica:** Sigue el mismo patrón estructurado ya validado para la serie temporal de `TRAYECTORIA` y `PUNTO_TRAYECTORIA`.
