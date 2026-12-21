---
estado: borrador
version: 1.0
actualizado: 2026-12-16
responsable: Responsable del proyecto
---

# Estado actual de la implementación de CroquisPR

Este documento describe lo que **existe realmente en el código** (rama `main`, commit `70ca90b` o posterior). La documentación restante de `docs/` corresponde a la fase histórica RVAT (Java, Spring Boot, Vaadin, PostgreSQL) y no describe esta implementación. Para las decisiones, ver [ADR-0013](../06-adr/0013-stack-web-actual-y-motor-de-lienzo.md) y [ADR-0014](../06-adr/0014-espacio-de-trabajo-logico-y-escalado.md).

Convención: **Comprobado** = el responsable confirmó el 2026-12-16 que funciona (lista de funcionalidades correctas y pruebas tras las correcciones) o se verificó en navegador durante esas correcciones. **Sin comprobar** = existe en el código pero no se ha verificado en esta revisión.

## 1. Alcance

Aplicación web de cliente (sin backend) para dibujar croquis de accidentes de tráfico con trazos, vehículos y escenarios viales, guardarlos en fichero y exportarlos.

## 2. Tecnología

React 19, TypeScript, Vite, pnpm, Konva 10 con react-konva 19, Playwright. Sin servidor, base de datos ni cuentas.

## 3. Funcionalidades

| Funcionalidad | Estado |
|---|---|
| Trazado libre y línea recta; grosor 1-4 px; 5 colores | Comprobado |
| Vehículos (turismo, autobús, motocicleta, camión): colocar, arrastrar, rotar 90° (botones y rueda del ratón), redimensionar desde las cuatro esquinas (proporcional, ADR-0015), eliminar con `Supr` | Comprobado (redimensionar: pruebas Playwright `cr-resize.spec.ts`; `Supr` sin comprobar en esta revisión) |
| Escenarios (carretera recta, cruce de 4 vías, cruce en T, rotonda): colocar, mover, rotar 90° (botones, los mismos que en vehículos), redimensionar desde las cuatro esquinas | Comprobado (rotar y redimensionar: `cr-resize.spec.ts`) |
| Borrador de trazos | Comprobado (trazos); sobre vehículos y escenarios: sin comprobar |
| Deshacer / rehacer (`Ctrl+Z`, `Ctrl+Shift+Z`, `Ctrl+Y`); limpiar lienzo; editar título | Comprobado |
| Guardar / importar `.croquispr` (JSON versionado, validado al cargar) | Comprobado |
| Exportar PNG (con cabecera de título y fecha) y PDF (diálogo de impresión); compartir con Web Share si el navegador lo permite | Funcionaba según el responsable; sin volver a comprobar tras el cambio de ancho; compartir sin comprobar |
| Pizarra a todo el ancho y alto disponibles, sin animación inicial | Comprobado |

## 4. Estructura del código

| Archivo | Responsabilidad |
|---|---|
| `src/App.tsx` | Barra de herramientas, paneles, diálogos, historial, guardado, importación y exportación |
| `src/DrawingCanvas.tsx` | `Stage` de Konva: dibujo, selección, arrastre, rotación, borrador, escalado |
| `src/useHistory.ts` | Historial genérico (pasado/presente/futuro) |
| `src/assets/vehiclePaths.ts`, `scenarioPaths.ts` | Tipos de elementos, trazados de vehículos, tamaños y límites de escala, catálogo de escenarios |
| `src/types/fileFormat.ts` | Formato `.croquispr` y validación |
| `src/utils/export.ts`, `fileHandling.ts` | Exportación y guardado/apertura de ficheros |
| `src/utils/geometry.ts` | Detección de impactos del borrador (segmento contra polilínea) |

## 5. Modelo de datos

Un croquis es `{ version, title, elements[], exportedAt?, metadata? }` con `FILE_FORMAT_VERSION = 1`. Cada elemento (`SketchElement`) es uno de:

- `StrokeElement`: `id`, `type` (`freehand` o `line`), `points` (lista plana `x, y, x, y...`), `stroke`, `strokeWidth`.
- `VehicleElement`: `id`, `type: 'vehicle'`, `vehicleType`, `x`, `y` (centro), `width`, `height`, `rotation` (radianes).
- `ScenarioElement`: `id`, `type: 'scenario'`, `scenarioType`, `x`, `y` (centro), `width`, `height`, `rotation`.

Todas las coordenadas son lógicas (origen arriba a la izquierda). Escalas permitidas: vehículos 0,5x a 4x; escenarios 0,25x a 3x; tamaño por defecto del escenario 420x315.

## 6. Lienzo y coordenadas

Resumen de [ADR-0014](../06-adr/0014-espacio-de-trabajo-logico-y-escalado.md):

- Un único `Stage` con dos capas: elementos del croquis y capa de interfaz (`ui-layer`, con las cuatro asas de redimensionado; se oculta al exportar).
- El área visible base es 1200x800; el espacio sobrante en horizontal o vertical se convierte en lienzo adicional. Escala solo por CSS.
- Selección, arrastre y borrador usan el sistema de coordenadas de Konva sin desplazamientos manuales.

## 7. Interacción

- **Selección y arrastre:** arrastre nativo de Konva; zona de impacto del vehículo un 50 % mayor que su dibujo.
- **Rotación:** botones de 90° en sentido horario y antihorario junto al objeto, que lo acompañan al moverlo, y rueda del ratón con umbral y bloqueo de gesto.
- **Borrador:** al arrastrar con el borrador activo se marcan (atenuados) los trazos cruzados por el recorrido del puntero (radio de 8 px más el grosor del trazo); al soltar se eliminan en una sola entrada del historial. El gesto también termina si se suelta el botón fuera de la pizarra.

## 8. Pruebas

Ver [estrategia de pruebas](../10-pruebas/estrategia-pruebas.md), sección «Estado actual».

## 9. Limitaciones y pendientes conocidos

- El tamaño de la imagen exportada depende de la ventana (ADR-0014; decisión pendiente).
- Los tests existentes cubren poco comportamiento real; no hay tests específicos de los fallos corregidos el 2026-12-16.
- El borrador sobre vehículos y escenarios, la exportación con la pizarra ampliada no se han comprobado tras los últimos cambios.
- No hay mediciones, escala métrica, capas, trayectorias, anotaciones, gestión de accidentes ni persistencia en servidor.
- Aviso de React por el atributo `stroke-width` (debería ser `strokeWidth`) en un SVG de `App.tsx`; no afecta al funcionamiento.
- El bundle supera los 500 kB tras la minificación (aviso de Vite).
- La documentación RVAT (requisitos, casos de uso, modelo de datos, secuencias, arquitectura Java, seguridad/RGPD) no se ha revisado frente a esta implementación. Lo que describe sobre cuentas, proyectos o PostgreSQL **no está implementado**.
- `AGENTS.md` §9 indica no conectar con GitHub ni hacer commits sin aprobación, mientras que el repositorio se publica en GitHub (`main`); conviene aclarar esa regla.
