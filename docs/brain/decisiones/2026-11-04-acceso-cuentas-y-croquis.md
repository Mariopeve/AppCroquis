---
tipo: decision
estado: borrador
creado: 2026-11-04
actualizado: 2026-11-04
etiquetas: [decisiones, acceso, cuentas, croquis]
---

# 2026-11-04: Acceso Abierto, Cuentas y Organización de Croquis

Contexto y debate previo a [[../../06-adr/0012-modelo-acceso-cuentas-y-verificacion|ADR-0012]]. Este documento no es fuente de verdad formal (`AGENTS.md` §3): registra el origen de las decisiones, su estado y las cuestiones aún abiertas. La especificación aprobada vive en `docs/`.

Fuente: conversación del responsable del producto con otro asistente de IA sobre el diseño de App Croquis, más las aclaraciones dadas directamente en esta sesión.

---

## 1. Estados de las decisiones

- **ACORDADA:** lo dijo o confirmó explícitamente el responsable del producto.
- **NO OBJETADA:** lo propuso el otro asistente y el responsable siguió sin objetar.
- **POR CONFIRMAR:** interpretación hecha por el asistente, no confirmada.
- **PENDIENTE:** sin respuesta.

## 2. Decisiones (D-01 a D-14)

| ID | Estado | Decisión | Dónde quedó aplicada |
|---|---|---|---|
| D-01 | ACORDADA | Acceso por defecto sin cuenta, directo al editor. Iniciar sesión o crear cuenta siempre disponible. | `RF-014`, `CU-012` |
| D-02 | ACORDADA (guardado) / NO OBJETADA (PDF y PNG) | Usuario sin cuenta: croquis individuales con todas las herramientas, sin guardado en servidor; exporta a PDF y PNG. | `RF-014`, `RF-023`, `RN-014`, `CU-012`, `CU-018` |
| D-03 | ACORDADA | Usuario registrado: gestiona su cuenta, crea/guarda/edita proyectos y croquis, los consulta desde otros dispositivos, accede solo a lo suyo. | `RF-020`, `RF-021`, `RF-024`, `RN-011`, `CU-016`, `CU-017` |
| D-04 | ACORDADA (alcance) / NO OBJETADA (trazabilidad) | Administrador (inicialmente el responsable del producto): gestiona todas las cuentas, proyectos y croquis; sus acciones quedan registradas y son trazables. | `RF-025`, `RS-012`, `CU-010`, `CU-019` |
| D-05 | ACORDADA | Registro abierto y gratuito, sin aprobación del administrador. Campos: Usuario, correo, contraseña, confirmar contraseña. Validaciones: formato de correo, apodo único, correo único, requisitos mínimos de contraseña. | `RF-015`, `RN-010`, `CU-013` |
| D-06 | ACORDADA (campos) / POR CONFIRMAR (apodo o correo) | Inicio de sesión: identificador, contraseña, «Recordarme», «¿Has olvidado tu contraseña?», acceso al registro. El asistente dedujo que el identificador podía ser apodo o correo; el usuario no lo confirmó expresamente. | `RF-017`, `CU-014` |
| D-07 | ACORDADA (recuperación) / NO OBJETADA (mecánica de «Recordarme») | Recuperación por correo con enlace seguro. «Recordarme» como sesión persistente protegida, sin guardar nunca la contraseña en el navegador. | `RF-018`, `RS-007`, `RS-009`, `CU-015` |
| D-08 | ACORDADA | Verificación obligatoria del correo: cuenta pendiente, enlace por correo, activación automática sin intervención del administrador. Objetivo del usuario: dificultar la creación masiva de cuentas. El asistente aclaró que la verificación por sí sola no lo impide. | `RF-016`, `RN-009`, `CU-013` |
| D-09 | PENDIENTE | Medidas antiabuso (límite por IP, límite de envíos, CAPTCHA, caducidad de enlaces, control de repeticiones). Solo «a estudiar». Restricción explícita: no bloquear por IP compartida (varios agentes de una misma dependencia). | `RS-011` (marcado `[por definir]`) |
| D-10 | ACORDADA | Público principal: agentes de policía. Público secundario: cualquier persona. No se acredita profesión. Un croquis no es documento oficial por generarse. | `RN-012`, visión §5.3 |
| D-11 | ACORDADA | No se clasifica el tipo de vía. Importa la libertad para representar geometría: rectas, curvas, cruces, rotondas, incorporaciones, elementos, vehículos, personas, trayectorias, posiciones, impactos, indicios, medidas y referencias. | `RF-007`, `CU-002`, `CU-005`, `OP-ESC-001` |
| D-12 | ACORDADA | Datos del accidente por croquis, todos opcionales, en desplegable cerrado por defecto: expediente/referencia, fecha, lugar, descripción/observaciones. Si están rellenos, pueden aparecer en el PDF. | `RF-022`, `RN-013`, `CU-012`, `CU-016`, `CU-018` |
| D-13 | ACORDADA (existencia) / PENDIENTE (agrupación por fases) | Existen proyectos y croquis individuales. No decidido si un proyecto agrupa varios croquis como fases del mismo accidente. | `RF-020`, `RF-021` |
| D-14 | NO OBJETADA | Si alguien con un croquis abierto sin cuenta se registra, debe poder conservar y guardar ese trabajo sin empezar de nuevo. | `RF-019` |

---

## 3. Alternativas para la relación Croquis/Proyecto/Siniestro (Q3)

El modelo de datos aprobado (`SINIESTRO`) exige expediente, fecha y ubicación obligatorios, con unicidad anual (`RN-001`) y ciclo de vida `BORRADOR/EN_ANALISIS/CERRADO` (`RN-002`). Las decisiones de esta sesión describen un `CROQUIS` sin esas exigencias. No se ha elegido entre:

- **A — Agregado nuevo e independiente (adoptado provisionalmente en `docs/`):** `Proyecto` y `Croquis` no se relacionan con `Siniestro`. Es lo que refleja el modelo de datos actual. Ventaja: no toca las reglas existentes del módulo de reconstrucción. Inconveniente: dos formas distintas de documentar un accidente conviven sin relación.
- **B — Relajar `SINIESTRO`:** hacer opcionales sus campos obligatorios y fusionar `Croquis` con `Siniestro`. Ventaja: un solo modelo. Inconveniente: rompe `RN-001` y `RN-002`, usados también por el módulo de reconstrucción (hipótesis, trayectorias, informe).
- **C — Proyecto como contenedor de fases, vinculable opcionalmente a un `Siniestro`:** un `Proyecto` podría, si se desea, enlazarse a un `Siniestro` existente sin heredar sus restricciones. No desarrollada.

Sin recomendación impuesta. Decisión pendiente del responsable del producto.

---

## 4. Cuestiones abiertas (Q1 a Q11)

| ID | Cuestión |
|---|---|
| Q1 | ¿Sigue siendo la Policía Local de Puerto Real el cliente y la identidad del PDF? ¿Se llama RVAT o App Croquis? |
| Q2 | ¿Se mantienen línea temporal, hipótesis y cálculo de velocidad? ¿Para quién (usuario sin cuenta, registrado)? |
| Q3 | Relación Proyecto/Croquis/Siniestro. ¿Un proyecto agrupa varios croquis como fases? (ver alternativas §3) |
| Q4 | ¿Sobreviven Agente/Instructor como subroles del usuario registrado? ¿Qué pasa con `RN-002` al cerrar? |
| Q5 | ¿Inicio de sesión con apodo, con correo, o ambos? |
| Q6 | Política de contraseña, caducidad de enlaces y de sesión persistente, CAPTCHA y límites de registro/envío. |
| Q7 | Mecánica de conservar el trabajo al registrarse (D-14): ¿qué ocurre si la verificación se hace en otro navegador o dispositivo? ¿Qué pasa con el croquis sin cuenta si se cierra el navegador? |
| Q8 | Despliegue y envío de correo frente a `RNF-007` (on-premise municipal). |
| Q9 | Marco legal aplicable: responsable del tratamiento, base jurídica, conservación, borrado de cuenta, edad mínima. Requiere validación jurídica/DPO. |
| Q10 | Procedimiento cuando el administrador modifica o elimina trabajos de un usuario. ¿Puede ver contenido con datos personales? |
| Q11 | ¿Hay límites para el uso sin cuenta (tamaño del croquis, número de croquis)? |

---

## 5. Enlaces

Ver [[../../06-adr/0012-modelo-acceso-cuentas-y-verificacion|ADR-0012]] y la sesión [[../sesiones/2026-11-05-acceso-cuentas-y-croquis|2026-11-05: Acceso, cuentas y croquis]].

Volver al [[../00-indice|índice]].
