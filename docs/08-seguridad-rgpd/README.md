---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 08 — Seguridad, Protección de Datos Policiales y Auditoría

## 1. Marco Jurídico Aplicable

> [!WARNING]
> **[por verificar]** Esta lista se redactó para una aplicación de uso exclusivo de la Policía Local. Con registro abierto de particulares y cuentas con datos personales (apodo, correo, hash de contraseña), el marco aplicable, el responsable del tratamiento, la base jurídica, la conservación, el borrado de cuenta y la edad mínima pueden ser distintos. No se afirma el cumplimiento de ninguna norma. Requiere validación jurídica y del DPO (Q9).

1. **Directiva (UE) 2016/680** (Tratamiento de datos personales por autoridades competentes para fines de prevención, investigación, detección o enjuiciamiento de infracciones penales o ejecución de sanciones penales).
2. **Ley Orgánica 7/2021**, de 26 de mayo, de protección de datos personales tratados para fines de prevención, detección, investigación y enjuiciamiento de infracciones penales y de ejecución de sanciones penales.
3. **Reglamento General de Protección de Datos (RGPD UE 2016/679)** y **LOPDGDD 3/2018** (en lo que resulte aplicable complementariamente).
4. **Esquema Nacional de Seguridad (ENS)** (Real Decreto 311/2022).

---

## 2. Medidas Técnicas y Organizativas

| Dimensión | Requisito | Medida Técnica Implementada |
|---|---|---|
| **Minimización de Datos** | `RS-005`, `RN-007` | Solo se registran identificadores pseudonimizados o iniciales en pantalla ordinaria; las clasificaciones de salud se limitan a las categorías lesivas objetivas del atestado (Ileso, Leve, Grave, Fallecido). |
| **Control de Acceso por Perfiles** | `RS-001`, `RS-010` | Perfiles `Usuario sin cuenta`, `Usuario registrado` y `Administrador`. Autorización en servidor en cada operación. Cada usuario accede solo a sus trabajos; el administrador accede a todos con registro de auditoría. Subdivisión en Agente/Instructor: pendiente (Q4). |
| **Trazabilidad Inmutable** | `RS-003`, `OP-AUD-001` | Registro inalterable en `REGISTRO_AUDITORIA` de toda acción de lectura de atestado, modificación, cálculo o exportación. Prohibición expresa de sentencias `UPDATE` o `DELETE` sobre la tabla. |
| **Cifrado** | `RS-002` | Comunicaciones cifradas bajo HTTPS / TLS 1.3. Almacenamiento seguro de contraseñas con BCrypt (coste 12). Cifrado de backups de base de datos y volumen de adjuntos. |
| **Datos de Cuenta** | `RF-015`, `RS-007` | Se tratan apodo, correo electrónico y hash de la contraseña, además de la IP en la auditoría. Contraseña solo como hash BCrypt, nunca almacenada en el navegador ni escrita en registros. Plazo de conservación y borrado de cuenta: **[por definir]** (Q9). |
| **Enlaces y Sesión Persistente** | `RS-008`, `RS-009` | Los enlaces de verificación y recuperación son de un solo uso, caducan **[por definir]** y se guardan como hash. La recuperación responde igual exista o no la cuenta. «Recordarme» usa un token revocable y se invalida al cerrar sesión, al cambiar la contraseña y al suspender la cuenta. |
| **Protección frente a Registros Masivos** | `RS-011` | Verificar el correo no impide por sí solo la creación masiva de cuentas. Se estudian límites de registro y de envíos, CAPTCHA, caducidad de enlaces y control de repeticiones. Decisión pendiente (Q6). No se bloquea automáticamente por IP compartida (varios agentes de una dependencia policial). |
| **Acciones del Administrador** | `RS-012`, `RN-015` | Las modificaciones y eliminaciones de cuentas, proyectos y croquis se registran en `REGISTRO_AUDITORIA` con administrador, afectado y justificación. El procedimiento ante una intervención sobre el trabajo de un usuario y si el administrador puede ver contenido con datos personales: pendiente (Q10). |
| **Aislamiento en Desarrollo** | `RS-005` | Queda terminantemente prohibido utilizar datos de siniestros reales, matrículas o nombres en entornos de desarrollo, tests o notas de Obsidian. Todos los casos de prueba son **100% sintéticos**. |
| **Respuesta ante Incidentes** | ENS | Procedimiento de notificación en menos de 72 horas al DPO del Ayuntamiento de Puerto Real ante cualquier sospecha de brecha de seguridad. |
