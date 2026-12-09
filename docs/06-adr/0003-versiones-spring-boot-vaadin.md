# ADR-0003: Compatibilidad y Matriz de Versiones Spring Boot y Vaadin

- **Estado:** Aceptada
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect, Responsable del Proyecto

## Contexto
En `ADR-0001` se seleccionó Java, Spring Boot y Vaadin como el núcleo tecnológico de la aplicación. Para asegurar un arranque de implementación estable y evitar problemas de compatibilidad entre runtime, backend y compilación frontend, es necesario fijar formalmente los requisitos mínimos y la matriz tecnológica oficial soportada por los vendors.

## Decisión
1. **Lenguaje y Runtime:** Java 21 LTS como versión base obligatoria.
2. **Backend:** **Spring Boot 4.1 o superior** como requisito mínimo para garantizar compatibilidad nativa y soporte oficial con Vaadin 25.3.
3. **Framework UI:** **Vaadin Flow 25.3** como línea de referencia técnica, adoptando la última versión estable de mantenimiento disponible en el momento en que comience la fase de implementación.
4. **Entorno Frontend:** **Node.js 24 o superior** y **npm 11.3 o superior** como requisitos del entorno de compilación frontend exigidos por Vaadin 25.3.
5. **Gestor de Construcción:** **Maven 3.8 o superior**.
6. **Gestión de Frontend:** Se utilizará el mecanismo estándar de gestión de dependencias frontend propio de Vaadin, sin incorporar obligatoriamente `frontend-maven-plugin` por defecto, salvo que durante el desarrollo surja una justificación técnica explícita.
7. **Verificación de Versiones:** Las versiones exactas de parches de dependencias no se fijan prematuramente en este documento; se concretarán mediante los BOMs oficiales (`spring-boot-dependencies` y `vaadin-bom`) y se verificarán nuevamente al arrancar el scaffolding de implementación.

## Consecuencias
- **Estabilidad:** Se eliminan combinaciones obsoletas o no soportadas oficialmente (como Spring Boot 3.4.x o 4.0.x frente a Vaadin 25.3), garantizando que el proyecto se asiente sobre una base técnica con soporte a largo plazo.
- **Mantenimiento:** Simplificación del ciclo de construcción delegando la resolución de artefactos en los BOMs oficiales y el soporte nativo de Vaadin.
