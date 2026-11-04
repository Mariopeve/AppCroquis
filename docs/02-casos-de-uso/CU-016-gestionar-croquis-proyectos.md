---
id: CU-016
nombre: Guardar y Gestionar Croquis y Proyectos Propios
actor_principal: Usuario registrado
actores_soporte: Ninguno
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# CU-016: Guardar y Gestionar Croquis y Proyectos Propios

## 1. Identificación y Objetivo
- **Identificador:** CU-016
- **Nombre:** Guardar y Gestionar Croquis y Proyectos Propios
- **Objetivo:** Permitir que el usuario registrado guarde, consulte, edite y elimine sus croquis individuales y sus proyectos, desde cualquier dispositivo.
- **Actor Principal:** Usuario registrado.
- **Actores de Soporte:** Ninguno.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:** El usuario tiene sesión abierta con una cuenta `ACTIVA`.
- **Disparador:** El usuario pulsa **«Guardar»** en el editor o abre **«Mis trabajos»**.

---

## 3. Flujo Principal de Éxito
1. El usuario elabora un croquis en el editor.
2. El usuario pulsa **«Guardar»** y elige guardarlo como croquis individual o dentro de un proyecto (existente o nuevo).
3. El sistema persiste el croquis de forma estructurada (elementos, posiciones, dimensiones y escala), no como una imagen, de modo que pueda reconstruirse y editarse (`OP-CRO-001`).
4. El sistema guarda también los datos opcionales del accidente si se han rellenado (`RN-013`).
5. El sistema registra el guardado en la auditoría.
6. El usuario abre **«Mis trabajos»** y ve únicamente sus proyectos y croquis individuales (`RN-011`).
7. El usuario abre un croquis o proyecto, lo edita, lo renombra o lo elimina (`OP-CRO-001`, `OP-CRO-002`).

---

## 4. Flujos Alternativos

### FA-1: Guardar el croquis abierto antes de tener cuenta
1. El croquis se creó como usuario sin cuenta y el usuario acaba de registrarse o iniciar sesión.
2. El sistema permite guardarlo sin empezar de nuevo (`RF-019`). Mecánica pendiente (Q7).

### FA-2: Proyecto con varios croquis
1. El usuario añade un croquis a un proyecto.
2. Si los croquis de un proyecto representan momentos o fases del mismo accidente está **pendiente de decisión** (Q3). Hasta entonces, un proyecto es un contenedor de croquis.

### FA-3: Consulta desde otro dispositivo
1. El usuario inicia sesión en otro dispositivo y accede a los mismos trabajos.

---

## 5. Flujos de Excepción

### FE-1: Cuenta pendiente de verificación
- **Paso 2:** El sistema impide guardar e indica que debe verificar su correo (`RN-009`).

### FE-2: Acceso a un trabajo ajeno
- **Pasos 6 y 7:** El sistema deniega la operación y registra el intento (`RS-010`).

---

## 6. Postcondiciones
- **Éxito:** El croquis o proyecto queda guardado y disponible para su propietario desde cualquier dispositivo.
- **Fallo:** No se guarda y el croquis abierto no se pierde.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-019`, `RF-020`, `RF-021`, `RF-022`, `RN-009`, `RN-011`, `RN-013`, `RS-010`.
- **Entidades de Dominio:** `Proyecto`, `Croquis`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-CRO-001`, `OP-CRO-002`.
- **Diagrama de Secuencia:** `SEQ-010`.
- **Criterios de Aceptación:**
  1. Un croquis guardado se recupera con los mismos elementos y medidas.
  2. Un usuario no ve ni modifica trabajos de otro usuario.
  3. Guardar no exige rellenar ningún dato del accidente.
