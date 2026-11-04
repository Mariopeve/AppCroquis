---
id: CU-012
nombre: Acceder al Editor sin Cuenta
actor_principal: Usuario sin cuenta
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-012: Acceder al Editor sin Cuenta

## 1. Identificación y Objetivo
- **Identificador:** CU-012
- **Nombre:** Acceder al Editor sin Cuenta
- **Objetivo:** Permitir que cualquier persona entre directamente al editor y elabore un croquis sin registrarse.
- **Actor Principal:** Usuario sin cuenta.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** Ninguna.
- **Disparador:** El usuario accede a la aplicación.

---

## 3. Flujo Principal de Éxito
1. El sistema abre el editor con un croquis vacío, sin pedir registro ni inicio de sesión.
2. El sistema muestra en todo momento los accesos **«Iniciar sesión»** y **«Crear cuenta»**.
3. El usuario utiliza las herramientas del editor (`CU-005` para la edición cenital).
4. Si lo desea, abre el desplegable **«Datos del accidente»** (cerrado por defecto) y rellena los campos que quiera, todos opcionales (`RN-013`).
5. El usuario exporta el croquis a PDF o PNG (`CU-018`).

---

## 4. Flujos Alternativos

### FA-1: El usuario quiere guardar el trabajo
1. El usuario pulsa **«Guardar»**.
2. El sistema indica que para guardar hay que iniciar sesión o crear una cuenta y ofrece ambas opciones.
3. El usuario continúa en `CU-014` o `CU-013` conservando el croquis abierto (`RF-019`).

---

## 5. Flujos de Excepción

### FE-1: Cierre del navegador sin guardar
- **Acción:** El croquis no está guardado en el servidor (`RN-014`) y puede perderse. El comportamiento exacto antes de cerrar (aviso, recuperación temporal) está **[por definir]** (Q7).

---

## 6. Postcondiciones
- **Éxito:** El usuario ha elaborado y, si quiere, exportado un croquis sin dejar datos en el servidor.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-012`, `RF-014`, `RF-022`, `RF-023`, `RN-012`, `RN-013`, `RN-014`.
- **Entidades de Dominio:** Ninguna persistida.
- **Contratos de Operación:** `OP-CRO-003` (exportación).
- **Criterios de Aceptación:**
  1. Se puede crear y exportar un croquis sin registrarse.
  2. Los accesos para iniciar sesión y crear cuenta están siempre visibles.
  3. El desplegable de datos del accidente aparece cerrado y ningún campo es obligatorio.
