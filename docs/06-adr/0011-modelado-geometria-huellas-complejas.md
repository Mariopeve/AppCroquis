# ADR-0011: Modelado Geométrico de Huellas y Evidencias Complejas

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect (Pendiente de Aprobación por el Responsable del Proyecto)

## Contexto
En la investigación de siniestros viales existen evidencias físicas lineales simples (e.g. huella de frenada recta en un carril) y evidencias geométricas complejas (e.g. huellas de derrape o derribo en arco de curva, surcos sinuosos de llanta metálica sobre asfalto, polígonos de dispersión de restos y manchas irregulares de hidrocarburos).

El modelo actual en `diccionario-datos.md` contempla `distancia_x_m`, `distancia_y_m`, `longitud_m` y `anchura_m` a nivel de la tabla `EVIDENCIA`. Aunque esto resuelve de forma óptima el 80% de los casos rectilíneos ordinarios, introduce una limitación al intentar dibujar con precisión croquística una trayectoria de huella curvada o una zona de impacto poligonal.

## Alternativas Evaluadas

1. **Alternativa A: Modelo Básico Simplificado (Mantener Fase 1 actual)**
   - La evidencia solo guarda cotas de origen ($X_0, Y_0$) y longitud total rectificada.
   - *Pros:* Simplicidad absoluta en tablas relacionales y persistencia.
   - *Contras:* El lienzo no puede dibujar la curvatura real tomada por los agentes en el terreno; obliga a descomponer manualmente una huella en varias evidencias independientes.

2. **Alternativa B: Extensión Relacional mediante Sub-colección de Vértices (`PUNTO_EVIDENCIA`) [Recomendada]**
   - La entidad `EVIDENCIA` mantiene sus metadatos, tipología, clasificación y vínculo al punto de referencia fijo (`PR`).
   - Se incorpora la entidad débil / tabla hija `PUNTO_EVIDENCIA` con cardinalidad `1:N`:
     - `id` (UUID PK)
     - `evidencia_id` (UUID FK hacia `EVIDENCIA`)
     - `orden_secuencia` (INT $\ge 0$)
     - `cota_x_m` (DECIMAL(7,2), metros)
     - `cota_y_m` (DECIMAL(7,2), metros)
   - La **longitud total** de la huella pasa a ser un **valor derivado** calculado automáticamente mediante la suma euclídea de las distancias entre vértices consecutivos:
     $$d_{\text{total}} = \sum_{i=1}^{n-1} \sqrt{(x_{i+1} - x_i)^2 + (y_{i+1} - y_i)^2}$$
     pudiendo sobrescribirse manualmente si el atestado policial midió la cuerda con cinta métrica flexible sobre el pavimento.
   - *Pros:* Máxima fidelidad y precisión métrica en el croquis 2D. Modelo idéntico y consistente con el diseño ya aprobado para `PUNTO_TRAYECTORIA`.
   - *Contras:* Mayor número de inserciones en base de datos para huellas muy densas (mitigado al usar pocos puntos de quiebre en campo, típicamente 3 a 8 puntos).

3. **Alternativa C: Geometrías WKT / GeoJSON en campo JSONB o PostGIS**
   - Almacenar la huella como un `LineString` o `Polygon` en una columna nativa.
   - *Pros:* Soporta cualquier geometría GIS.
   - *Contras:* Acopla la persistencia a tipos GIS o cadenas no normalizadas, contradiciendo `ADR-0002` que prioriza datos relacionales estándar en Fase 1.

## Decisión Propuesta
Adoptar la **Alternativa B (Sub-colección ordenada de vértices `PUNTO_EVIDENCIA`)** como diseño objetivo para la formalización del modelo de datos de evidencias complejas, dejando la decisión en estado `Propuesta` a la espera de la validación del Responsable del Proyecto.

## Consecuencias
- Mantiene la coherencia arquitectónica con el subsistema de trayectorias (`TRAYECTORIA` $\rightarrow$ `PUNTO_TRAYECTORIA`).
- El cálculo cinemático de velocidad por frenada (`OP-REC-003`) continuará consumiendo la `longitud_m` derivada directamente de la suma de tramos o de la medición directa.
- No se altera el esquema físico hasta la aprobación del cliente y el inicio de la fase de implementación.
