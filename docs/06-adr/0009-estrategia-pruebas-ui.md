# ADR-0009: Estrategia y Framework para Pruebas de Interfaz (UI) y Lienzo Gráfico

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect (Pendiente de Aprobación)

## Contexto
El sistema cuenta con vistas administrativas en Vaadin Flow y un editor interactivo 2D basado en Canvas HTML5 / Lit. Se debe seleccionar la tecnología para las pruebas automatizadas de interfaz de usuario de extremo a extremo (E2E), garantizando la verificación de flujos policiales y la ausencia de regresiones visuales.

## Alternativas Evaluadas
1. **Vaadin TestBench:** Framework oficial de Vaadin basado en Selenium WebDriver, diseñado con selectores específicos para Web Components de Vaadin.
   - *Ventajas:* Soporte oficial e integración directa con componentes Lumo.
   - *Desventajas:* Requiere licencia comercial para suites completas en organizaciones públicas; ejecución más lenta.
2. **Microsoft Playwright (Java o Node):** Framework moderno de pruebas E2E rápido, resiliente y de código abierto.
   - *Ventajas:* 100% de código abierto sin coste de licencias, ejecución extremadamente rápida en paralelo, auto-esperas inteligentes y capacidad de capturas de pantalla / snapshots del Canvas 2D.
   - *Desventajas:* Requiere configuración de selectores CSS/Shadow DOM estándar en lugar de los Page Objects nativos de Vaadin TestBench.
3. **Cypress:** Alternativa popular en frontend puro, pero con menor integración y soporte para ecosistemas Java en pipelines de backend.

## Decisión Propuesta
Adoptar **Microsoft Playwright** como estándar para las pruebas de interfaz y validación del lienzo 2D en los pipelines de CI, manteniendo las pruebas de integración de vistas rápidas en servidor mediante **Spring Boot Test y `@SpringBootTest`** con simulación de navegación.

## Consecuencias
- Cero costes de licenciamiento para el Ayuntamiento de Puerto Real.
- Alta fiabilidad y rapidez en la ejecución de pruebas E2E del croquis cenital y las pantallas de gestión policial.
