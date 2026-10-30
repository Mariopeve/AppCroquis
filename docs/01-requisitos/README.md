---
estado: borrador
version: 1.0
actualizado: 2026-10-30
responsable: Lead Software Architect & Technical Documentation Lead
---

# 01 — Catálogo Formal de Requisitos del Sistema RVAT

Este documento formaliza los requisitos funcionales, requisitos no funcionales, reglas de negocio y requisitos de seguridad de RVAT. Todos los requisitos disponen de identificadores estables y trazabilidad directa hacia casos de uso, contratos de operación y pruebas de aceptación.

> [!NOTE]
> De acuerdo con la gobernanza del proyecto, los requisitos aquí descritos se encuentran en estado **Propuesto** hasta su validación formal definitiva con los instructores de atestados de la Policía Local de Puerto Real y el DPO municipal.

---

## 1. Requisitos Funcionales (RF)

| ID | Nombre | Descripción | Justificación | Prioridad | Caso de Uso | Estado |
|---|---|---|---|---|---|---|
| **RF-001** | Gestión de Expediente de Siniestro | El sistema debe permitir crear, consultar, modificar y cerrar expedientes de siniestros, asociándolos a un número único de diligencias/atestado, fecha-hora del suceso y ubicación geográfica. | Constituye el agregado raíz y expediente administrativo sobre el que gravitan todas las actuaciones policiales. | Alta | CU-001 | Propuesto |
| **RF-002** | Registro de Escenario Vial y Entorno | El sistema debe registrar las características de la vía (tipo, trazado, número de carriles, anchura), estado del firme (seco, mojado, deslizante), señalización presente, meteorología, iluminación natural/artificial y visibilidad. | Las condiciones del entorno determinan la visibilidad de los conductores y los coeficientes físicos de adherencia de la calzada. | Alta | CU-002 | Propuesto |
| **RF-003** | Registro de Vehículos Intervinientes | El sistema debe permitir registrar los vehículos implicados, incluyendo tipo (turismo, motocicleta, furgoneta, autobús, VMP, bicicleta), marca, modelo, dimensiones métricas (longitud y anchura a escala) y masa estimada en kilogramos. | Las dimensiones métricas y el tipo de vehículo son imprescindibles para el dibujo cenital a escala y la animación de trayectorias. | Alta | CU-003 | Propuesto |
| **RF-004** | Registro de Personas Intervinientes | El sistema debe registrar a las personas implicadas asociadas o no a vehículos (conductor, pasajero, peatón, ciclista), registrando únicamente datos mínimos necesarios y admitiendo identificadores pseudonimizados. | Obligación procesal del atestado policial sujeta al principio de minimización del RGPD / Directiva (UE) 2016/680. | Alta | CU-003 | Propuesto |
| **RF-005** | Registro de Evidencias Físicas y Mediciones | El sistema debe permitir registrar evidencias físicas de campo (huellas de frenada, derrape, arrastre, restos desprendidos, manchas de fluidos, posiciones finales de inmovilización y puntos probables de impacto), requiriendo obligatoriamente al menos una cota métrica referida a un punto singular fijo. | La veracidad técnica del croquis depende de la triangulación métrica respecto a elementos inmutables del terreno (farolas, hitos, esquinas). | Alta | CU-004 | Propuesto |
| **RF-006** | Gestión de Archivos Adjuntos Fotográficos | El sistema debe admitir la subida y vinculación de archivos fotográficos y documentales tanto a nivel general del siniestro como asociados específicamente a evidencias físicas concretas. | Soporte probatorio gráfico indispensable para contrastar las cotas y daños físicos con las fotografías del lugar. | Media | CU-004 | Propuesto |
| **RF-007** | Lienzo Cenital 2D a Escala | El sistema debe proporcionar un editor gráfico interactivo en vista en planta (cenital) con rejilla métrica configurable, reglas de escala, soporte de capas, posicionamiento y rotación angular precisa de vehículos y marcas. | Permite a los agentes componer croquis técnicos visuales con precisión métrica en sustitución de herramientas de dibujo artístico. | Alta | CU-005 | Propuesto |
| **RF-008** | Línea Temporal y Trayectorias Cinemáticas | El sistema debe permitir definir la secuencia temporal ($t_0, t_1, \dots, t_n$) de posiciones, orientaciones y velocidades de cada vehículo antes, durante y después del conflicto, permitiendo la reproducción animada fluida con control de pausa, rebobinado y velocidad de reproducción. | Facilita la comprensión espacial y temporal de la dinámica del accidente y la visibilidad mutua de los conductores. | Alta | CU-006 | Propuesto |
| **RF-009** | Gestión de Hipótesis Técnicas Múltiples | El sistema debe permitir crear y mantener múltiples versiones o hipótesis técnicas de reconstrucción dentro de un mismo siniestro (e.g., "Hipótesis A - Conforme a versión Conductor 1" vs. "Hipótesis B - Conforme a huellas físicas"), permitiendo compararlas. | Facilita el análisis objetivo cuando existen versiones contradictorias de las partes o dudas sobre la fase previa al impacto. | Media | CU-007 | Propuesto |
| **RF-010** | Cálculo Cinemático Orientativo de Velocidad | El sistema debe calcular la velocidad mínima estimada previa a la frenada a partir de la longitud medida de la huella, el coeficiente de rozamiento ($\mu$) del firme y la pendiente de la vía, mostrando obligatoriamente en pantalla la fórmula física, los parámetros y la advertencia de valor orientativo. | Proporciona una estimación científica inmediata y verificable para el atestado, evitando errores de cálculo manual. | Media | CU-008 | Propuesto |
| **RF-011** | Generación y Exportación de Informe PDF | El sistema debe generar un documento PDF formal con diseño institucional de la Policía Local de Puerto Real, incorporando datos del expediente, croquis cenital a escala, tabla de evidencias métricas, hipótesis cinemática y cláusula preceptiva de limitación pericial. | El informe exportado es la pieza documental entregable al juzgado, fiscalía o compañías aseguradoras. | Alta | CU-009 | Propuesto |
| **RF-012** | Control de Accesos y Gestión de Usuarios | El sistema debe autenticar a los usuarios del cuerpo policial y autorizar sus operaciones en función de roles predefinidos (Agente, Instructor/Responsable, Administrador). | Salvaguardar la confidencialidad de las diligencias y cumplir el principio de mínimo privilegio. | Alta | CU-010 | Propuesto |
| **RF-013** | Registro Inmutable de Auditoría | El sistema debe registrar de forma automática e inalterable cada acción de creación, consulta, modificación, exportación o cambio de estado sobre cualquier siniestro, identificando usuario, timestamp UTC, entidad y naturaleza del cambio. | Garantía de cadena de custodia digital y cumplimiento de la normativa de seguridad de la información policial. | Alta | CU-011 | Propuesto |

---

## 2. Requisitos No Funcionales (RNF)

| ID | Categoría | Criterio de Aceptación / Métrica | Prioridad | Estado |
|---|---|---|---|---|
| **RNF-001** | Accesibilidad y Ergonomía | Las vistas de gestión administrativa y formularios deben cumplir las pautas de accesibilidad **WCAG 2.1 nivel AA**. Toda la aplicación debe ser completamente operable mediante teclado. | Alta | Propuesto |
| **RNF-002** | Rendimiento del Lienzo Gráfico | El lienzo 2D debe mantener una tasa mínima de refresco de **50 FPS** durante la animación temporal en equipos de oficina estándar con escenas de hasta 5 vehículos, 20 evidencias y 50 puntos de trayectoria simultáneos. | Alta | Propuesto |
| **RNF-003** | Localización y Formatos | Interfaz íntegramente en español (`es-ES`). Presentación horaria en formato 24 horas y zona `Europe/Madrid`. Formato de fecha `dd/MM/yyyy`. Separador decimal coma (`,`). Unidades físicas obligatorias en Sistema Internacional (metros, km/h, grados sexagesimales, kilogramos). | Alta | Propuesto |
| **RNF-004** | Integridad y Transacciones | Toda operación de escritura que afecte al expediente, evidencias o hipótesis debe ejecutarse bajo límites transaccionales ACID estrictos. Nunca deben quedar siniestros huérfanos o trayectorias sin vehículo asociado. | Alta | Propuesto |
| **RNF-005** | Arquitectura y Modularidad | El sistema debe estructurarse como un monolito modular con paquetes por funcionalidad (`siniestro`, `escenario`, `interviniente`, `evidencia`, `reconstruccion`, `informe`, `usuario`, `auditoria`). Ninguna vista Vaadin contendrá lógica de negocio. | Alta | Propuesto |
| **RNF-006** | Mantenibilidad y Calidad | Coberura mínima de pruebas unitarias sobre módulos de dominio y cálculo cinemático de al menos el **85%**. Análisis estático sin vulnerabilidades graves ni violaciones de arquitectura en CI. | Alta | Propuesto |
| **RNF-007** | Disponibilidad y Despliegue | Diseñado para despliegue on-premise en infraestructura municipal o contenedor Linux Docker, requiriendo únicamente Java 21 LTS y PostgreSQL 16+. | Media | Propuesto |
| **RNF-008** | Respaldo y Recuperación | El sistema debe admitir copias de seguridad consistentes en caliente (base de datos relacional y almacén de ficheros adjuntos) con un Objetivo de Punto de Recuperación (RPO) $\le 24$ horas. | Media | Propuesto |

---

## 3. Reglas de Negocio (RN)

| ID | Nombre de la Regla | Definición Normativa / Operativa |
|---|---|---|
| **RN-001** | Unicidad del Expediente Policial | No pueden existir dos siniestros activos con el mismo número de referencia a diligencias/atestado en el mismo año judicial. |
| **RN-002** | Inmutabilidad de Siniestros Cerrados | Una vez que un expediente pasa al estado `Cerrado`, ninguna entidad dependiente (evidencias, hipótesis, vehículos, croquis) puede ser modificada o eliminada. Solo un usuario con rol `Administrador` o `Instructor Jefe` puede autorizar su reapertura fundamentada, generando registro de auditoría específico. |
| **RN-003** | Obligatoriedad del Punto de Referencia Fijo | Ninguna evidencia métrica (huella, cota de vehículo, resto) puede registrarse en el sistema con distancia sin haber seleccionado o definido un punto de referencia físico identificable en el terreno (e.g., "Arqueta C/ Real nº 14", "Bordillo vértice N"). |
| **RN-004** | Leyenda Legal Preceptiva de Estimación | Todo informe exportado o pantalla de cálculo cinemático debe estampar de forma no eliminable la cláusula: *"Los cálculos de velocidad y distancias son estimaciones cinemáticas orientativas basadas en modelos físicos simplificados y no constituyen por sí mismos un peritaje judicial vinculante"*. |
| **RN-005** | Coherencia Temporal de Trayectorias | En una hipótesis de reconstrucción, los instantes de tiempo ($t$) asociados a los puntos de trayectoria de un mismo vehículo deben ser monótonamente crecientes ($t_{i+1} > t_i$). La velocidad calculada entre dos puntos consecutivos debe ser físicamente verosímil para el tipo de vehículo. |
| **RN-006** | Independencia de Hipótesis | La modificación de los parámetros, puntos temporales o croquis de una hipótesis (e.g., Hipótesis A) no debe alterar los datos ni la geometría de las restantes hipótesis (e.g., Hipótesis B) existentes en el siniestro. |
| **RN-007** | Minimización de Datos de Ocupantes y Conductores | En cumplimiento de la normativa de protección de datos policiales, no se registrarán categorías especiales de datos de salud salvo la clasificación básica objetiva del atestado ("Ileso", "Herido Leve", "Herido Grave", "Fallecido"). |
| **RN-008** | Trazabilidad del Coeficiente de Fricción | Todo cálculo de velocidad por huella de frenada debe explicitar el valor numérico adoptado para el coeficiente de rozamiento ($\mu$), el tipo de firme que lo justifica y la fuente bibliográfica o empírica de procedencia. |

---

## 4. Requisitos de Seguridad y Protección de Datos (RS)

| ID | Nombre | Descripción Técnica |
|---|---|---|
| **RS-001** | Control de Acceso Basado en Roles (RBAC) | Aplicación estricta de perfiles: `Agente` (alta y edición de siniestros propios en borrador), `Instructor` (reconstrucción, análisis, cálculo, cierre y emisión de informe), `Administrador` (gestión de usuarios, auditoría del sistema). |
| **RS-002** | Cifrado en Tránsito y Reposo | Comunicaciones obligatorias bajo HTTPS con TLS 1.3. Cifrado de ficheros adjuntos y backups en reposo según estándares del Esquema Nacional de Seguridad (ENS). |
| **RS-003** | Auditoría Inmutable sin Borrado Lógico | Los registros de la tabla `REGISTRO_AUDITORIA` no podrán ser modificados ni borrados por ningún usuario de la aplicación, incluido el Administrador, mediante la aplicación. |
| **RS-004** | Protección contra Inyección y Vulnerabilidades Web | Validación de todas las entradas en servidor, uso obligatorio de consultas parametrizadas en persistencia, protección activa contra CSRF en Vaadin Flow y cabeceras de seguridad HTTP (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`). |
| **RS-005** | Aislamiento de Datos de Prueba | Queda terminantemente prohibido utilizar atestados reales, nombres de ciudadanos o matrículas reales en entornos de desarrollo, pruebas unitarias o documentación. Todos los datos de prueba serán sintéticos. |
| **RS-006** | Principio de Menor Privilegio en Base de Datos | El usuario de la aplicación en PostgreSQL únicamente dispondrá de permisos DML (`SELECT`, `INSERT`, `UPDATE`) sobre las tablas operativas; las operaciones DDL quedan reservadas al proceso de migraciones Flyway en el arranque. |
