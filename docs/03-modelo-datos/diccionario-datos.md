---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# Diccionario Formal de Datos de RVAT

Este documento define la especificación técnica de cada entidad y atributo del modelo lógico de datos de RVAT, estableciendo tipos de datos lógicos, nulabilidad, unidades físicas de medida y restricciones de integridad.

---

## 1. Entidad `SINIESTRO` (Agregado Raíz)

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 / v7 | Clave primaria única. |
| `referencia_diligencias` | `VARCHAR(50)` | No | — | Formato regex `^[0-9]{4}/[0-9]{3,6}-[A-Z0-9]+$` | Número de diligencias o atestado policial (`RN-001`). Único por año. |
| `fecha_hora_suceso` | `TIMESTAMPTZ` | No | UTC | `<= now()` en el momento de alta | Fecha y hora de ocurrencia del accidente. |
| `estado` | `VARCHAR(20)` | No | — | `BORRADOR`, `EN_ANALISIS`, `CERRADO` | Estado del ciclo de vida del expediente. |
| `localizacion_texto` | `VARCHAR(255)` | No | — | Longitud 5–255 | Ubicación física descriptiva de los hechos. |
| `latitud` | `DECIMAL(9,6)` | Sí | Grados | $[-90.000000, +90.000000]$ | Coordenada geográfica WGS84 / ETRS89. |
| `longitud` | `DECIMAL(9,6)` | Sí | Grados | $[-180.000000, +180.000000]$ | Coordenada geográfica WGS84 / ETRS89. |
| `descripcion_hechos` | `TEXT` | Sí | — | Máx. 4000 caracteres | Síntesis inicial del siniestro. |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Marca temporal de creación del registro. |
| `creado_por_id` | `UUID` | No | — | FK `USUARIO(id)` | Usuario que dio de alta el expediente. |
| `cerrado_en` | `TIMESTAMPTZ` | Sí | UTC | `>= creado_en` | Momento en que el instructor consolida el siniestro. |

---

## 2. Entidad `ESCENARIO`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` (1:1) | Referencia al siniestro. |
| `tipo_via` | `VARCHAR(30)` | Sí | — | `URBANA`, `TRAVESIA`, `INTERURBANA`, `GLORIETA` | Clasificación de la vía. Opcional: no se exige clasificar el tipo de vía (decisión 2026-11-04). |
| `configuracion_traza`| `VARCHAR(30)` | No | — | `RECTA`, `CURVA`, `INTERSECCION_T`, `CRUCE_4_VIAS`, `ROTONDA`, `INCORPORACION` | Geometría básica del tramo. La geometría real se dibuja libremente en el lienzo. |
| `anchura_calzada_m` | `DECIMAL(5,2)` | No | Metros | $> 0.0$ y $\le 60.0$ | Anchura total pavimentada para circulación. |
| `numero_carriles` | `INT` | No | — | $\ge 1$ y $\le 12$ | Total de carriles habilitados. |
| `estado_firme` | `VARCHAR(30)` | No | — | `SECO`, `HUMEDO`, `MOJADO`, `ENCHARCADO`, `HIELO_NIEVE`, `GRAVILLA` | Estado del pavimento en el momento del suceso. |
| `tipo_superficie` | `VARCHAR(30)` | No | — | `ASFALTO`, `HORMIGON`, `ADOQUIN`, `TIERRA` | Material constructivo de la calzada. |
| `limite_velocidad_kmh`| `INT` | No | km/h | $\ge 10$ y $\le 150$ | Velocidad máxima permitida en la vía. |
| `meteorologia` | `VARCHAR(30)` | No | — | `DESPEJADO`, `LLUVIA_DEBIL`, `LLUVIA_FUERTE`, `NIEBLA` | Condiciones atmosféricas registradas. |
| `iluminacion` | `VARCHAR(30)` | No | — | `LUZ_NATURAL_PLENA`, `CREPUSCULO`, `NOCHE_ILUMINADA`, `NOCHE_SIN_ALUMBRADO` | Grado de iluminación y visibilidad. |

---

## 3. Entidad `PUNTO_REFERENCIA`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` | Siniestro propietario. |
| `codigo_pr` | `VARCHAR(20)` | No | — | e.g. `PR-01`, `PR-02` | Identificador visual en el croquis. |
| `descripcion` | `VARCHAR(255)` | No | — | e.g. "Farola alumbrado nº 14" | Elemento físico inmutable en la vía (`RN-003`). |
| `coord_x_m` | `DECIMAL(7,2)` | No | Metros | Finito | Coordenada $X$ local en el lienzo. |
| `coord_y_m` | `DECIMAL(7,2)` | No | Metros | Finito | Coordenada $Y$ local en el lienzo. |

---

## 4. Entidad `VEHICULO`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` | Siniestro propietario. |
| `codigo_escena` | `VARCHAR(10)` | No | — | e.g. `V1`, `V2` | Código identificativo en el croquis. |
| `categoria` | `VARCHAR(30)` | No | — | `TURISMO`, `MOTOCICLETA`, `CICLOMOTOR`, `FURGONETA`, `CAMION`, `AUTOBUS`, `VMP`, `BICICLETA` | Tipo vehicular. |
| `marca_modelo` | `VARCHAR(100)` | No | — | Texto | Marca y denominación comercial. |
| `matricula` | `VARCHAR(20)` | Sí | — | Texto | Matrícula o identificación de registro. |
| `longitud_m` | `DECIMAL(4,2)` | No | Metros | $> 0.50$ y $\le 25.00$ | Longitud total a escala para el croquis. |
| `anchura_m` | `DECIMAL(4,2)` | No | Metros | $> 0.30$ y $\le 3.50$ | Anchura total a escala sin retrovisores. |
| `masa_kg` | `DECIMAL(7,1)` | Sí | Kilogramos | $> 10.0$ y $\le 60000.0$ | Masa estimada en servicio. |
| `color_hex` | `VARCHAR(7)` | No | — | Regex `^#[0-9A-Fa-f]{6}$` | Color de representación gráfica. |

---

## 5. Entidad `PERSONA`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` | Siniestro propietario. |
| `vehiculo_id` | `UUID` | Sí | — | FK `VEHICULO(id)` | Vehículo ocupado (si procede). |
| `rol` | `VARCHAR(20)` | No | — | `CONDUCTOR`, `OCUPANTE`, `PEATON`, `CICLISTA` | Función en el evento vial. |
| `identificador_pseudonimizado` | `VARCHAR(100)` | No | — | e.g. "Iniciales M.P.V." | Identificador con datos mínimos (`RN-007`). |
| `gravedad_lesion` | `VARCHAR(20)` | No | — | `ILESO`, `LEVE`, `GRAVE`, `FALLECIDO` | Clasificación lesiva objetiva. |
| `resultado_alcoholemia` | `VARCHAR(25)` | Sí | — | `NEGATIVO`, `POSITIVO`, `NEGATIVA_A_SOMETERSE`, `NO_PRACTICADA` | Resultado indiciario de pruebas. |

---

## 6. Entidad `EVIDENCIA`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` | Siniestro propietario. |
| `punto_referencia_id` | `UUID` | No | — | FK `PUNTO_REFERENCIA(id)` | Punto fijo de acotación obligatoria (`RN-003`). |
| `vehiculo_id` | `UUID` | Sí | — | FK `VEHICULO(id)` | Vehículo que la causó (si procede). |
| `codigo_evidencia` | `VARCHAR(15)` | No | — | e.g. `E-01`, `HF-01` | Código visual de la evidencia. |
| `tipo_evidencia` | `VARCHAR(30)` | No | — | `HUELLA_FRENADA`, `HUELLA_DERRAPE`, `SURCO_CALZADA`, `RESTOS_DISPERSION`, `POSICION_FINAL_VEHICULO`, `PUNTO_IMPACTO` | Naturaleza material de la prueba. |
| `descripcion` | `VARCHAR(500)` | No | — | Texto | Descripción cualitativa. |
| `distancia_x_m` | `DECIMAL(7,2)` | No | Metros | Cota respecto al PR | Cota métrica longitudinal. |
| `distancia_y_m` | `DECIMAL(7,2)` | No | Metros | Cota respecto al PR | Cota métrica transversal. |
| `longitud_m` | `DECIMAL(6,2)` | Sí | Metros | $> 0.10$ | Obligatoria si es huella. Alimenta `CU-008`. |
| `anchura_m` | `DECIMAL(5,2)` | Sí | Metros | $> 0.01$ | Anchura o dispersión de la marca. |

---

## 7. Entidad `HIPOTESIS`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `siniestro_id` | `UUID` | No | — | FK `SINIESTRO(id)` | Siniestro propietario. |
| `nombre` | `VARCHAR(100)` | No | — | e.g. "Hipótesis A - Huellas" | Título descriptivo de la hipótesis (`RN-006`). |
| `descripcion` | `TEXT` | Sí | — | Texto explicativo | Justificación técnica de la hipótesis. |
| `es_principal` | `BOOLEAN` | No | — | `true` / `false` | Determina cuál se maqueta en el cuerpo del informe. |
| `creada_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Marca temporal de creación. |

---

## 8. Entidad `TRAYECTORIA` y `PUNTO_TRAYECTORIA`

### Tabla `TRAYECTORIA`
| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `hipotesis_id` | `UUID` | No | — | FK `HIPOTESIS(id)` | Hipótesis a la que pertenece. |
| `vehiculo_id` | `UUID` | No | — | FK `VEHICULO(id)` | Vehículo que describe la trayectoria. |
| `color_traza_hex` | `VARCHAR(7)` | No | — | Regex `^#[0-9A-Fa-f]{6}$` | Color del rastro en la animación. |

### Tabla `PUNTO_TRAYECTORIA`
| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `trayectoria_id` | `UUID` | No | — | FK `TRAYECTORIA(id)` | Trayectoria contenedora. |
| `tiempo_segundos` | `DECIMAL(6,3)` | No | Segundos | $t_{i+1} > t_i$ (`RN-005`) | Instante de tiempo del punto clave. |
| `pos_x_m` | `DECIMAL(7,2)` | No | Metros | Finito | Coordenada $X$ en el lienzo cenital. |
| `pos_y_m` | `DECIMAL(7,2)` | No | Metros | Finito | Coordenada $Y$ en el lienzo cenital. |
| `rumbo_grados` | `DECIMAL(5,1)` | No | Grados | $[0.0, 360.0)$ | Ángulo de orientación de la carrocería. |
| `velocidad_kmh` | `DECIMAL(5,1)` | No | km/h | $\ge 0.0$ | Velocidad estimada en dicho instante. |
| `orden_secuencia` | `INT` | No | — | $\ge 0$ | Posición ordinal en la serie temporal. |

---

## 9. Entidad `CALCULO`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `hipotesis_id` | `UUID` | No | — | FK `HIPOTESIS(id)` | Hipótesis que justifica el cálculo. |
| `evidencia_id` | `UUID` | Sí | — | FK `EVIDENCIA(id)` | Huella de frenada que alimenta el cálculo. |
| `tipo_calculo` | `VARCHAR(30)` | No | — | `VELOCIDAD_HUELLA_FRENADA`, `DISTANCIA_DETENCION` | Modelo cinemático aplicado. |
| `velocidad_estimada_kmh`| `DECIMAL(5,1)`| No | km/h | $> 0.0$ | Valor nominal estimado. |
| `incertidumbre_min_kmh` | `DECIMAL(5,1)`| No | km/h | $\le \text{velocidad}$ | Límite inferior del rango de velocidad. |
| `incertidumbre_max_kmh` | `DECIMAL(5,1)`| No | km/h | $\ge \text{velocidad}$ | Límite superior del rango de velocidad. |
| `coeficiente_mu` | `DECIMAL(3,2)` | No | Adimensional | $\mu \in [0.05, 1.20]$ (`RN-008`)| Coeficiente de rozamiento adoptado. |
| `pendiente_porcentaje` | `DECIMAL(4,1)` | No | % | $[-25.0, +25.0]$ | Inclinación de la vía. |
| `eficacia_frenada` | `DECIMAL(3,2)` | No | Adimensional | $(0.00, 1.00]$ | Rendimiento de frenada del vehículo. |
| `formula_aplicada` | `VARCHAR(255)`| No | — | Expresión matemática | Texto explícito de la fórmula física. |
| `fuente_bibliografica` | `VARCHAR(255)`| No | — | Cita bibliográfica | Justificación del coeficiente según `RN-008`. |
| `aviso_orientativo` | `TEXT` | No | — | Texto legal inalterable | Cláusula preceptiva `RN-004`. |
| `calculado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Timestamp del cálculo. |

---

## 10. Entidad `REGISTRO_AUDITORIA`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `momento_utc` | `TIMESTAMPTZ` | No | UTC | `= now()` | Marca temporal inmutable del suceso. |
| `usuario_id` | `UUID` | No | — | FK `USUARIO(id)` | Usuario actuante. |
| `nombre_usuario` | `VARCHAR(50)` | No | — | Texto | Apodo del usuario actuante en el momento del evento (copia inmutable). Sustituye a `nip_placa`, que ya no existe para todos los usuarios. |
| `tipo_accion` | `VARCHAR(40)` | No | — | `CREAR_SINIESTRO`, `MODIFICAR_ESCENARIO`, `CALCULAR_VELOCIDAD`, etc. | Clasificación del evento (`RS-003`). |
| `entidad_nombre` | `VARCHAR(50)` | No | — | e.g. `Siniestro`, `Calculo` | Tabla afectada. |
| `entidad_id` | `UUID` | Sí | — | UUID | Identificador del registro modificado. |
| `detalles_json` | `TEXT` | Sí | — | JSON válido | Parámetros o estado anterior/posterior. |
| `direccion_ip` | `VARCHAR(45)` | No | — | IPv4 o IPv6 | Dirección IP de origen. |

---

## 11. Entidad `USUARIO`

Sustituye a la definición anterior (con `nip_placa`, correo institucional y roles Agente/Instructor/Administrador). El registro es abierto (`RF-015`).

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `nombre_usuario` | `VARCHAR(50)` | No | — | Único (`RN-010`). Formato y sensibilidad a mayúsculas **[por definir]** | Apodo. Sirve para iniciar sesión (`RF-017`). |
| `email` | `VARCHAR(254)` | No | — | Formato de correo válido. Único (`RN-010`) | Correo asociado a la cuenta. Sirve para iniciar sesión y recibir enlaces. |
| `password_hash` | `VARCHAR(100)` | No | — | Hash BCrypt (`RS-007`) | Credencial. Nunca se devuelve ni se registra. |
| `rol` | `VARCHAR(20)` | No | — | `REGISTRADO`, `ADMINISTRADOR` | Perfil de la cuenta. El perfil sin cuenta no tiene registro. Subroles Agente/Instructor: pendiente (Q4). |
| `estado_cuenta` | `VARCHAR(25)` | No | — | `PENDIENTE_VERIFICACION`, `ACTIVA`, `SUSPENDIDA` | Estado de la cuenta (`RN-009`). |
| `correo_verificado_en` | `TIMESTAMPTZ` | Sí | UTC | Nulo hasta verificar | Momento de la verificación del correo. |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Alta de la cuenta. |
| `ultimo_acceso` | `TIMESTAMPTZ` | Sí | UTC | — | Último inicio de sesión. |

---

## 12. Entidad `TOKEN_CUENTA`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `usuario_id` | `UUID` | No | — | FK `USUARIO(id)` | Cuenta destinataria. |
| `tipo` | `VARCHAR(30)` | No | — | `VERIFICACION_CORREO`, `RECUPERACION_PASSWORD` | Finalidad del enlace. |
| `token_hash` | `VARCHAR(64)` | No | — | Hash del token | Solo se guarda el hash (`RS-008`). |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Emisión. |
| `caduca_en` | `TIMESTAMPTZ` | No | UTC | `> creado_en`. Plazo **[por definir]** | Caducidad. |
| `usado_en` | `TIMESTAMPTZ` | Sí | UTC | Nulo hasta usarlo | Uso único del enlace. |

---

## 13. Entidad `SESION_PERSISTENTE`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `usuario_id` | `UUID` | No | — | FK `USUARIO(id)` | Propietario de la sesión. |
| `token_hash` | `VARCHAR(64)` | No | — | Hash del token | Solo se guarda el hash (`RS-009`). |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Creación al marcar «Recordarme». |
| `caduca_en` | `TIMESTAMPTZ` | No | UTC | Plazo **[por definir]** | Caducidad. |
| `ultimo_uso_en` | `TIMESTAMPTZ` | Sí | UTC | — | Último uso. |
| `revocada_en` | `TIMESTAMPTZ` | Sí | UTC | — | Revocación (cierre de sesión, cambio de contraseña, suspensión). |

---

## 14. Entidad `PROYECTO`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `propietario_id` | `UUID` | No | — | FK `USUARIO(id)` | Propietario (`RN-011`). |
| `nombre` | `VARCHAR(150)` | No | — | Texto | Nombre del proyecto. |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Creación. |
| `actualizado_en` | `TIMESTAMPTZ` | No | UTC | `>= creado_en` | Última modificación. |

---

## 15. Entidad `CROQUIS`

| Atributo | Tipo Lógico | Nulo | Unidad | Valores Permitidos / Restricciones | Descripción |
|---|---|---|---|---|---|
| `id` | `UUID` | No | — | Generado v4 | Clave primaria. |
| `propietario_id` | `UUID` | No | — | FK `USUARIO(id)` | Propietario (`RN-011`). |
| `proyecto_id` | `UUID` | Sí | — | FK `PROYECTO(id)`, mismo propietario | Nulo si es un croquis individual. |
| `titulo` | `VARCHAR(150)` | Sí | — | Texto | Nombre para listarlo en «Mis trabajos». Valor por defecto **[por definir]**. |
| `escala_nominal` | `INT` | No | — | e.g. 50, 100, 200 (1:N) | Escala de visualización y exportación. |
| `version_esquema` | `INT` | No | — | $\ge 1$ | Versión de la estructura del contenido, para reconstruir croquis antiguos. |
| `expediente_referencia` | `VARCHAR(50)` | Sí | — | Texto libre, sin formato obligatorio | Número de expediente o referencia (`RN-013`). |
| `fecha_accidente` | `DATE` | Sí | — | Texto libre sin restricciones de `SINIESTRO` | Fecha del accidente. |
| `lugar` | `VARCHAR(255)` | Sí | — | Texto | Lugar del accidente. |
| `observaciones` | `TEXT` | Sí | — | Máx. 4000 caracteres | Descripción u observaciones. |
| `creado_en` | `TIMESTAMPTZ` | No | UTC | `= now()` | Creación. |
| `actualizado_en` | `TIMESTAMPTZ` | No | UTC | `>= creado_en` | Última modificación. |

> [!NOTE]
> Los elementos del croquis (vías, vehículos, personas, señales, indicios, trayectorias, cotas, anotaciones, capas) se modelarán en el diseño detallado del editor (fase 9). Hasta entonces, el contenido estructurado del croquis no figura en este diccionario.
