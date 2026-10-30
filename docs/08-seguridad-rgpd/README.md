---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Seguridad y protección de datos

La aplicación trata datos de personas implicadas en accidentes, en un contexto policial. Estas son líneas de partida; deben revisarse con el responsable de protección de datos y la asesoría jurídica del Ayuntamiento. **[por verificar]**

## Marco a analizar

- RGPD y LOPDGDD.
- Tratamiento de datos personales por autoridades competentes con fines de prevención, investigación y enjuiciamiento (Directiva (UE) 2016/680 y su transposición española). **[por verificar]**
- Esquema Nacional de Seguridad. **[por verificar]**

## Medidas previstas

| Área | Medida |
|---|---|
| Minimización | Solo datos personales necesarios; valorar pseudonimización |
| Acceso | Autenticación obligatoria, roles y mínimo privilegio |
| Auditoría | Registro inmutable de accesos y cambios |
| Transporte | TLS |
| Reposo | Cifrado de copias de seguridad; disco **[definir]** |
| Aplicación | CSRF, cabeceras de seguridad, validación en servidor, consultas parametrizadas |
| Secretos | Fuera del repositorio |
| Desarrollo | Datos de prueba siempre sintéticos |
| Dependencias | Dependabot y revisión de vulnerabilidades en CI |
| Retención | Plazos de conservación y borrado **[definir]** |

## Pendiente

- Registro de actividades de tratamiento.
- Evaluación de impacto en protección de datos, si procede.
- Política de roles y permisos por acción.
- Plan de respuesta ante incidentes.
