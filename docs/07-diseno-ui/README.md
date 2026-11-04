---
estado: borrador
version: 1.1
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
- **Geometría Libre de la Vía:** El lienzo permite representar rectas, curvas, cruces, rotondas e incorporaciones sin obligar a clasificar el tipo de vía (`RF-007`).

---

## 4. Acceso, Cuentas y Gestión de Trabajos

Especificación de las pantallas derivadas de las decisiones de 2026-11-04 (`RF-012`, `RF-014` a `RF-025`). Tono sobrio, accesibilidad WCAG 2.1 AA y operación completa por teclado (`RNF-001`). El texto de la interfaz (microcopia) se define en la fase de prototipado.

### 4.1 Flujo de pantallas

```mermaid
flowchart TD
    Inicio["Acceso a la aplicación"] --> Editor["Editor de croquis (sin registro)"]
    Editor -->|"Siempre visible"| Acceso["Iniciar sesión / Crear cuenta"]
    Editor -->|"Guardar sin sesión"| Aviso["Aviso: para guardar, inicia sesión"]
    Aviso --> Acceso
    Acceso --> Login["Inicio de sesión"]
    Acceso --> Registro["Registro de cuenta"]
    Login -->|"¿Has olvidado tu contraseña?"| Recuperar["Recuperación de contraseña"]
    Registro --> Pendiente["Aviso: verifica tu correo"]
    Pendiente -->|"Enlace del correo"| Login
    Login --> Trabajos["Mis trabajos (proyectos y croquis)"]
    Trabajos --> Editor
    Trabajos --> Cuenta["Mi cuenta"]
    Login -->|"Perfil administrador"| Admin["Administración (cuentas y trabajos)"]
```

### 4.2 Pantallas y comportamiento

| Pantalla | Contenido y comportamiento |
|---|---|
| **Editor (entrada por defecto)** | Se abre directamente, sin pedir registro. En la cabecera, siempre visibles, los accesos «Iniciar sesión» y «Crear cuenta»; con sesión, el nombre de usuario y el acceso a «Mis trabajos». |
| **Aviso de guardado** | Al pulsar «Guardar» sin sesión: indica que se necesita iniciar sesión o crear cuenta, ofrece ambas opciones y conserva el croquis abierto. |
| **Desplegable «Datos del accidente»** | Cerrado por defecto. Campos: expediente o referencia, fecha, lugar, descripción u observaciones. Ninguno obligatorio y sin bloquear guardar ni exportar (`RN-013`). |
| **Exportación** | Opción de formato PDF o PNG disponible con y sin cuenta (`RF-023`). |
| **Registro** | Campos: Usuario, Correo electrónico, Contraseña, Confirmar contraseña. Validación en el campo: formato de correo, apodo y correo en uso, contraseñas coincidentes y requisitos de contraseña **[por definir]**. |
| **Inicio de sesión** | Campos: Usuario o correo, Contraseña. Casilla «Recordarme». Enlace «¿Has olvidado tu contraseña?». Acceso al registro. Mensaje de error genérico (`RS-007`). |
| **Recuperación de contraseña** | Solicitud con el correo y mensaje idéntico exista o no la cuenta. Después, formulario de contraseña nueva con confirmación. |
| **Aviso de cuenta pendiente** | Tras registrarse, o al intentar guardar con una cuenta sin verificar: indica que debe verificar su correo y ofrece reenviar el enlace. Puede seguir usando el editor. |
| **Mis trabajos** | Lista de los proyectos y croquis individuales propios. Acciones: abrir, renombrar, eliminar, crear proyecto, mover croquis a un proyecto. Organización por fases del accidente: **pendiente** (Q3). |
| **Mi cuenta** | Datos de la cuenta. Alcance de gestión **[por definir]** (`RF-024`). |
| **Administración** | Solo perfil administrador. Cuentas (consultar, suspender, reactivar, cambiar perfil, eliminar) y trabajos de todos los usuarios (consultar, modificar, eliminar). Justificación obligatoria en las modificaciones y eliminaciones (`RS-012`). |

### 4.3 Consideraciones

- Un croquis exportado no se presenta como documento policial oficial (`RN-012`). Las exportaciones y la interfaz no deben afirmar que el usuario es agente de policía.
- La identidad visual institucional (cabecera «Policía Local de Puerto Real» y paleta `--rvat-*`) está pendiente de confirmación ante el acceso abierto (Q1).
