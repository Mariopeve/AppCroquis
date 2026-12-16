# Documentación del proyecto RVAT

> **Aviso (2026-12-16):** la implementación actual se llama CroquisPR y es una aplicación web de cliente (React + TypeScript + Konva), sin Java, Spring Boot, Vaadin ni PostgreSQL. La mayor parte de esta carpeta es **documentación histórica de la fase RVAT** y no describe esa implementación. Para el estado real, empieza por [05-arquitectura/estado-actual-croquispr.md](05-arquitectura/estado-actual-croquispr.md) y los ADR [0013](06-adr/0013-stack-web-actual-y-motor-de-lienzo.md) y [0014](06-adr/0014-espacio-de-trabajo-logico-y-escalado.md). Qué hacer con el resto está pendiente de decisión del responsable.

`docs/` contiene el diseño formal. Es la fuente de verdad: si el código y esta documentación discrepan, se corrige uno de los dos en el mismo PR.

| Carpeta | Contenido | Formato |
|---|---|---|
| [00-vision](00-vision/README.md) | Visión, alcance, usuarios, restricciones | Markdown |
| [01-requisitos](01-requisitos/README.md) | Requisitos funcionales y no funcionales | Markdown |
| [02-casos-de-uso](02-casos-de-uso/README.md) | Un archivo por caso de uso | Markdown + plantilla |
| [03-modelo-datos](03-modelo-datos/README.md) | Modelo lógico de datos y diccionario | Markdown + Mermaid `erDiagram` |
| [04-diagramas-secuencia](04-diagramas-secuencia/README.md) | Un diagrama por flujo relevante | Mermaid `sequenceDiagram` |
| [05-arquitectura](05-arquitectura/README.md) | Vista de contexto, módulos, despliegue | Markdown + Mermaid |
| [06-adr](06-adr/README.md) | Decisiones de arquitectura | Markdown (plantilla ADR) |
| [07-diseno-ui](07-diseno-ui/README.md) | Sistema de diseño, pantallas, accesibilidad | Markdown |
| [08-seguridad-rgpd](08-seguridad-rgpd/README.md) | Seguridad, protección de datos, auditoría | Markdown |
| [09-glosario](09-glosario/README.md) | Términos de dominio | Markdown |
| [10-pruebas](10-pruebas/README.md) | Estrategia de pruebas | Markdown |

## Reglas

- Diagramas siempre en Mermaid, dentro del `.md`. No se suben imágenes de diagramas salvo que sean fotografías o material gráfico del dominio.
- Cada documento comienza con una cabecera de estado:
  ```yaml
  ---
  estado: borrador | revisado | aprobado
  version: 0.1
  actualizado: AAAA-MM-DD
  responsable:
  ---
  ```
- Los datos legales, normativos o físicos sin fuente verificada se marcan **[por verificar]**.
- Los identificadores son estables y no se reutilizan: `RF-001`, `RNF-001`, `CU-001`, `SEQ-001`, `ADR-0001`.
- Relación con `brain/`: `docs/` guarda lo aprobado; `brain/` guarda contexto, borradores y aprendizaje. Enlazar, no copiar.
