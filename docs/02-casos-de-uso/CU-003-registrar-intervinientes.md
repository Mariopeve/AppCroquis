---
id: CU-003
nombre: Registrar Intervinientes (Vehículos y Personas)
actor_principal: Agente de Atestados
actores_soporte: Instructor / Responsable
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-003: Registrar Intervinientes (Vehículos y Personas)

## 1. Identificación y Objetivo
- **Identificador:** CU-003
- **Nombre:** Registrar Intervinientes (Vehículos y Personas)
- **Objetivo:** Registrar de forma estructurada los vehículos implicados en el siniestro (con sus características geométricas y de masa necesarias para el croquis a escala) y las personas físicas involucradas (conductores, pasajeros, peatones), respetando el principio de minimización de datos personales.
- **Actor Principal:** Agente de Atestados.
- **Actores de Soporte:** Instructor / Responsable.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un expediente de siniestro abierto en estado `Borrador` o `En Análisis`.
- **Disparador:**
  - El usuario pulsa sobre la pestaña **"Intervinientes"** en la ficha del expediente.

---

## 3. Flujo Principal de Éxito

### Parte A: Registro de Vehículo
1. El usuario pulsa **"Añadir Vehículo"**.
2. El sistema muestra un diálogo modal solicitando:
   - Identificador en la escena (e.g. `V1`, `V2`, `Vehículo A`).
   - Categoría / Tipo: Turismo, Furgoneta, Motocicleta, Ciclomotor, Camión rígido, Articulado, Autobús, VMP (Patinete eléctrico), Bicicleta.
   - Marca y Modelo comercial (e.g. `Ford Focus 1.5 TDCi`).
   - Matrícula o identificador de registro oficial.
   - Color predominante de la carrocería.
   - Dimensiones métricas: Longitud total ($m$) y Anchura sin retrovisores ($m$). El sistema precarga valores estándar según la categoría seleccionada (e.g., Turismo: 4.40 m x 1.80 m).
   - Masa estimada en vacío más carga aproximada ($kg$).
   - Estado de los sistemas de seguridad (frenos operativos, desgaste de neumáticos, cinturón / casco).
3. El usuario revisa o ajusta las cotas y pulsa **"Guardar Vehículo"**.
4. El sistema valida que las dimensiones sean estrictamente positivas y físicamente plausibles.
5. El sistema asigna un identificador UUID al vehículo y lo vincula al `Siniestro`.

### Parte B: Registro de Persona
6. El usuario pulsa **"Añadir Persona"**.
7. El sistema solicita:
   - Rol en el suceso: Conductor, Ocupante, Peatón, Ciclista, Conductor VMP.
   - Vinculación a vehículo (si aplica, seleccionando `V1`, `V2` o `Ninguno/Peatón`).
   - Posición en el habitáculo (para ocupantes: delantero derecho, trasero izquierdo, etc.).
   - Identificador o Iniciales / Pseudónimo (en cumplimiento del principio de minimización `RN-007`).
   - Gravedad lesiva objetiva: Ileso, Lesiones leves, Lesiones graves, Fallecido.
   - Resultado indiciario de pruebas de alcohol y drogas (Negativo, Positivo con tasa, Negativa a someterse, No realizada).
8. El usuario pulsa **"Guardar Persona"**.
9. El sistema valida los datos y asocia la persona al vehículo o directamente al siniestro.
10. El sistema actualiza la lista de intervinientes y emite un evento de auditoría.

---

## 4. Flujos Alternativos

### FA-1: Eliminación de Vehículo o Persona
1. El usuario pulsa el icono de eliminar sobre un interviniente registrado.
2. Si el vehículo ya tiene puntos de trayectoria definidos en una hipótesis (`CU-006`), el sistema bloquea el borrado advirtiendo: *"No puede eliminar un vehículo que ya forma parte de una hipótesis de reconstrucción activa. Elimine primero sus trayectorias"*.
3. Si no tiene dependencias activas, el sistema solicita confirmación y procede a la desvinculación física/lógica.

---

## 5. Flujos de Excepción

### FE-1: Asignación de Múltiples Conductores a un Mismo Vehículo
- **Paso 7:** El usuario intenta asignar dos personas con rol `Conductor` al mismo vehículo `V1`.
- **Acción:** El sistema rechaza la operación informando: *"Un vehículo solo puede tener un único conductor asignado en el momento del siniestro"*.

---

## 6. Postcondiciones
- **Éxito:** Los vehículos y personas quedan vinculados al siniestro. Los vehículos quedan disponibles en la paleta del lienzo cenital 2D para ser arrastrados a la escena.
- **Fallo:** No se modifican los registros del expediente.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-003`, `RF-004`, `RNF-004`, `RN-007`, `RS-005`.
- **Entidades de Dominio:** `Siniestro`, `Vehiculo`, `Persona`.
- **Contratos de Operación:** `OP-INT-001` (Registrar Vehículo), `OP-INT-002` (Registrar Persona).
- **Criterios de Aceptación:**
  1. Cada vehículo debe contar con longitud y anchura a escala obligatorias.
  2. No se admiten datos de salud salvo la clasificación objetiva de lesiones.
