# ADR-0010: Convención de Nomenclatura del Proyecto

- **Estado:** Aceptada
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect, Responsable del Proyecto

## Contexto
El dominio policial español de reconstrucción de siniestros viales cuenta con términos técnicos formales muy consolidados con trascendencia procesal y jurídica (`Siniestro`, `Diligencias`, `Interviniente`, `Huella de Frenada`, `Atestado`). Es necesario fijar la política lingüística tanto en el código como en la documentación técnica para garantizar claridad y uniformidad en el equipo.

## Decisión
1. **Entidades de Dominio, Value Objects y Contratos:** Nombrados en **español** (`Siniestro`, `Vehiculo`, `Evidencia`, `CalculoCinematico`, `PuntoTrayectoria`), preservando con fidelidad los conceptos legales y policiales.
2. **Patrones Técnicos y Capa de Infraestructura:** La infraestructura y los patrones técnicos podrán utilizar **nomenclatura en inglés** cuando constituya la convención estándar de la industria (`Repository`, `Adapter`, `Port`, `Controller`, `Exception`, `DTO`, `Event`).
3. **Documentación Formal del Proyecto:** Todas las especificaciones, casos de uso, contratos y notas en `docs/` y `docs/brain/` se redactan en **español**.
4. **Instrucciones para Agentes:** El archivo operativo `AGENTS.md` se redacta en **inglés**, asegurando máxima compatibilidad con modelos de IA y agentes de desarrollo.

## Consecuencias
- **Coherencia y Legibilidad:** Los instructores policiales y analistas se comunican en el mismo vocabulario formal del dominio reflejado en el código Java, sin perder las buenas prácticas de ingeniería de software en patrones técnicos.
