---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 03 — Modelo Lógico de Datos del Sistema RVAT

## 1. Visión General y Principios de Modelado

El modelo de datos de RVAT está diseñado para soportar la reconstrucción espacial, temporal y documental de siniestros viales. Sigue los principios del **Diseño Guiado por el Dominio (DDD)** para definir límites de agregados, entidades y objetos de valor:

1. **Estructura sobre Gráficos:** Los datos de vehículos, cotas métricas, evidencias y trayectorias se almacenan de manera relacional y estructurada. El lienzo 2D es una vista renderizada de estos datos; la geometría gráfica nunca es la única representación persistida.
2. **Inmutabilidad y Ciclo de Vida:** La entidad raíz `Siniestro` controla el estado de todo el agregado. Una vez en estado `Cerrado`, todas las entidades dependientes quedan protegidas contra modificaciones destructivas (`RN-002`).
3. **Unidades Explícitas:** Todo atributo que mida una magnitud física incorpora su unidad en el nombre del campo o en el tipo tipado (e.g. `longitud_metros`, `velocidad_kmh`, `rumbo_grados`, `masa_kg`).

---

## 2. Diagrama Lógico de Entidad-Relación (Mermaid ERD)

```mermaid
erDiagram
    USUARIO ||--o{ SINIESTRO : "crea / instruye"
    USUARIO ||--o{ REGISTRO_AUDITORIA : "origina"
    USUARIO ||--o{ TOKEN_CUENTA : "recibe"
    USUARIO ||--o{ SESION_PERSISTENTE : "mantiene"
    USUARIO ||--o{ PROYECTO : "es propietario"
    USUARIO ||--o{ CROQUIS : "es propietario"
    PROYECTO |o--o{ CROQUIS : "agrupa (0..N)"
    
    SINIESTRO ||--|| ESCENARIO : "posee (1:1)"
    SINIESTRO ||--o{ VEHICULO : "involucra (1:N)"
    SINIESTRO ||--o{ PERSONA : "involucra (1:N)"
    SINIESTRO ||--o{ PUNTO_REFERENCIA : "define (1:N)"
    SINIESTRO ||--o{ EVIDENCIA : "registra (1:N)"
    SINIESTRO ||--o{ HIPOTESIS : "evalua (1:N)"
    SINIESTRO ||--o{ INFORME : "emite (1:N)"
    
    VEHICULO ||--o{ PERSONA : "transporta (0..1:N)"
    VEHICULO ||--o{ TRAYECTORIA : "sigue (1:N)"
    
    PUNTO_REFERENCIA ||--o{ EVIDENCIA : "acota (1:N)"
    EVIDENCIA ||--o{ ADJUNTO : "documenta (0..1:N)"
    SINIESTRO ||--o{ ADJUNTO : "adjunta (1:N)"
    
    HIPOTESIS ||--o{ TRAYECTORIA : "contiene (1:N)"
    HIPOTESIS ||--o{ CALCULO : "justifica (0..N)"
    EVIDENCIA ||--o{ CALCULO : "alimenta (0..1:N)"
    
    TRAYECTORIA ||--|{ PUNTO_TRAYECTORIA : "compone ordenado (2..N)"

    SINIESTRO {
        uuid id PK
        string referencia_diligencias UK
        timestamptz fecha_hora_suceso
        string estado
        string localizacion_texto
        decimal latitud
        decimal longitud
        timestamptz creado_en
        timestamptz cerrado_en
    }

    ESCENARIO {
        uuid id PK
        uuid siniestro_id FK
        string tipo_via
        string configuracion_traza
        decimal anchura_calzada_m
        int numero_carriles
        string estado_firme
        string tipo_superficie
        int limite_velocidad_kmh
        string meteorologia
        string iluminacion
    }

    PUNTO_REFERENCIA {
        uuid id PK
        uuid siniestro_id FK
        string codigo_pr
        string descripcion
        decimal coord_x_m
        decimal coord_y_m
    }

    VEHICULO {
        uuid id PK
        uuid siniestro_id FK
        string codigo_escena
        string categoria
        string marca_modelo
        string matricula
        decimal longitud_m
        decimal anchura_m
        decimal masa_kg
        string color_hex
    }

    PERSONA {
        uuid id PK
        uuid siniestro_id FK
        uuid vehiculo_id FK
        string rol
        string identificador_pseudonimizado
        string gravedad_lesion
        string resultado_alcoholemia
    }

    EVIDENCIA {
        uuid id PK
        uuid siniestro_id FK
        uuid punto_referencia_id FK
        uuid vehiculo_id FK
        string codigo_evidencia
        string tipo_evidencia
        string descripcion
        decimal distancia_x_m
        decimal distancia_y_m
        decimal longitud_m
        decimal anchura_m
    }

    HIPOTESIS {
        uuid id PK
        uuid siniestro_id FK
        string nombre
        string descripcion
        boolean es_principal
        timestamptz creada_en
    }

    TRAYECTORIA {
        uuid id PK
        uuid hipotesis_id FK
        uuid vehiculo_id FK
        string color_traza_hex
    }

    PUNTO_TRAYECTORIA {
        uuid id PK
        uuid trayectoria_id FK
        decimal tiempo_segundos
        decimal pos_x_m
        decimal pos_y_m
        decimal rumbo_grados
        decimal velocidad_kmh
        int orden_secuencia
    }

    CALCULO {
        uuid id PK
        uuid hipotesis_id FK
        uuid evidencia_id FK
        string tipo_calculo
        decimal velocidad_estimada_kmh
        decimal incertidumbre_min_kmh
        decimal incertidumbre_max_kmh
        decimal coeficiente_mu
        decimal pendiente_porcentaje
        decimal eficacia_frenada
        string formula_aplicada
        string fuente_bibliografica
        string aviso_orientativo
        timestamptz calculado_en
    }

    ADJUNTO {
        uuid id PK
        uuid siniestro_id FK
        uuid evidencia_id FK
        string nombre_fichero
        string tipo_mime
        bigint tamano_bytes
        string ruta_almacenamiento
        string hash_sha256
        timestamptz subido_en
    }

    INFORME {
        uuid id PK
        uuid siniestro_id FK
        uuid hipotesis_id FK
        int version_secuencial
        string nombre_fichero
        string hash_sha256
        timestamptz generado_en
        uuid generado_por_usuario_id FK
    }

    USUARIO {
        uuid id PK
        string nombre_usuario UK
        string email UK
        string password_hash
        string rol
        string estado_cuenta
        timestamptz correo_verificado_en
        timestamptz creado_en
        timestamptz ultimo_acceso
    }

    TOKEN_CUENTA {
        uuid id PK
        uuid usuario_id FK
        string tipo
        string token_hash
        timestamptz creado_en
        timestamptz caduca_en
        timestamptz usado_en
    }

    SESION_PERSISTENTE {
        uuid id PK
        uuid usuario_id FK
        string token_hash
        timestamptz creado_en
        timestamptz caduca_en
        timestamptz ultimo_uso_en
        timestamptz revocada_en
    }

    PROYECTO {
        uuid id PK
        uuid propietario_id FK
        string nombre
        timestamptz creado_en
        timestamptz actualizado_en
    }

    CROQUIS {
        uuid id PK
        uuid propietario_id FK
        uuid proyecto_id FK "nulo = croquis individual"
        string titulo
        int escala_nominal
        int version_esquema
        string expediente_referencia "opcional"
        date fecha_accidente "opcional"
        string lugar "opcional"
        string observaciones "opcional"
        timestamptz creado_en
        timestamptz actualizado_en
    }

    REGISTRO_AUDITORIA {
        uuid id PK
        timestamptz momento_utc
        uuid usuario_id FK
        string nombre_usuario
        string tipo_accion
        string entidad_nombre
        uuid entidad_id
        string detalles_json
        string direccion_ip
    }
```

---

## 3. Límites de Agregados y Reglas de Propiedad (DDD)

### 1. Agregado Raíz `Siniestro`
- Controla el ciclo de vida del expediente.
- **Entidades contenidas en cascada:** `Escenario`, `PuntoReferencia`, `Vehiculo`, `Persona`, `Evidencia`, `Adjunto`.
- Si se archiva el siniestro, se archiva todo el árbol dependiente.

### 2. Agregado `Reconstruccion` (Raíz `Hipotesis`)
- Pertenece al contexto de un `Siniestro`, pero mantiene un agregado propio para permitir la creación, modificación y eliminación de hipótesis sin riesgo de alterar las evidencias físicas de campo.
- **Entidades contenidas:** `Trayectoria`, `PuntoTrayectoria`, `Calculo`.
- Regla: La eliminación de una hipótesis elimina sus trayectorias y cálculos vinculados, sin tocar los vehículos ni el escenario.

### 3. Agregado de Seguridad y Auditoría
- `Usuario`, `TokenCuenta`, `SesionPersistente` y `RegistroAuditoria` forman parte del módulo transversal de seguridad.
- La tabla `REGISTRO_AUDITORIA` es inmutable y de inserción exclusiva (`APPEND-ONLY`).
- `TokenCuenta` y `SesionPersistente` pertenecen al agregado `Usuario`. Solo se almacena el hash del token, nunca el token (`RS-008`, `RS-009`).

### 4. Agregado `Proyecto` y Agregado `Croquis`
- Un `Croquis` pertenece siempre a un `Usuario` propietario (`RN-011`). Si `proyecto_id` es nulo, es un croquis individual. Un `Proyecto` agrupa croquis del mismo propietario.
- Los datos identificativos del accidente (`expediente_referencia`, `fecha_accidente`, `lugar`, `observaciones`) son opcionales y no siguen las restricciones de `Siniestro` (`RN-013`).
- El croquis se persiste de forma estructurada: el lienzo es una vista de los datos. La estructura de los elementos del croquis (vías, vehículos, personas, señales, indicios, trayectorias, cotas y anotaciones) se define en el diseño detallado del editor (fase 9) y no está aún en este modelo. `version_esquema` permite reconstruir croquis guardados con versiones anteriores del editor.
- **Pendiente (Q3):** no existe relación entre `Croquis`/`Proyecto` y `Siniestro`. Si un proyecto agrupa croquis como fases de un mismo accidente y cómo se relaciona con el expediente de siniestro del módulo de reconstrucción no está decidido.

---

## 4. Diccionario de Datos Completo
Consulte el documento complementario [diccionario-datos.md](diccionario-datos.md) para el detalle exhaustivo de tablas, tipos lógicos, restricciones nulas, valores permitidos y reglas de integridad de cada atributo.
