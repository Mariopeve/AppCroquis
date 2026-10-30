---
id: CU-001
nombre: Gestionar Expediente de Siniestro
actor_principal: Agente de Atestados
actores_soporte: Instructor / Responsable
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-001: Gestionar Expediente de Siniestro

## 1. Identificación y Objetivo
- **Identificador:** CU-001
- **Nombre:** Gestionar Expediente de Siniestro
- **Objetivo:** Permitir al agente dar de alta un nuevo expediente de siniestro de tráfico, consultar la lista y el detalle de expedientes existentes, actualizar sus metadatos administrativos y modificar su estado operativo (`Borrador`, `En Análisis`, `Cerrado`).
- **Actor Principal:** Agente de Atestados.
- **Actores de Soporte:** Instructor / Responsable.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. El usuario está autenticado en el sistema.
  2. El usuario posee al menos el rol `Agente`.
- **Disparador:**
  - El agente accede a la vista principal de la aplicación tras intervenir en un siniestro o recibir una minuta/parte de diligencias.

---

## 3. Flujo Principal de Éxito (Alta y Edición)
1. El Agente selecciona la opción **"Nuevo Siniestro"** en la barra de navegación o listado general.
2. El sistema despliega el formulario de alta solicitando los datos básicos del expediente:
   - Número de referencia de diligencias / atestado (e.g. `2026/00142-AT`).
   - Fecha y hora del suceso (en zona horaria local).
   - Ubicación textual descriptiva (vía principal, punto kilométrico o cruce).
   - Coordenadas geográficas aproximadas (opcional en fase de alta).
   - Descripción o síntesis preliminar de los hechos.
3. El Agente cumplimenta los campos obligatorios y pulsa **"Crear Siniestro"**.
4. El sistema valida las reglas del dominio:
   - Formato válido del número de diligencias.
   - Fecha-hora no futura respecto al momento de creación.
   - Unicidad del expediente (regla `RN-001`).
5. El sistema persiste el siniestro en estado inicial `Borrador`.
6. El sistema emite un evento de auditoría que registra la creación del expediente asociado al usuario (`RS-003`).
7. El sistema redirige automáticamente al Agente a la **Ficha del Siniestro**, habilitando las pestañas operativas (Escenario, Intervinientes, Evidencias, Reconstrucción e Informe).

---

## 4. Flujos Alternativos

### FA-1: Cambio de Estado a "En Análisis"
1. En el paso 7, el Agente o el Instructor revisa los datos introducidos y selecciona la acción **"Pasar a Análisis"**.
2. El sistema verifica que el siniestro cuente con al menos la ubicación y descripción básica.
3. El sistema actualiza el estado a `En Análisis`, registrando la transición en auditoría.

### FA-2: Cierre y Consolidación del Expediente
1. Un usuario con rol `Instructor` pulsa **"Cerrar Expediente"** desde la ficha del siniestro.
2. El sistema comprueba que exista al menos una hipótesis de reconstrucción documentada y que el croquis no contenga errores críticos.
3. El sistema solicita confirmación explícita mediante diálogo modal advirtiendo de que el expediente quedará bloqueado contra modificaciones (`RN-002`).
4. El Instructor confirma el cierre.
5. El sistema cambia el estado a `Cerrado`, sella la fecha-hora de cierre en UTC y bloquea la edición de todos los datos hijos.

---

## 5. Flujos de Excepción

### FE-1: Referencia de Diligencias Duplicada
- **Paso 4:** El sistema detecta que ya existe un siniestro registrado con ese número de diligencias en el mismo año.
- **Acción:** El sistema cancela la creación, resalta el campo de diligencias en rojo con el mensaje de error *"El número de diligencias indicado ya se encuentra registrado en el sistema"* y mantiene los restantes campos intactos para su corrección.

### FE-2: Intento de Modificación sobre Siniestro Cerrado
- **Paso 1 (Edición):** Un usuario intenta modificar cualquier dato de un siniestro en estado `Cerrado`.
- **Acción:** El sistema rechaza la operación, muestra los formularios en modo solo lectura deshabilitando los botones de guardado y notifica *"El expediente se encuentra Cerrado. Requiere autorización de Jefatura para su reapertura"*.

---

## 6. Postcondiciones
- **Éxito:** El siniestro queda registrado en la base de datos con un identificador UUID unívoco, estado asignado, marcas temporales de creación y auditoría registrada.
- **Fallo:** La base de datos no sufre alteraciones (rollback transaccional) y el usuario recibe el detalle del error de validación.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-001`, `RNF-004`, `RNF-007`.
- **Reglas de Negocio:** `RN-001` (Unicidad), `RN-002` (Inmutabilidad de cerrados).
- **Entidades de Dominio:** `Siniestro`, `RegistroAuditoria`, `Usuario`.
- **Contratos de Operación:** `OP-SIN-001` (Alta Siniestro), `OP-SIN-002` (Cambiar Estado Siniestro).
- **Criterios de Aceptación:**
  1. No se puede crear un siniestro sin fecha-hora ni referencia de atestado.
  2. No se admiten dos expedientes con la misma referencia en el mismo año.
  3. Los expedientes cerrados no permiten edición de entidades hijas.
