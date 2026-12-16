---
tipo: sesion
estado: verificado
creado: 2026-12-16
actualizado: 2026-12-16
etiquetas: [sesion, konva, lienzo, borrador, documentacion]
---

# 2026-12-16: Corrección de la pizarra (Konva), pizarra a todo el ancho, borrador y actualización de la documentación

## Objetivo

Diagnosticar y corregir siete problemas de la pizarra de CroquisPR (selección desplazada, botones de rotación, borrador, trazos múltiples, «dos pizarras», animación de crecimiento al arrancar), hacer que la pizarra ocupe todo el espacio disponible y dejar la documentación alineada con el estado real.

## Qué se hizo

- Lectura del código (`DrawingCanvas.tsx`, `App.tsx`, `useHistory.ts`, `geometry.ts`, estilos y `export.ts`) y del código fuente de Konva para confirmar el comportamiento de los eventos.
- **Primer cambio** (commit `c7aac66`, «fix: arreglar problemas con la pizarra»): escalado solo por CSS con el `Stage` en coordenadas lógicas, cálculo de la escala antes del primer pintado, `getIntersection` con coordenadas de píxel, botones de rotación con `onPointerClick` y sin `preventDefault`, botones sincronizados con el arrastre mediante estado. Resultado confirmado por el responsable: los problemas 1, 2, 3, 6 y 7 resueltos y el 5 desaparecido.
- **Segundo cambio** (commit `70ca90b`, «fix: arreglar ancho y borrador»): espacio de trabajo adaptable (el sobrante horizontal o vertical se convierte en lienzo) y borrador reescrito (acumula, detecta geométricamente el tramo recorrido, atenúa lo marcado, termina el gesto fuera de la pizarra). Confirmado por el responsable.
- Pruebas en Chrome: una sola pizarra con capas del mismo tamaño, colocar/seleccionar/arrastrar, rotación, línea y borrado de dos trazos con un solo «Deshacer». Batería existente de Playwright: 32 de 32 superadas.
- Actualización de la documentación (esta nota incluida).

## Archivos tocados

- Código: `src/DrawingCanvas.tsx`, `src/DrawingCanvas.css`, `src/App.css`.
- Documentación: `README.md`, `AGENTS.md`, `docs/README.md`, `docs/05-arquitectura/estado-actual-croquispr.md` (nuevo), `docs/05-arquitectura/README.md` (aviso), `docs/06-adr/0013-*` y `0014-*` (nuevos), `docs/06-adr/README.md`, notas en ADR-0001 y ADR-0004, `docs/10-pruebas/estrategia-pruebas.md`, y este vault (sesión, lecciones, decisión, índices).

## Decisiones

- [[../decisiones/2026-12-16-pizarra-a-todo-el-ancho|Pizarra a todo el ancho y escalado por CSS]]; formalizada como propuesta en ADR-0014. Stack y lienzo en ADR-0013.
- Las lecciones técnicas están en [[../lecciones/README|Lecciones]].

## Pendientes

- Ratificar ADR-0013 y ADR-0014.
- Decidir si la exportación tiene tamaño fijo (1200x800) o sigue la ventana.
- Añadir pruebas automáticas que verifiquen comportamiento (selección, rotación, borrador); las actuales solo comprueban visibilidad en muchos casos.
- Comprobar el borrador sobre vehículos y escenarios, el redimensionado y la exportación con la pizarra ampliada.
- Decidir qué hacer con la documentación histórica RVAT (requisitos, casos de uso, modelo de datos, secuencias, seguridad).
- Aclarar la regla de `AGENTS.md` §9 sobre GitHub.
- Corregir el atributo `stroke-width` en `App.tsx` (aviso de React).
- Si el trazo múltiple (problema 5) reaparece, investigarlo por separado.

Enlaces: [[../00-indice]]
