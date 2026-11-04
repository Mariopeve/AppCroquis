---
id: CU-004
nombre: Registrar Evidencias Físicas y Mediciones
actor_principal: Agente de Atestados
actores_soporte: Instructor / Responsable
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-004: Registrar Evidencias Físicas y Mediciones

## 1. Identificación y Objetivo
- **Identificador:** CU-004
- **Nombre:** Registrar Evidencias Físicas y Mediciones
- **Objetivo:** Registrar las evidencias materiales y huellas recogidas en la calzada tras el accidente (huellas de frenada, derrape, surcos, restos plásticos/metálicos, manchas de líquidos, posición final de reposo de intervinientes y punto probable de impacto), vinculándolas obligatoriamente a puntos de referencia fijos mediante cotas métricas y posibilitando adjuntar fotografías.
- **Actor Principal:** Agente de Atestados.
- **Actores de Soporte:** Instructor / Responsable.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un expediente de siniestro activo en estado editable (`Borrador` o `En Análisis`).
- **Disparador:**
  - El usuario accede a la pestaña **"Evidencias"** de la ficha del siniestro.

---

## 3. Flujo Principal de Éxito

### Paso 1: Definición del Punto de Referencia Fijo
1. El Agente comprueba si ya existe un **Punto de Referencia (PR)** en la escena o pulsa **"Añadir Punto de Referencia"**.
2. El Agente define la ubicación e identificación del elemento fijo en el terreno (e.g. `PR-1: Farola nº 12 frente a C/ Palma 3`, `PR-2: Vértice de bordillo esquina N-E`).
3. El sistema guarda el punto de referencia con un identificador unívoco dentro de la escena.

### Paso 2: Registro de Evidencia Física
4. El Agente pulsa **"Añadir Evidencia"**.
5. El sistema despliega el formulario con los siguientes campos:
   - **Tipología:** Huella de frenada (neumáticos), Huella de derrape / aceleración, Surco o raspadura en calzada, Restos o dispersión de cristales/plásticos, Mancha biológica o de fluidos (aceite/refrigerante), Posición final de reposo de vehículo/persona, Punto probable de contacto/impacto.
   - **Descripción y detalles:** Descripción cualitativa (e.g. *"Huella neumático delantero izquierdo con pérdida progresiva de dibujo"*).
   - **Medidas métricas y acotación:**
     - Longitud total de la marca ($m$).
     - Anchura o radio si procede ($m$).
     - Distancia longitudinal $X$ respecto a un `Punto de Referencia` seleccionado ($m$).
     - Distancia transversal $Y$ (e.g., respecto al borde derecho de la calzada) ($m$).
   - **Asociación opcional:** Vehículo presumiblemente causante (e.g., `V1`).
6. El Agente puede pulsar **"Adjuntar Fotografía"** para cargar una imagen tomada in situ (JPEG/PNG) que documente la huella o resto.
7. El Agente pulsa **"Guardar Evidencia"**.
8. El sistema valida la regla de negocio `RN-003`: la evidencia cuenta con punto de referencia y cotas no negativas.
9. El sistema persiste la entidad `Evidencia`, almacena el fichero adjunto si existe y emite una traza en auditoría.
10. La evidencia se añade a la tabla resumen de evidencias y queda habilitada como capa visible en el lienzo cenital 2D (`CU-005`).

---

## 4. Flujos Alternativos

### FA-1: Evidencia tipo "Huella de Frenada" para Cálculo de Velocidad
1. En el paso 5, el Agente selecciona tipo `Huella de frenada`.
2. El sistema habilita una casilla: **"Habilitar para cálculo cinemático de velocidad orientativa"**.
3. El sistema valida que la longitud medida sea obligatoria y mayor a 0.50 metros.
4. Al guardar, esta huella se marca como elegible para alimentar el módulo de cálculo cinemático (`CU-008`).

---

## 5. Flujos de Excepción

### FE-1: Intento de Guardado sin Punto de Referencia Fijo
- **Paso 8:** El Agente intenta guardar una evidencia métrica sin asociarla a ningún punto de referencia existente.
- **Acción:** El sistema bloquea el guardado en cumplimiento estricto de la regla `RN-003` y muestra la alerta: *"Toda evidencia con acotación métrica debe estar vinculada a un Punto de Referencia fijo identificable en la vía"*.

### FE-2: Archivo Fotográfico Inválido o Supera Tamaño
- **Paso 6:** El Agente sube un fichero no admitido (e.g. `.exe`) o superior al tamaño límite permitido (e.g. 15 MB).
- **Acción:** El sistema rechaza el fichero, no guarda el adjunto y notifica *"Formato de fichero no admitido. Formatos válidos: JPG, PNG, PDF (Máx. 15 MB)"*.

---

## 6. Postcondiciones
- **Éxito:** La evidencia y sus mediciones métricas quedan consolidadas en el expediente y disponibles para la composición cenital y cálculo cinemático.
- **Fallo:** La evidencia no se registra; no se consumen recursos de almacenamiento.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-004`, `RF-005`, `RF-006`, `RN-003`, `RN-008`.
- **Entidades de Dominio:** `Siniestro`, `Evidencia`, `Adjunto`, `PuntoReferencia`.
- **Contratos de Operación:** `OP-EVI-001` (Registrar Evidencia y Medición).
- **Criterios de Aceptación:**
  1. No se admite el alta de evidencia sin punto de referencia asociado.
  2. Las huellas de frenada con longitud verificada se vinculan automáticamente a `CU-008`.
