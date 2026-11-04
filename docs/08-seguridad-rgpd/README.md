---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 08 — Seguridad, Protección de Datos Policiales y Auditoría

## 1. Marco Jurídico Aplicable
1. **Directiva (UE) 2016/680** (Tratamiento de datos personales por autoridades competentes para fines de prevención, investigación, detección o enjuiciamiento de infracciones penales o ejecución de sanciones penales).
2. **Ley Orgánica 7/2021**, de 26 de mayo, de protección de datos personales tratados para fines de prevención, detección, investigación y enjuiciamiento de infracciones penales y de ejecución de sanciones penales.
3. **Reglamento General de Protección de Datos (RGPD UE 2016/679)** y **LOPDGDD 3/2018** (en lo que resulte aplicable complementariamente).
4. **Esquema Nacional de Seguridad (ENS)** (Real Decreto 311/2022).

---

## 2. Medidas Técnicas y Organizativas

| Dimensión | Requisito | Medida Técnica Implementada |
|---|---|---|
| **Minimización de Datos** | `RS-005`, `RN-007` | Solo se registran identificadores pseudonimizados o iniciales en pantalla ordinaria; las clasificaciones de salud se limitan a las categorías lesivas objetivas del atestado (Ileso, Leve, Grave, Fallecido). |
| **Control de Acceso (RBAC)** | `RS-001` | Perfiles estrictos: `Agente` (creación y borrador propio), `Instructor` (análisis, reconstrucción, cierre y exportación), `Administrador` (mantenimiento y consulta de auditoría). |
| **Trazabilidad Inmutable** | `RS-003`, `OP-AUD-001` | Registro inalterable en `REGISTRO_AUDITORIA` de toda acción de lectura de atestado, modificación, cálculo o exportación. Prohibición expresa de sentencias `UPDATE` o `DELETE` sobre la tabla. |
| **Cifrado** | `RS-002` | Comunicaciones cifradas bajo HTTPS / TLS 1.3. Almacenamiento seguro de contraseñas con BCrypt (coste 12). Cifrado de backups de base de datos y volumen de adjuntos. |
| **Aislamiento en Desarrollo** | `RS-005` | Queda terminantemente prohibido utilizar datos de siniestros reales, matrículas o nombres en entornos de desarrollo, tests o notas de Obsidian. Todos los casos de prueba son **100% sintéticos**. |
| **Respuesta ante Incidentes** | ENS | Procedimiento de notificación en menos de 72 horas al DPO del Ayuntamiento de Puerto Real ante cualquier sospecha de brecha de seguridad. |
