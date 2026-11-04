---
tipo: sesion
estado: verificado
creado: 2026-11-05
actualizado: 2026-11-05
etiquetas: [sesion, acceso, cuentas, croquis, adr]
---

# 2026-11-05: Acceso Abierto, Cuentas y Croquis

## Objetivo

Aplicar a la documentación formal las decisiones del responsable del producto sobre el modelo de acceso (sin cuenta, registrado, administrador), el registro y verificación de cuentas, el inicio de sesión, la recuperación de contraseña, la organización en proyectos y croquis individuales, y los datos opcionales del accidente, tomadas en una conversación previa con otro asistente de IA y confirmadas en esta sesión.

## Qué se hizo

- Rama de trabajo `docs/acceso-cuentas-y-croquis`, creada desde `main` (nunca se trabajó sobre `main`, `AGENTS.md` §7).
- `docs/00-vision`: nueva sección 5.3 (modelo de acceso, cuentas y organización de los trabajos) y nuevos actores (usuario sin cuenta, usuario registrado).
- `docs/01-requisitos`: `RF-012` reescrito; `RF-014` a `RF-025` nuevos; `RN-009` a `RN-015`; `RS-007` a `RS-012`.
- `docs/02-casos-de-uso`: `CU-010` reescrito (el administrador deja de dar altas y pasa a gestionar cuentas autorregistradas); nuevos `CU-012` a `CU-019`; ajustes en `CU-002` (geometría libre de la vía) y `CU-009` (relación con la exportación de croquis); índice y diagrama general actualizados.
- `docs/03-modelo-datos`: entidad `USUARIO` ampliada (sin `nip_placa`, con `estado_cuenta`); nuevas entidades `TOKEN_CUENTA`, `SESION_PERSISTENTE`, `PROYECTO` y `CROQUIS`; ER y diccionario actualizados.
- `docs/04-diagramas-secuencia`: `SEQ-007` (registro y verificación), `SEQ-008` (inicio de sesión con «Recordarme»), `SEQ-009` (recuperación de contraseña), `SEQ-010` (guardar croquis, exige sesión).
- `docs/05-arquitectura`: nuevo módulo `croquis`; contratos `OP-USU-002` a `OP-USU-006` y `OP-CRO-001` a `OP-CRO-004`; `OP-USU-001`, `OP-ESC-001` y `OP-AUD-001` actualizados.
- `docs/06-adr`: nuevo `ADR-0012` (Propuesta); `ADR-0006` marcado «Superada parcialmente por ADR-0012» en lo relativo a usuarios policiales y roles, conservando la parte técnica (Spring Security, BCrypt, `AutenticacionPort`).
- `docs/07-diseno-ui`: nueva sección 4 (flujo de pantallas de acceso, registro, verificación, login, recuperación, «Mis trabajos», cuenta propia y administración).
- `docs/08-seguridad-rgpd`: aviso `[por verificar]` sobre el marco jurídico aplicable con registro abierto; nuevas medidas (datos de cuenta, enlaces y sesión persistente, abuso de registro, trazabilidad administrativa).
- `docs/09-glosario`: términos nuevos (usuario sin cuenta, usuario registrado, cuenta pendiente de verificación, croquis individual, proyecto, sesión persistente).
- `docs/10-pruebas/traceability-matrix.md`: trazabilidad añadida para todos los identificadores nuevos; resumen estadístico actualizado (25 RF, 19 CU, 10 SEQ, 21 RNF/RS).
- Commit `9e45712` en la rama, subido a GitHub.

## Archivos tocados

Ver el commit `9e45712` en `docs/acceso-cuentas-y-croquis` para el listado completo (19 archivos modificados, 21 archivos nuevos).

## Decisiones

- Registradas en [[../decisiones/2026-11-04-acceso-cuentas-y-croquis|2026-11-04: Acceso Abierto, Cuentas y Organización de Croquis]] (D-01 a D-14, con su estado de confirmación) y formalizadas en `ADR-0012`.
- No se resolvió ninguna de las cuestiones abiertas Q1 a Q11: quedan documentadas, no decididas, para no asumir valores que corresponden al responsable del producto.
- El conflicto entre el `SINIESTRO` existente (expediente obligatorio, unicidad anual, ciclo de vida) y el nuevo `CROQUIS` (sin esas exigencias) no se resolvió: se mantienen como entidades sin relación entre sí (alternativa A de la nota de decisiones), a la espera de que se resuelva Q3.

## Pendientes

- Verificación final de enlaces relativos, identificadores duplicados o no resueltos y sintaxis Mermaid en toda la rama antes de abrir el pull request.
- Resolver Q1 a Q11 con el responsable del producto, en particular Q1 (identidad del producto) y Q3 (relación proyecto/croquis/siniestro), que condicionan buena parte del resto.
- Validación jurídica/DPO del marco de protección de datos con registro abierto (Q9).
- Abrir el pull request de `docs/acceso-cuentas-y-croquis` contra `main` una vez verificado.

Enlaces: [[../00-indice]]
