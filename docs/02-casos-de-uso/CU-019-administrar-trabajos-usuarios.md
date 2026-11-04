---
id: CU-019
nombre: Administrar Proyectos y Croquis de Cualquier Usuario
actor_principal: Administrador
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-019: Administrar Proyectos y Croquis de Cualquier Usuario

## 1. Identificación y Objetivo
- **Identificador:** CU-019
- **Nombre:** Administrar Proyectos y Croquis de Cualquier Usuario
- **Objetivo:** Permitir que el administrador consulte, modifique y elimine los proyectos y croquis de cualquier usuario, con trazabilidad completa.
- **Actor Principal:** Administrador.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** El usuario tiene sesión abierta con perfil `ADMINISTRADOR`.
- **Disparador:** El administrador abre **«Administración > Trabajos»** o accede desde la ficha de una cuenta (`CU-010`).

---

## 3. Flujo Principal de Éxito
1. El sistema lista los proyectos y croquis de todos los usuarios, con propietario, fecha de creación y de última modificación, con búsqueda por propietario.
2. El administrador abre un proyecto o croquis.
3. El administrador consulta, modifica o elimina el trabajo (`OP-CRO-004`).
4. El sistema solicita una justificación para las modificaciones y eliminaciones.
5. El sistema aplica el cambio y lo registra en la auditoría con la identidad del administrador y el propietario afectado (`RS-012`).

---

## 4. Flujos Alternativos

### FA-1: Eliminación de un trabajo
1. El administrador elimina un proyecto o croquis.
2. El procedimiento (conservación temporal, aviso al propietario, recuperación) está **[por definir]** (Q10). La eliminación es siempre trazable (`RN-015`).

---

## 5. Flujos de Excepción

### FE-1: Usuario sin perfil de administrador
- **Paso 1:** El sistema deniega el acceso a la sección.

---

## 6. Postcondiciones
- **Éxito:** El trabajo queda modificado o eliminado y existe registro de auditoría.
- **Fallo:** El trabajo no se modifica.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-025`, `RN-011`, `RN-015`, `RS-003`, `RS-012`.
- **Entidades de Dominio:** `Proyecto`, `Croquis`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-CRO-004`, `OP-AUD-001`.
- **Criterios de Aceptación:**
  1. Solo el administrador accede a los trabajos de otros usuarios.
  2. Toda modificación o eliminación queda auditada con autoría, momento y justificación.
