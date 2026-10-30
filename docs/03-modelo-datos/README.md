---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Modelo lógico de datos

Propuesta inicial para validar. Es lógico: no fija tipos físicos de PostgreSQL ni índices; eso se decide al diseñar las migraciones.

## Diagrama

```mermaid
erDiagram
    USUARIO ||--o{ SINIESTRO : crea
    SINIESTRO ||--|| ESCENARIO : tiene
    SINIESTRO ||--o{ VEHICULO : involucra
    SINIESTRO ||--o{ PERSONA : involucra
    SINIESTRO ||--o{ EVIDENCIA : contiene
    SINIESTRO ||--o{ HIPOTESIS : evalua
    SINIESTRO ||--o{ ADJUNTO : adjunta
    VEHICULO ||--o{ PERSONA : transporta
    EVIDENCIA ||--o{ ADJUNTO : documenta
    HIPOTESIS ||--o{ TRAYECTORIA : define
    VEHICULO ||--o{ TRAYECTORIA : sigue
    TRAYECTORIA ||--o{ PUNTO_TRAYECTORIA : compone
    HIPOTESIS ||--o{ CALCULO : justifica
    SINIESTRO ||--o{ INFORME : genera
    USUARIO ||--o{ REGISTRO_AUDITORIA : origina

    SINIESTRO {
        uuid id
        string referencia_diligencias
        datetime fecha_hora_suceso
        string estado
        string localizacion
    }
    ESCENARIO {
        uuid id
        string tipo_via
        string estado_firme
        string meteorologia
        string iluminacion
        string senalizacion
    }
    VEHICULO {
        uuid id
        string tipo
        string marca_modelo
        decimal longitud_m
        decimal anchura_m
        decimal masa_estimada_kg
    }
    PERSONA {
        uuid id
        string rol
        string identificador_pseudonimizado
    }
    EVIDENCIA {
        uuid id
        string tipo
        string descripcion
        decimal medida_m
        string punto_referencia
    }
    HIPOTESIS {
        uuid id
        string nombre
        string descripcion
    }
    TRAYECTORIA {
        uuid id
    }
    PUNTO_TRAYECTORIA {
        uuid id
        decimal t_s
        decimal x_m
        decimal y_m
        decimal rumbo_grados
        decimal velocidad_kmh
    }
    CALCULO {
        uuid id
        string tipo
        string parametros
        decimal resultado
        string unidad
    }
    ADJUNTO {
        uuid id
        string nombre
        string tipo_mime
    }
    INFORME {
        uuid id
        datetime generado_en
    }
    USUARIO {
        uuid id
        string nombre_usuario
        string rol
    }
    REGISTRO_AUDITORIA {
        uuid id
        datetime momento
        string accion
        string entidad
    }
```

## Entidades

| Entidad | Descripción | Notas |
|---|---|---|
| SINIESTRO | Agregado raíz del accidente | Estados: borrador, en análisis, cerrado |
| ESCENARIO | Condiciones y geometría del lugar | Geometría (PostGIS) pendiente de ADR |
| VEHICULO | Vehículo implicado | Dimensiones para dibujar a escala |
| PERSONA | Conductor, ocupante, peatón, ciclista | Minimizar datos; valorar pseudonimización |
| EVIDENCIA | Huella, resto, posición final, punto de impacto | Medida siempre con punto de referencia |
| HIPOTESIS | Versión de cómo ocurrió el accidente | Varias por siniestro |
| TRAYECTORIA / PUNTO_TRAYECTORIA | Posición y velocidad de un vehículo en el tiempo, dentro de una hipótesis | Unidades en el nombre del atributo |
| CALCULO | Resultado orientativo con parámetros | Guarda fórmula usada y supuestos |
| ADJUNTO | Fotografía o documento | Almacenamiento físico pendiente de ADR |
| INFORME | PDF generado | Guardar versión y hipótesis incluidas |
| USUARIO | Cuenta de acceso | Depende de la decisión de autenticación |
| REGISTRO_AUDITORIA | Traza de acciones | Inmutable |

## Preguntas abiertas

- Qué datos de personas son necesarios realmente y con qué base legal. **[Validar con DPO]**
- Sistema de coordenadas y uso de PostGIS.
- Dónde se almacenan los ficheros adjuntos (base de datos o sistema de ficheros).
- Cómo se versionan las hipótesis y los informes.
- Si un siniestro cerrado es inmutable.

## Diccionario de datos

Pendiente: una tabla por entidad con atributo, tipo lógico, obligatoriedad, unidad y regla de validación. Se redacta al aprobar el diagrama.
