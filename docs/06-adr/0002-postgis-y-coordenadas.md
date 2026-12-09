# ADR-0002: Modelo de Coordenadas y Persistencia Espacial

- **Estado:** Aceptada
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect, Responsable del Proyecto

## Contexto
Los accidentes de tráfico se documentan mediante triangulación y acotación métrica local euclídea (distancias en metros respecto a elementos fijos del terreno como bordillos, arquetas o farolas). A nivel macro, el siniestro se sitúa en un punto geográfico municipal (ETRS89 / WGS84). Se debe definir el sistema de coordenadas de trabajo y la estrategia de persistencia geométrica para el croquis cenital.

## Decisión
1. **Sistema de Coordenadas:** Utilizar un sistema de coordenadas cartesianas locales $X, Y$ ortogonales en el plano, expresadas en **metros** con dos decimales (`DECIMAL(7,2)`).
2. **Persistencia Estándar:** La persistencia espacial se realizará inicialmente mediante **PostgreSQL estándar**, almacenando las cotas métricas y geometrías de forma relacional y estructurada.
3. **Sin PostGIS en Fase Inicial:** No se incorporará la extensión PostGIS en la fase inicial del proyecto, ya que la acotación y renderizado del croquis 2D se resuelven eficientemente mediante geometría euclídea plana.
4. **Evolución Futura:** La arquitectura y el modelo de datos quedan desacoplados para permitir una posible incorporación futura de PostGIS si surgen necesidades de integración con el SIG municipal (Sistemas de Información Geográfica) o mapas de calor de accidentalidad que lo justifiquen.

## Consecuencias
- **Positivas:** Máxima simplicidad en el entorno de desarrollo, integración continua y pruebas con Testcontainers (utilizando la imagen oficial `postgres:16-alpine` sin dependencias geoespaciales complejas).
- **Flexibilidad:** El croquis 2D se recupera de manera determinista y estructurada sin acoplarse a tipos de datos propietarios o extensiones de base de datos no estrictamente necesarias.
