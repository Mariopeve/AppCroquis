# ADR-0009: Estrategia de Pruebas Automatizadas

- **Estado:** Aceptada
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect, Responsable del Proyecto

## Contexto
App Croquis combina vistas de gestión de atestados policiales en Vaadin Flow con un editor cenital interactivo 2D sobre Canvas HTML5. Para asegurar la calidad, fiabilidad y no regresión del sistema, se requiere una estrategia integral de pruebas automatizadas que cubra desde la lógica cinemática y la persistencia hasta el comportamiento dinámico del editor gráfico.

## Decisión

### 1. Pruebas Unitarias
- Utilizar **JUnit 5** y **AssertJ** para verificar reglas de negocio, validaciones, servicios de dominio, transformaciones geométricas, rotaciones, escalas, cálculos cinemáticos y serie temporal de trayectorias.
- Si se desarrolla lógica frontend aislada para el lienzo, se incluirán pruebas unitarias específicas de dicha lógica en el entorno cliente.

### 2. Pruebas de Integración
- Utilizar **Spring Boot Test** junto con **Testcontainers** y un contenedor de **PostgreSQL real** para verificar repositorios JPA/JDBC, transacciones ACID y persistencia de auditoría.
- Se aclara que `@SpringBootTest` valida la integración de servicios y base de datos en servidor, pero **no sustituye a las pruebas de interfaz** ejecutadas en un navegador real.

### 3. Pruebas de Arquitectura
- Utilizar **ArchUnit** y, cuando proceda, **Spring Modulith** para verificar automáticamente los límites modulares (`es.puertoreal.rvat.*`), evitando dependencias cíclicas o fugas de lógica a las vistas.

### 4. Pruebas End-to-End (E2E) con Playwright Java
- Adoptar **Playwright Java** como herramienta estándar de pruebas de interfaz de usuario de extremo a extremo.
- Se utilizará para validar flujos completos de usuario: navegación, formularios, interacciones de ratón y teclado, y operativa general del editor.
- Al emplear la API de Java de Playwright, se mantiene coherencia con el lenguaje principal del backend sin requerir suites separadas en JavaScript/Node para el pipeline de integración continua.
- **Vaadin TestBench queda descartado** como herramienta seleccionada (evitando costes de licencias comerciales y sobrecostes de mantenimiento).

### 5. Validación Específica del Editor Canvas 2D
- **Principio Fundamental:** Una captura visual de pantalla por sí sola **no demuestra** que el editor gráfico funcione correctamente.
- Las pruebas del editor gráfico con Playwright deberán verificar el **estado estructurado y el comportamiento real** del croquis:
  - Coordenadas métricas ($X, Y$) de los elementos en el modelo de la escena.
  - Dimensiones a escala, rumbos/rotaciones y factores de zoom.
  - Eventos de selección, arrastre, fijación de cotas y puntos clave de trayectoria.
  - Valores numéricos resultantes transmitidos en los eventos cliente-servidor.
- Las capturas de pantalla / regresión visual se emplearán exclusivamente como **complemento secundario** para detectar anomalías estéticas, nunca como el criterio único de validación funcional o geométrica.
- Se evitará acoplar los tests a variables privadas internas del canvas; cualquier inspección se realizará mediante contratos de observación controlados y justificados.

### 6. Accesibilidad
- Comprobaciones automáticas mediante **axe-core integrado con Playwright** en vistas de gestión y navegación por teclado.
- Se reconoce explícitamente que una auditoría automatizada no garantiza la accesibilidad completa, manteniéndose pruebas manuales periódicas para validar WCAG 2.1 AA.

## Consecuencias
- **Calidad Integral:** Cobertura rigurosa en todas las capas del sistema, asegurando que la precisión métrica del croquis policial sea verificable algorítmicamente.
- **Eficiencia y Costes:** Cero costes de licencias comerciales (descarte de TestBench) y pruebas E2E deterministas en navegadores reales (Chromium, Firefox).
