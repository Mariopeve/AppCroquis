# AGENTS.md

Instrucciones para agentes de IA que trabajan en este repositorio. Léelo completo al inicio de cada sesión. Si algo de aquí entra en conflicto con una petición puntual, avisa antes de actuar.

---

## 1. Qué es este proyecto

**Nombre de trabajo:** Reconstrucción Visual de Accidentes de Tráfico (RVAT).

**Cliente / usuario final:** Policía Local de Puerto Real (Cádiz, España).

**Objetivo:** una aplicación web que permita a los agentes **visualizar y reconstruir** cómo se produjo un accidente de tráfico, a partir de los datos recogidos en el lugar de los hechos (mediciones, posiciones finales, huellas de frenada, fotografías, declaraciones, condiciones de la vía), para entender mejor la mecánica del siniestro y apoyar la redacción del atestado y los informes.

**Lo que la aplicación ES:**
- Una herramienta de apoyo a la comprensión y presentación de un accidente.
- Un editor de escena 2D (vista cenital) con línea temporal y animación de trayectorias.
- Un repositorio estructurado de datos del siniestro con trazabilidad.

**Lo que la aplicación NO ES:**
- No sustituye al atestado oficial ni a un peritaje judicial. Los cálculos son orientativos y así debe indicarse en la interfaz y en los informes exportados.
- No determina culpabilidad ni responsabilidad. Nunca emitir conclusiones jurídicas automáticas.
- No es un simulador físico de precisión. Se usan modelos cinemáticos simples y documentados.

**Fase actual:** definición de bases (visión, requisitos, diseño, arquitectura). **No se programa todavía.** Si te piden código antes de que el equipo marque el inicio de la fase de implementación, recuerda este punto y pregunta.

---

## 2. Stack tecnológico

| Capa | Tecnología | Notas |
|---|---|---|
| Lenguaje | Java 21 LTS | Usar records, sealed interfaces, pattern matching y switch expressions donde aporten claridad. |
| Framework backend | Spring Boot 4 | Verificar la versión exacta de patch al crear el proyecto y fijarla en un ADR. |
| UI | Vaadin 25 (Flow, Java puro) | UI servidor-side. Componentes JS propios solo para el lienzo de reconstrucción, encapsulados. |
| Base de datos | PostgreSQL | Extensión PostGIS prevista para geometría (ver ADR pendiente). |
| Migraciones | Flyway | Toda alteración de esquema va por migración versionada. Nunca `ddl-auto=update`. |
| Cliente BD (dev) | pgAdmin 4 | Solo desarrollo. Nunca expuesto fuera de local. |
| Build | Maven | Wrapper (`mvnw`) versionado. |
| Control de versiones | Git + GitHub | Ramas por funcionalidad, PR obligatorio, CI con GitHub Actions. |
| Segundo cerebro | Obsidian (vault en `brain/`) | Ver sección 5. |
| Diagramas | Mermaid | Se renderiza en GitHub y en Obsidian. Evitar imágenes binarias de diagramas. |
| Pruebas | JUnit 5, AssertJ, Mockito, Testcontainers (PostgreSQL) | Pruebas de UI: decidir en ADR (TestBench, Playwright o similar). |
| Contenedores | Docker Compose (solo dev) | PostgreSQL + pgAdmin 4. |

**Reglas de stack**
- No añadir dependencias nuevas sin justificarlo en un ADR o, como mínimo, en la descripción del PR.
- No inventar APIs. Si no estás seguro de que una clase, anotación o método exista en Spring Boot 4 o Vaadin 25, consulta la documentación oficial. Los cambios de versión mayor rompen cosas; no asumas que lo de versiones anteriores sigue valiendo.
- No usar librerías abandonadas ni add-ons de Vaadin sin mantenimiento comprobado.

---

## 3. Dominio y funcionalidades previstas

Descripción completa en `docs/00-vision/` y `docs/02-casos-de-uso/`. Resumen:

1. **Gestión de siniestros:** alta, estados (borrador, en análisis, cerrado), vinculación con número de diligencias/atestado.
2. **Datos del escenario:** ubicación, tipo de vía, geometría, señalización, estado del firme, meteorología, iluminación, visibilidad.
3. **Intervinientes:** vehículos (tipo, dimensiones, masa estimada), conductores, ocupantes, peatones, ciclistas. Datos personales mínimos y protegidos.
4. **Evidencias:** huellas de frenada, restos, posiciones finales, puntos de impacto, fotografías, mediciones con referencia a un punto fijo.
5. **Editor de escena 2D:** lienzo cenital a escala, con vía, vehículos, marcas y medidas.
6. **Línea temporal y animación:** reproducción de la secuencia hipotética del accidente, con hipótesis comparables (hipótesis A / hipótesis B).
7. **Cálculos de apoyo:** velocidad estimada a partir de huella de frenada, distancias de reacción y detención, con parámetros y fórmulas visibles y citadas.
8. **Informe:** exportación a PDF con escena, hipótesis, datos y aviso de carácter orientativo.
9. **Trazabilidad y auditoría:** quién creó o modificó qué y cuándo.

El listado vivo de casos de uso está en `docs/02-casos-de-uso/README.md`.

---

## 4. Estructura del repositorio

```
.
├── AGENTS.md                  # Este archivo
├── README.md                  # Presentación breve del proyecto
├── docs/                      # Documentación formal (fuente de verdad del diseño)
│   ├── 00-vision/             # Visión, alcance, stakeholders
│   ├── 01-requisitos/         # Requisitos funcionales y no funcionales
│   ├── 02-casos-de-uso/       # Casos de uso (plantilla + uno por archivo)
│   ├── 03-modelo-datos/       # Modelo lógico de datos y diccionario
│   ├── 04-diagramas-secuencia/# Diagramas de secuencia (Mermaid)
│   ├── 05-arquitectura/       # Arquitectura, módulos, decisiones transversales
│   ├── 06-adr/                # Architecture Decision Records
│   ├── 07-diseno-ui/          # Sistema de diseño y pantallas
│   ├── 08-seguridad-rgpd/     # Seguridad, protección de datos, auditoría
│   ├── 09-glosario/           # Glosario de dominio (tráfico, atestados, física)
│   └── 10-pruebas/            # Estrategia y casos de prueba
├── brain/                     # Vault de Obsidian: segundo cerebro del agente
├── src/                       # (Aún no existe) Código fuente
│   ├── main/java/...          # Paquetes por módulo funcional (ver 4.1)
│   ├── main/resources/db/migration/   # Migraciones Flyway
│   └── test/java/...
├── infra/                     # (Aún no existe) docker-compose de desarrollo, scripts
└── .github/                   # (Aún no existe) Workflows, plantillas de PR e issues
```

### 4.1 Organización prevista del código (para cuando se programe)

Monolito modular, **paquetes por funcionalidad, no por capa técnica**. Paquete raíz provisional: `es.puertoreal.rvat` (confirmar en ADR).

```
es.puertoreal.rvat
├── siniestro/        # Agregado raíz: Siniestro, estados, vinculación a atestado
├── escenario/        # Vía, señalización, meteorología, geometría
├── interviniente/    # Vehículos, personas
├── evidencia/        # Huellas, restos, fotos, mediciones
├── reconstruccion/   # Hipótesis, línea temporal, cálculos cinemáticos
├── informe/          # Generación de PDF
├── usuario/          # Usuarios, roles, autenticación
├── auditoria/        # Registro de actividad
├── compartido/       # Utilidades verdaderamente transversales (mínimo)
└── ui/               # Layout principal, tema, componentes reutilizables de Vaadin
```

Dentro de cada módulo: `dominio` (entidades, reglas), `aplicacion` (servicios, casos de uso), `infraestructura` (repositorios, adaptadores), `ui` (vistas Vaadin del módulo). Un módulo no accede a las clases internas de otro; se comunica por su API pública. Evaluar Spring Modulith para verificar estos límites (ADR pendiente).

---

## 5. Obsidian como segundo cerebro

El vault está en `brain/`. Es la memoria de largo plazo compartida entre el equipo y el agente. **`docs/` es el diseño formal y aprobado; `brain/` es conocimiento vivo, contexto y aprendizaje.** No dupliques contenido: enlaza.

### Estructura del vault

```
brain/
├── 00-indice.md           # Punto de entrada. Léelo primero.
├── dominio/               # Conocimiento del dominio: normativa de tráfico, atestados, física del accidente, glosario ampliado
├── decisiones/            # Borradores y contexto de decisiones (las aprobadas pasan a docs/06-adr)
├── lecciones/             # Errores cometidos, causas y cómo evitarlos
├── sesiones/              # Bitácora de sesiones de trabajo del agente (una nota por sesión)
├── ideas/                 # Ideas sin comprometer
├── referencias/           # Enlaces, manuales, normas, papers resumidos
├── plantillas/            # Plantillas de Obsidian (nota de sesión, lección, concepto)
└── adjuntos/              # Imágenes y PDFs auxiliares
```

### Protocolo del agente

**Al empezar una sesión**
1. Leer `brain/00-indice.md`.
2. Leer las últimas 3 notas de `brain/sesiones/` y las de `brain/lecciones/` relacionadas con la tarea.
3. Buscar en `brain/dominio/` los conceptos que aparezcan en la petición.

**Durante la sesión**
- Si descubres un hecho de dominio verificado, crea o actualiza una nota en `brain/dominio/`.
- Si cometes un error o el usuario te corrige, crea una nota en `brain/lecciones/`: qué pasó, por qué, regla para no repetirlo.

**Al terminar una sesión**
- Crear `brain/sesiones/AAAA-MM-DD-tema.md` con: objetivo, qué se hizo, archivos tocados, decisiones, pendientes.
- Actualizar `brain/00-indice.md` si se añadieron notas relevantes.

### Convenciones de notas
- Nombre de archivo en minúsculas con guiones: `huella-de-frenada.md`. Sesiones con prefijo de fecha ISO.
- Frontmatter YAML obligatorio:
  ```yaml
  ---
  tipo: concepto | leccion | sesion | decision | referencia | idea
  estado: borrador | verificado | obsoleto
  creado: 2026-10-30
  actualizado: 2026-10-30
  etiquetas: []
  ---
  ```
- Enlaces internos con `[[wikilinks]]`. Toda nota enlaza al menos a otra.
- Una idea por nota. Notas cortas y atómicas.
- Marcar `estado: borrador` todo lo que no esté verificado con fuente. **Nunca presentar como verificado un dato legal, normativo o físico sin fuente citada** en la nota.
- No borrar notas: marcar `estado: obsoleto` y enlazar a la que la sustituye.
- Nunca guardar datos personales reales de personas implicadas en accidentes, ni credenciales, ni datos de atestados reales. El vault se versiona en GitHub.

---

## 6. Principios de ingeniería

1. **Claridad sobre ingenio.** Código que un compañero entienda a la primera.
2. **Diseño antes que código.** Ningún módulo se implementa sin caso de uso, modelo de datos y, si procede, diagrama de secuencia en `docs/`.
3. **El dominio manda.** Nombres del dominio en español (`Siniestro`, `Vehiculo`, `HuellaFrenada`), coherentes con el glosario. Nombres técnicos genéricos en inglés cuando sean convención (`Repository`, `Service`) o se valorará mantener todo en español; decidir en ADR y ser consistente.
4. **Cambios pequeños.** Un PR, un propósito. Preferible 200 líneas revisables que 2000 imposibles de revisar.
5. **Todo cambio de esquema, por migración Flyway** y revisada.
6. **Sin lógica de negocio en las vistas Vaadin.** Las vistas llaman a servicios de aplicación.
7. **Inmutabilidad y validación** en el dominio: objetos válidos por construcción, unidades explícitas (metros, km/h, kg) y tipadas o documentadas.
8. **Unidades y cálculos:** toda fórmula física se implementa aislada, con test, con referencia bibliográfica en el Javadoc y con sus supuestos explícitos.
9. **Fechas y zonas horarias:** `java.time`; base de datos en UTC (`timestamptz`); presentación en `Europe/Madrid`.
10. **Internacionalización:** textos de UI en `messages_es.properties`; no cadenas literales en las vistas.

### Estilo
- Formato y convenciones: Google Java Style adaptado (confirmar en ADR) con Spotless o Checkstyle en CI.
- Javadoc en API pública de módulos y en todo cálculo físico. Comentarios internos solo para el porqué, nunca para repetir el qué.

### Git
- Ramas: `main` protegida; `feature/…`, `fix/…`, `docs/…`.
- Commits en **Conventional Commits** en español: `feat(siniestro): alta de siniestro en borrador`.
- PR con descripción: qué, por qué, cómo probarlo, impacto en documentación.
- Nunca subir secretos, volcados de BD ni datos reales. `.env` fuera de Git.

---

## 7. Anti AI slop

Reglas obligatorias para todo lo que produzcas (código, documentación, textos de UI, notas).

**Código**
- No generar código "por si acaso": nada de capas, interfaces o patrones sin un uso concreto presente.
- No comentarios obvios (`// incrementa el contador`). No bloques de comentarios decorativos.
- No `TODO` vacíos ni código muerto. Si algo queda pendiente, abre un issue o apunta en `brain/`.
- No nombres genéricos (`Manager`, `Helper`, `Utils`, `Data`, `Info`, `Handler`) sin un significado de dominio.
- No capturar excepciones para ignorarlas ni devolver `null` para señalar errores.
- No inventar APIs, anotaciones ni propiedades de configuración. Verificar en documentación oficial.
- No pegar fragmentos de versiones antiguas de Spring o Vaadin sin comprobar compatibilidad.
- No duplicar lógica por no buscar la existente.

**Documentación y textos**
- Nada de relleno: sin frases vacías ("en el mundo actual…", "es importante destacar que…"), sin listas de tres adjetivos, sin conclusiones que repiten lo dicho.
- Nada de emojis en documentos, UI, commits ni código.
- Nada de cifras, artículos legales, normas o fórmulas citadas de memoria sin fuente. Si no se puede verificar, se marca como **[por verificar]**.
- Sin texto de ejemplo tipo *lorem ipsum* ni datos ficticios que parezcan reales. Los datos de prueba se identifican claramente como tales.
- Preferir tablas y listas solo cuando la información es realmente tabular o enumerable.

**Interfaz**
- Prohibido: degradados morados/azul-rosa, glassmorphism, sombras exageradas, ilustraciones genéricas de stock, iconos decorativos sin función, animaciones gratuitas, tarjetas idénticas repetidas sin jerarquía, textos tipo "¡Bienvenido de nuevo!" y microcopias simpáticas.
- Tono institucional, directo, en usted o en infinitivo para acciones ("Guardar", "Añadir vehículo").

**Conducta**
- Si falta información, **pregunta**; no rellenes huecos con suposiciones silenciosas.
- Si no sabes algo, dilo. Si un cambio tiene riesgo, dilo antes, no después.
- No reescribas archivos enteros para cambiar tres líneas. No toques lo que no te piden.
- No declares que algo funciona sin haberlo ejecutado o verificado.

---

## 8. Diseño de interfaz

**Carácter:** institucional, sobrio, preciso y legible durante largas sesiones de trabajo. Debe transmitir fiabilidad, no espectáculo. Referencia visual: herramientas profesionales de ámbito público y técnico, no aplicaciones de consumo.

**Base:** Vaadin 25 con tema personalizado sobre el sistema de temas que Vaadin proporcione por defecto (confirmar en ADR cuál se usa). Detalle completo en `docs/07-diseno-ui/`.

### Paleta (propuesta inicial)

| Uso | Color | Valor |
|---|---|---|
| Primario (cabecera, acciones principales) | Azul marino institucional | `#0B2545` |
| Primario hover / activo | Azul medio | `#13315C` |
| Secundario / enlaces | Azul acero | `#1F5F8B` |
| Fondo de aplicación | Gris muy claro | `#F4F6F8` |
| Superficie (tarjetas, formularios) | Blanco | `#FFFFFF` |
| Bordes | Gris azulado | `#D0D7DE` |
| Texto principal | Casi negro | `#1B1F23` |
| Texto secundario | Gris | `#57606A` |
| Aviso / atención | Ámbar | `#B7791F` |
| Error / peligro | Rojo sobrio | `#B42318` |
| Correcto / confirmado | Verde oscuro | `#1E7B4D` |

Los colores de estado nunca son el único indicador: acompañar con texto o icono. Contraste mínimo **WCAG 2.1 AA**. Modo oscuro opcional, en una fase posterior.

### Tipografía
- Interfaz: **Inter** o **Source Sans 3** (fuentes alojadas localmente, sin CDN externo).
- Datos numéricos y mediciones: cifras tabulares (`font-variant-numeric: tabular-nums`); código y referencias: monoespaciada.
- Escala: 14 px base en formularios densos, 16 px en lectura; jerarquía clara con peso, no con color.

### Layout y componentes
- `AppLayout` de Vaadin: barra superior fija con identificación del sistema y usuario; navegación lateral con las secciones principales.
- Rejillas de 8 px, densidad media, esquinas con radio pequeño (4 px), sombras mínimas.
- Pantalla de siniestro con pestañas: Datos, Escenario, Intervinientes, Evidencias, Reconstrucción, Informe.
- Editor de reconstrucción: lienzo central a escala con regla y rejilla; panel lateral de propiedades; línea temporal inferior con control de reproducción.
- Toda cifra física muestra su unidad. Todo cálculo muestra fórmula, parámetros y aviso de carácter orientativo.
- Confirmación explícita en acciones destructivas. Estados de carga, vacío y error siempre diseñados.
- Atajos de teclado en el editor; navegación completa por teclado; etiquetas ARIA.

### Idioma y formatos
Español (es-ES). Fechas `dd/MM/yyyy`, hora 24 h, decimales con coma, zona `Europe/Madrid`.

---

## 9. Seguridad y protección de datos

Se tratan datos personales en un contexto policial. Tratarlo como requisito de primer nivel desde el diseño.

- Marco a analizar y confirmar con el responsable de protección de datos del Ayuntamiento: RGPD, LOPDGDD, tratamiento de datos policiales (Directiva (UE) 2016/680 y su transposición) y Esquema Nacional de Seguridad. **[por verificar con asesoría jurídica]**.
- Minimización: guardar solo los datos personales estrictamente necesarios.
- Autenticación obligatoria; roles mínimos previstos: Agente, Responsable/Instructor, Administrador. Principio de mínimo privilegio.
- Auditoría de accesos y modificaciones sobre siniestros.
- Contraseñas y secretos nunca en el repositorio. Configuración sensible por variables de entorno o gestor de secretos.
- Cifrado en tránsito (TLS) y plan de cifrado en reposo para backups.
- Datos de prueba siempre sintéticos. Prohibido usar datos reales en desarrollo o en `brain/`.
- Protección web estándar: CSRF, cabeceras de seguridad, validación en servidor, consultas parametrizadas.
- Dependencias: Dependabot activado y revisión de vulnerabilidades en CI.

---

## 10. Cómo trabajar con el equipo

1. Leer este archivo y `brain/00-indice.md`.
2. Entender la petición. Si es ambigua, hacer **una** pregunta concreta.
3. Comprobar si existe documentación en `docs/` que afecte. Si el cambio altera el diseño, **actualizar primero la documentación**.
4. Proponer plan breve si la tarea tiene varios pasos.
5. Ejecutar de forma incremental, verificando.
6. Registrar la sesión en `brain/sesiones/` y las lecciones en `brain/lecciones/`.
7. Resumir al usuario: qué cambió, qué queda pendiente, qué riesgos hay.

**Definición de "hecho"** para una funcionalidad (cuando se programe): caso de uso documentado, modelo de datos actualizado, migración Flyway, pruebas automáticas, textos en `messages_es.properties`, accesibilidad revisada, documentación y `brain/` actualizados, CI en verde.

---

## 11. Decisiones pendientes (abrir ADR)

- Paquete raíz y política de nombres (español/inglés).
- Versión exacta de Spring Boot 4.x, Vaadin 25.x y PostgreSQL.
- Uso de PostGIS y sistema de coordenadas (p. ej. ETRS89 / UTM 29N, EPSG:25829, **[por verificar]**).
- Tecnología del lienzo de reconstrucción (Canvas 2D, SVG o librería) y su integración con Vaadin.
- Tema visual de Vaadin (Lumo u otro disponible en la versión 25).
- Autenticación (usuarios locales, LDAP/Active Directory del Ayuntamiento u OIDC).
- Generación de PDF (librería).
- Estrategia de pruebas de UI.
- Despliegue (servidor municipal, nube, on-premise) y copias de seguridad.
- Spring Modulith para verificar límites entre módulos.
