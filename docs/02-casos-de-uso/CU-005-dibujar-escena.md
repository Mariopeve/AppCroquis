---
id: CU-005
nombre: Dibujar Escena Cenital 2D a Escala
actor_principal: Instructor / Responsable
actores_soporte: Agente de Atestados
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-005: Dibujar Escena Cenital 2D a Escala

## 1. Identificación y Objetivo
- **Identificador:** CU-005
- **Nombre:** Dibujar Escena Cenital 2D a Escala
- **Objetivo:** Proporcionar al instructor un editor visual bidimensional interactivo en vista de planta (cenital) a escala métrica real, donde posicionar la vía, elementos fijos, evidencias, vehículos y puntos de impacto con precisión métrica y angular.
- **Actor Principal:** Instructor / Responsable.
- **Actores de Soporte:** Agente de Atestados.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un siniestro en estado `Borrador` o `En Análisis`.
  2. Se han registrado previamente los datos básicos de calzada (`CU-002`) y al menos un vehículo o evidencia (`CU-003`, `CU-004`).
- **Disparador:**
  - El usuario pulsa la pestaña **"Reconstrucción"** y selecciona la subsección **"Lienzo 2D"**.

---

## 3. Flujo Principal de Éxito
1. El sistema carga el editor de lienzo 2D en pantalla completa o panel central con:
   - Lienzo cenital con rejilla métrica configurable (paso de rejilla a 1 m, 0.5 m, 0.1 m).
   - Indicador de escala visual en metros y orientación (flecha Norte).
   - Barra de herramientas superior (seleccionar, desplazar, rotar, medir cotas, capas de visibilidad, zoom interactivo).
   - Panel lateral izquierdo: Catálogo de elementos disponibles (Vía generada por el escenario, vehículos registrados `V1`, `V2`, evidencias registradas, señales viales).
   - Panel lateral derecho: Inspector de propiedades del elemento seleccionado (coordenadas $X, Y$ en metros, orientación $\theta$ en grados, dimensiones métricas).
2. El sistema renderiza automáticamente la base de la vía según los datos guardados en el `Escenario` (anchura de calzada, carriles, arcenes).
3. El Instructor arrastra desde el panel izquierdo los vehículos y evidencias físicas sobre la calzada.
4. El Instructor ajusta la posición precisa ($X, Y$) y el ángulo de rotación ($\theta \in [0^\circ, 360^\circ)$) de cada vehículo respecto al punto de referencia de la calzada.
5. El Instructor activa la herramienta **"Cota métrica"** para verificar que las distancias visuales en el lienzo coinciden exactamente con las cotas recogidas en el atestado físico.
6. El Instructor sitúa el **Punto Probable de Impacto (PPI)** señalizando el contacto inicial entre intervinientes.
7. El Instructor pulsa **"Guardar Escena"**.
8. El sistema valida que las entidades no posean coordenadas indefinidas (NaN) o escalas incoherentes.
9. El sistema serializa la escena geométrica en formato estructurado (JSON de escena) y la persiste en el agregado de la hipótesis activa (`CU-007`).
10. El sistema emite un evento de auditoría y muestra confirmación visual de guardado.

---

## 4. Flujos Alternativos

### FA-1: Bloqueo y Ocultación por Capas
1. El Instructor abre el panel de **"Capas"** en el lienzo.
2. Puede conmutar la visibilidad o bloquear la edición de:
   - Capa de Geometría de Vía.
   - Capa de Evidencias y Cotas Fijas.
   - Capa de Vehículos e Impacto.
   - Capa de Anotaciones Policiales.
3. El sistema actualiza el renderizado del lienzo en tiempo real respetando los bloqueos para evitar desplazamientos accidentales de cotas fijadas.

---

## 5. Flujos de Excepción

### FE-1: Error de Renderizado en Cliente
- **Paso 1:** El navegador del cliente sufre una pérdida de contexto WebGL/Canvas o no soporta aceleración 2D adecuada.
- **Acción:** El sistema detecta la degradación, conmuta automáticamente a renderizado Canvas 2D estándar por software y notifica al usuario: *"Aceleración gráfica limitada detectada; conmutando a modo de compatibilidad"*.

---

## 6. Postcondiciones
- **Éxito:** La configuración geométrica y espacial de la escena queda persistida y vinculada a la hipótesis técnica activa del siniestro.
- **Fallo:** La escena previa no se sobreescribe y se preserva el estado anterior.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-007`, `RNF-001`, `RNF-002`, `RNF-003`.
- **Entidades de Dominio:** `Hipotesis`, `EscenaGeometria`, `Vehiculo`, `Evidencia`.
- **Contratos de Operación:** `OP-REC-001` (Crear Hipótesis), `OP-REC-002` (Actualizar Trayectoria).
- **Criterios de Aceptación:**
  1. Los vehículos en el lienzo respetan exactamente las dimensiones métricas guardadas en su ficha.
  2. Toda modificación de coordenadas actualiza en tiempo real las cotas en el inspector de propiedades.
