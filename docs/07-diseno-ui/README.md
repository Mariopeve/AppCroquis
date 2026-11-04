---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 07 — Diseño de Interfaz de Usuario y Especificación del Lienzo 2D

## 1. Principios de Diseño UI Policial
1. **Sobriedad y Rigor Institucional:** Ausencia de elementos superfluos, gradientes llamativos o microcopias desenfadadas.
2. **Jerarquía Visual y Densidad Media:** Optimizado para jornadas prolongadas de oficina y lectura rápida de cotas métricas.
3. **Unidades Explícitas:** Todo dato numérico va acompañado en su etiqueta o sufijo de la unidad física del SI ($m, km/h, kg, ^\circ$).
4. **Accesibilidad:** WCAG 2.1 nivel AA y operación completa por teclado.

---

## 2. Paleta de Colores y Tokens Lumo

| Token Lumo / CSS | Hex | Uso Institucional |
|---|---|---|
| `--rvat-header-bg` | `#0B2545` | Barra superior institucional Policía Local de Puerto Real |
| `--rvat-primary` | `#13315C` | Acciones principales y botones de guardado |
| `--rvat-secondary` | `#1F5F8B` | Pestañas activas y enlaces |
| `--rvat-bg-app` | `#F4F6F8` | Fondo de pantallas de gestión |
| `--rvat-surface` | `#FFFFFF` | Paneles, tarjetas y modales |
| `--rvat-border` | `#D0D7DE` | Líneas divisorias de tablas y formularios |
| `--rvat-text-main` | `#1B1F23` | Tipografía principal de alta legibilidad |
| `--rvat-warning` | `#B7791F` | Avisos de cálculo cinemático y márgenes de error |
| `--rvat-error` | `#B42318` | Inconsistencias temporales o validaciones fallidas |
| `--rvat-success` | `#1E7B4D` | Confirmación de guardado o expediente cerrado |

---

## 3. Especificación Detallada del Lienzo 2D Cenital (Editor de Reconstrucción)

```mermaid
flowchart TD
    subgraph Toolbar["Barra de Herramientas Superior"]
        T1["Seleccionar"] --- T2["Mover/Pan"] --- T3["Rotar"] --- T4["Acotar (Regla)"] --- T5["Zoom +/-"] --- T6["Selector Escala (1:100 / 1:50)"]
    end

    subgraph MainArea["Área Central de Trabajo"]
        Catalog["Panel Izquierdo:\nCatálogo de Elementos\n- Vehículos V1, V2\n- Evidencias E-01, HF-01\n- Puntos Ref PR-01\n- Señales Viales"]
        Canvas["Lienzo Gráfico HTML5 2D:\n- Rejilla métrica (malla 1m / 0.1m)\n- Capa 1: Vía y Señalización\n- Capa 2: Huellas y Cotas Fijas\n- Capa 3: Vehículos a escala\n- Capa 4: PPI (Punto Impacto)"]
        Inspector["Panel Derecho:\nInspector de Propiedades\n- Coord X: 14.50 m\n- Coord Y: 3.20 m\n- Rumbo: 45.0°\n- Longitud: 4.40 m\n- Anchura: 1.80 m"]
    end

    subgraph Timeline["Panel Inferior: Línea Temporal y Animación"]
        TL_Controls["[|<] [<<] [ Play/Pausa ] [>>] [>|]  |  Velocidad: 0.25x / 0.5x / 1.0x"]
        TL_Track["Regleta de Tiempo (Segundos): t = -3.0s ... t = 0.0s (Impacto) ... t = +2.0s (Pos. Final)"]
    end

    Toolbar --> MainArea
    MainArea --> Timeline
```

### Funcionalidades Específicas del Lienzo:
- **Calibración y Escala:** Soporte de visualización métrica estricta (1 metro en terreno = $N$ píxeles configurables con selector de escala normalizada 1:50, 1:100 o 1:200).
- **Control por Capas:** Posibilidad de bloquear u ocultar capas (Geometría de calzada, Cotas métricas, Evidencias, Vehículos, Anotaciones policiales).
- **Inspector Métrico:** Al seleccionar cualquier vehículo o huella, el panel lateral muestra y permite editar directamente sus coordenadas métricas con 2 decimales y su ángulo sexagesimal.
