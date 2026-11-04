---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Estrategia de pruebas

| Nivel | Qué cubre | Herramientas |
|---|---|---|
| Unitarias | Dominio y cálculos físicos | JUnit 5, AssertJ |
| Integración | Repositorios y migraciones sobre PostgreSQL real | Testcontainers, Flyway |
| Servicios | Casos de uso con dependencias simuladas | Mockito |
| UI | Flujos principales y editor | Playwright Java (ADR-0009) |
| Aceptación | Casos de uso con agentes reales | Sesiones guiadas |

## Reglas

- Cada fórmula física tiene pruebas con casos de referencia de fuente citada. **[Pendiente de fuentes]**
- Las pruebas usan datos sintéticos identificados como tales.
- El CI ejecuta todas las pruebas automáticas en cada PR.
- Cada caso de uso tiene criterios de aceptación en su ficha; se traducen en pruebas.
