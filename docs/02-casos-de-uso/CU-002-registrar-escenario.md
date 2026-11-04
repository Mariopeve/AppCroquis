---
id: CU-002
nombre: Registrar Escenario Vial y Entorno
actor_principal: Agente de Atestados
actores_soporte: Instructor / Responsable
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-002: Registrar Escenario Vial y Entorno

## 1. Identificación y Objetivo
- **Identificador:** CU-002
- **Nombre:** Registrar Escenario Vial y Entorno
- **Objetivo:** Definir las características físicas, geométricas y ambientales del tramo de vía donde se produjo el siniestro (tipo de calzada, estado del pavimento, señalización, visibilidad y meteorología).
- **Actor Principal:** Agente de Atestados.
- **Actores de Soporte:** Instructor / Responsable.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un siniestro previamente creado en estado `Borrador` o `En Análisis`.
  2. El usuario tiene permisos de edición sobre el expediente.
- **Disparador:**
  - El agente accede a la pestaña **"Escenario"** de la ficha del siniestro.

---

## 3. Flujo Principal de Éxito
1. El Agente visualiza el formulario estructurado del escenario con las siguientes secciones:
   - **Geometría y Calzada:** Geometría libre de la vía (recta a nivel, curva con radio, rasante, intersección en T, cruce, cruce semaforizado, rotonda o glorieta, incorporación); la clasificación por tipo de vía (urbana, travesía, interurbana) es opcional y no se exige (decisión 2026-11-04), número de carriles, anchura total de la calzada (m), anchura de arcenes/aceras (m).
   - **Firme y Pavimento:** Tipo de superficie (asfalto, hormigón, adoquín), estado del firme (seco, húmedo, mojado, encharcado, presencia de gravilla o aceite).
   - **Señalización:** Velocidad máxima permitida por señal o genérica (km/h), señalización horizontal (marcas viales, pasos de peatones), vertical (Stop, Ceda el paso, semáforos y su fase activa si se conoce).
   - **Condiciones Ambientales:** Meteorología (despejado, lluvia débil, lluvia intensa, niebla, granizo), iluminación (plena luz diurna, crepúsculo, noche con alumbrado artificial encendido, noche sin alumbrado), visibilidad (buena, reducida, nula).
2. El Agente introduce los valores correspondientes observados en el lugar.
3. El Agente pulsa **"Guardar Escenario"**.
4. El sistema valida la consistencia de los datos numéricos (e.g., anchuras mayores que cero, velocidades positivas).
5. El sistema persiste la entidad `Escenario` vinculada al `Siniestro`.
6. El sistema actualiza automáticamente los coeficientes de fricción sugeridos para los cálculos cinemáticos posteriores (`CU-008`).
7. El sistema notifica al usuario con un mensaje de éxito: *"Escenario del siniestro actualizado correctamente"*.

---

## 4. Flujos Alternativos

### FA-1: Existencia de Escenario Previo (Actualización)
1. Si el siniestro ya disponía de un escenario guardado, el sistema precarga todos los valores.
2. El Agente modifica los campos pertinentes y pulsa **"Guardar Escenario"**.
3. El sistema actualiza el registro existente y emite una traza en auditoría indicando los campos modificados.

---

## 5. Flujos de Excepción

### FE-1: Valores Numéricos Fuera de Rango Físico
- **Paso 4:** El usuario introduce un valor anómalo (e.g., anchura de calzada negativa o superior a 100 m, límite de velocidad superior a 250 km/h).
- **Acción:** El sistema rechaza el guardado, resalta los campos erróneos y muestra el mensaje *"El valor introducido no se encuentra en el rango físico permitido para vías de tráfico"*.

---

## 6. Postcondiciones
- **Éxito:** El escenario queda guardado y asociado 1:1 con el siniestro, sirviendo de base para la plantilla del lienzo cenital (`CU-005`).
- **Fallo:** Los cambios no se guardan; el estado del expediente se preserva.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-002`, `RNF-003`, `RN-008`.
- **Entidades de Dominio:** `Siniestro`, `Escenario`.
- **Contratos de Operación:** `OP-ESC-001` (Configurar Escenario).
- **Criterios de Aceptación:**
  1. No se permite guardar anchuras nulas o negativas.
  2. El cambio en el estado del firme (seco a mojado) recalcula los valores de referencia del coeficiente $\mu$ sugerido.
