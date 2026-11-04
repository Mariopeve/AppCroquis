# ADR-0008: Verificación de Fronteras Modulares con Spring Modulith

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
Para evitar que el monolito modular degenere en un acoplamiento incontrolado de dependencias cíclicas entre paquetes (`siniestro`, `escenario`, etc.), se requiere una herramienta de control arquitectónico automático.

## Decisión
Incorporar **Spring Modulith** junto con pruebas de arquitectura con **ArchUnit** ejecutadas en el ciclo de Maven (`mvn test`). Toda violación de frontera entre paquetes no permitida provocará el fallo inmediato de la compilación/test.

## Consecuencias
- Garantiza la integridad del diseño modular a lo largo del tiempo sin esfuerzo manual de revisión.
