---
id: CU-018
nombre: Exportar Croquis a PDF y PNG
actor_principal: Usuario sin cuenta o registrado
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-018: Exportar Croquis a PDF y PNG

## 1. Identificación y Objetivo
- **Identificador:** CU-018
- **Nombre:** Exportar Croquis a PDF y PNG
- **Objetivo:** Permitir que cualquier usuario, con o sin cuenta, obtenga el croquis abierto en PDF o PNG conservando la escala.
- **Actor Principal:** Usuario sin cuenta o registrado.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** Hay un croquis abierto en el editor.
- **Disparador:** El usuario pulsa **«Exportar»**.

---

## 3. Flujo Principal de Éxito
1. El usuario elige el formato: **PDF** o **PNG**.
2. El sistema genera el archivo a partir de los datos estructurados del croquis, con su escala, cotas y leyenda.
3. Si el usuario ha rellenado datos del accidente (expediente, fecha, lugar, observaciones), el PDF los incluye. Los campos vacíos no aparecen ni bloquean la exportación (`RN-013`).
4. El sistema entrega el archivo al usuario.
5. Si el usuario tiene sesión, el sistema registra la exportación en la auditoría.

---

## 4. Flujos Alternativos

### FA-1: Croquis vacío
1. El croquis no contiene elementos. El sistema exporta igualmente o avisa; comportamiento **[por definir]**.

---

## 5. Flujos de Excepción

### FE-1: Fallo de generación
- **Paso 2:** El sistema informa del error sin perder el croquis abierto.

---

## 6. Postcondiciones
- **Éxito:** El usuario dispone del archivo. Si no tiene cuenta, no queda ningún dato en el servidor (`RN-014`).

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-022`, `RF-023`, `RN-012`, `RN-013`, `RN-014`.
- **Entidades de Dominio:** `Croquis` (si está guardado).
- **Contratos de Operación:** `OP-CRO-003`.
- **Relación con otros casos de uso:** El informe técnico de siniestro (`CU-009`) es independiente de esta exportación.
- **Criterios de Aceptación:**
  1. Un usuario sin cuenta puede exportar a PDF y PNG.
  2. La exportación conserva la escala del croquis.
  3. El archivo no se presenta como documento policial oficial (`RN-012`).
  4. La ausencia de datos del accidente no impide exportar.
