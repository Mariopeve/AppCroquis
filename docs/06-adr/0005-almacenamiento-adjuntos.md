# ADR-0005: Estrategia de Almacenamiento de Ficheros y Fotografías

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
Las evidencias pueden incorporar fotografías de alta resolución (hasta 15 MB por archivo) y los informes emitidos generan documentos PDF. Se debe decidir si guardar los binarios como `BLOB` (bytea) en PostgreSQL o en el sistema de archivos del servidor.

## Decisión
Almacenar los ficheros binarios en el **sistema de archivos del servidor** (directorio seguro dedicado o volumen persistente en Docker), registrando en la tabla `ADJUNTO` únicamente la ruta relativa normalizada, nombre original, tamaño, tipo MIME y hash criptográfico SHA-256.

## Consecuencias
- La base de datos no sufre degradación por inflado de tablas (bloat) ni ralentización en backups lógicos (`pg_dump`).
- Se debe asegurar en producción la replicación o copia de seguridad sincronizada de la carpeta de adjuntos junto al dump de PostgreSQL.
