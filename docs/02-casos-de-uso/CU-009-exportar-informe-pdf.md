---
id: CU-009
nombre: Exportar Informe Técnico en PDF
actor_principal: Instructor / Responsable
actores_soporte: Agente de Atestados
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-009: Exportar Informe Técnico en PDF

## 1. Identificación y Objetivo
- **Identificador:** CU-009
- **Nombre:** Exportar Informe Técnico en PDF
- **Objetivo:** Generar un documento formal en formato PDF con maquetación e identidad institucional de la Policía Local de Puerto Real, que compile la carátula de diligencias, el croquis cenital a escala, la relación de evidencias físicas acotadas, la hipótesis de reconstrucción seleccionada, los cálculos cinemáticos y la cláusula preceptiva de limitación pericial.
- **Actor Principal:** Instructor / Responsable.
- **Actores de Soporte:** Agente de Atestados.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un expediente de siniestro con datos generales, escenario y al menos un croquis o hipótesis guardada (`CU-005`).
- **Disparador:**
  - El usuario pulsa la pestaña **"Informe"** en la ficha del siniestro y selecciona **"Generar Informe Técnico"**.

---

## 3. Flujo Principal de Éxito
1. El Instructor accede a la vista de configuración del informe PDF.
2. El sistema permite seleccionar los bloques documentales a incluir:
   - Carátula institucional con número de diligencias, fecha-hora, agentes actuantes e instructores.
   - Datos del Escenario y Vía (tipo de firme, señalización, visibilidad).
   - Relación de Vehículos y Personas implicadas (conforme a minimización de datos personales).
   - Tabla de Evidencias Métricas recogidas y puntos de referencia fijos.
   - Croquis Cenital 2D a escala generado a partir del lienzo de reconstrucción.
   - Hipótesis seleccionada (Hipótesis Principal A, con opción de adjuntar comparativa de Hipótesis B como anexo).
   - Cálculos cinemáticos ejecutados (fórmulas, coeficientes empleados y rango de velocidades).
   - Anexo fotográfico de evidencias de campo.
3. El sistema muestra de forma no deseleccionable la **Cláusula de Limitación Pericial Preceptiva** (`RN-004`).
4. El Instructor pulsa **"Generar y Descargar PDF"**.
5. El sistema ensambla la plantilla del informe en el servidor, rasteriza el croquis vectorial en alta resolución métrica, compone los textos y genera el documento PDF formal.
6. El sistema crea un registro en la entidad `Informe` vinculado al siniestro con su hash de integridad (SHA-256) y timestamp.
7. El sistema emite un evento de auditoría registrando la exportación, usuario y versión de hipótesis incluida.
8. El navegador inicia la descarga del archivo `Informe_RVAT_Diligencias_<NUMERO>.pdf`.

---

## 4. Flujos Alternativos

### FA-1: Previsualización en Navegador antes de Descarga
1. En el paso 4, el Instructor selecciona **"Vista Previa"**.
2. El sistema renderiza el documento en un visor de PDF integrado en la propia vista de Vaadin.
3. El Instructor revisa la maquetación y la legibilidad de las cotas antes de proceder a la descarga final o impresión.

---

## 5. Flujos de Excepción

### FE-1: Ausencia de Croquis Cenital Guardado
- **Paso 4:** El Instructor solicita generar el informe pero el siniestro no dispone de ningún croquis ni hipótesis cenital guardada.
- **Acción:** El sistema detiene la generación del informe y notifica: *"No es posible emitir el informe técnico sin haber guardado al menos un croquis cenital en la pestaña de Reconstrucción"*.

---

## 6. Postcondiciones
- **Éxito:** Se genera y descarga el PDF institucional; queda constancia archivada en la base de datos de la versión del informe emitido y su auditoría.
- **Fallo:** No se emite el PDF y se informa del motivo técnico al usuario.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-011`, `RN-004`, `RS-003`.
- **Entidades de Dominio:** `Siniestro`, `Informe`, `Hipotesis`, `RegistroAuditoria`.
- **Contratos de Operación:** `OP-INF-001` (Generar Informe Técnico PDF).
- **Relación con la exportación de croquis:** este caso de uso emite el informe técnico de un siniestro. La exportación de un croquis a PDF y PNG, disponible para cualquier usuario, es independiente (`CU-018`, `RF-023`). La identidad institucional del informe (Policía Local de Puerto Real) está pendiente de confirmación (Q1).
- **Criterios de Aceptación:**
  1. El PDF exportado incluye ineludiblemente la leyenda de estimación orientativa.
  2. El croquis impreso mantiene legible la escala métrica y el norte geográfico.
