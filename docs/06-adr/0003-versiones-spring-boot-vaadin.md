# ADR-0003: Compatibilidad y Matriz de Versiones Spring Boot 4 y Vaadin 25

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect (Pendiente de Aprobación)

## Contexto
En `ADR-0001` se seleccionó Java 21 LTS, Spring Boot 4 y Vaadin 25 (Flow) como stack tecnológico base. Al tratarse de versiones mayores recientes, es imperativo establecer la matriz exacta de compatibilidad de dependencias en el `pom.xml`, soporte de runtime y ciclo de soporte oficial de los vendors antes del scaffolding del proyecto.

## Decisión Propuesta
1. Fijar como línea base de compilación y ejecución **Java 21 LTS** con vendor Eclipse Temurin o GraalVM JDK 21.
2. Adoptar la versión GA estable de **Spring Boot 4.0.x** (o la última release consolidada 3.4.x / 4.0.x soportada oficialmente por el BOM de Vaadin en el momento de crear el wrapper de Maven).
3. Utilizar **Vaadin Flow 25.x** mediante su Starter oficial `vaadin-spring-boot-starter`.
4. Utilizar el plugin de Maven `frontend-maven-plugin` para gestionar Node.js y npm embebidos en el ciclo de construcción exclusivamente para el empaquetado del componente web del lienzo 2D en modo producción.

## Consecuencias
- **Positivas:** Acceso a las últimas mejoras de rendimiento de Vaadin 25 y Java 21 (Virtual Threads, Records en DTOs, Pattern Matching).
- **Riesgos:** Al ser versiones punteras, cualquier documentación o tutorial previo a 2024 debe validarse contra las guías de migración oficiales.
- **Mitigación:** Configurar dependencias gestionadas mediante Spring Boot Dependencies BOM y Vaadin BOM (`dependencyManagement`).
