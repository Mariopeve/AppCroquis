# ADR-0010: Política Lingüística en Código, Dominio e Identificadores

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
El vocabulario del atestado y la investigación de tráfico en España posee términos técnicos muy arraigados con respaldo legal (`Siniestro`, `Diligencias`, `Interviniente`, `Huella de Frenada`, `Atestado`).

## Decisión
- **Entidades de Dominio, Value Objects y Contratos de Negocio:** Nombrados en **español** (`Siniestro`, `Vehiculo`, `Evidencia`, `CalculoCinematico`, `PuntoTrayectoria`).
- **Aspectos Técnicos y de Infraestructura:** Nombrados en convenciones estándar de ingeniería / inglés (`Repository`, `Adapter`, `Port`, `Controller`, `Exception`, `DTO`).
- **Documentación de diseño y comentarios:** Íntegramente en **español**.
- **Instrucciones para agentes (`AGENTS.md`):** En **inglés**.
