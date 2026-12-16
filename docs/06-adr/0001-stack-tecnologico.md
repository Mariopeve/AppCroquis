# ADR-0001: Stack tecnológico

- **Estado:** Aceptada
- **Fecha:** 2026-10-30
- **Decisores:** responsable del proyecto

> **Nota 2026-12-16:** esta decisión pertenece a la fase histórica RVAT. La implementación actual no usa este stack; ver [ADR-0013](0013-stack-web-actual-y-motor-de-lienzo.md).

## Contexto

Aplicación web interna para la Policía Local de Puerto Real. Equipo pequeño, interés en un único lenguaje de extremo a extremo, base de datos relacional robusta y mantenimiento a largo plazo.

## Decisión

| Capa | Elección |
|---|---|
| Lenguaje | Java 21 LTS |
| Backend | Spring Boot 4 |
| UI | Vaadin 25 (Flow) |
| Base de datos | PostgreSQL, con pgAdmin 4 para desarrollo |
| Control de versiones | Git y GitHub |
| Conocimiento del agente | Obsidian (`brain/`) |

Complementos adoptados como parte de esta decisión: Maven, Flyway, Mermaid para diagramas, JUnit 5 y Testcontainers.

## Consecuencias

- Un solo lenguaje reduce el cambio de contexto y la necesidad de perfiles frontend separados.
- Vaadin Flow mantiene la UI en el servidor: simplifica seguridad y desarrollo, pero exige aislar con cuidado el lienzo de reconstrucción, que requerirá código JavaScript.
- Spring Boot 4 y Vaadin 25 son versiones mayores recientes: toda guía o ejemplo anterior debe verificarse contra la documentación oficial. **[Confirmar compatibilidad de versiones al crear el proyecto; ver ADR-0003.]**

## Referencias

- [AGENTS.md](../../AGENTS.md), sección 2.
