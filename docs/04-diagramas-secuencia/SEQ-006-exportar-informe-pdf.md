---
id: SEQ-006
nombre: Generación y Descarga de Informe PDF
caso_de_uso: CU-009
contrato: OP-INF-001
version: 1.0
actualizado: 2026-11-04
---

# SEQ-006: Generación y Descarga de Informe PDF

```mermaid
sequenceDiagram
    autonumber
    actor Instructor as Instructor
    participant Vista as InformeView (Vaadin)
    participant Servicio as InformeGeneracionService
    participant SiniestroConsultas as SiniestroConsultasPort
    participant RenderCroquis as CroquisRasterizerPort
    participant MotorPDF as PdfDocumentGenerator (OpenPDF/IText)
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Instructor->>Vista: Seleccionar Hipótesis A, anexos fotográficos y pulsar "Generar PDF"
    Vista->>Servicio: generarInformePDF(siniestroId, configuracion, usuario)
    Servicio->>SiniestroConsultas: obtenerDatosCompletosSiniestro(siniestroId, hipotesisId)
    SiniestroConsultas-->>Servicio: SiniestroReportData (metadatos, vehículos, evidencias, cálculos)
    Servicio->>RenderCroquis: rasterizarEscena(hipotesisId, resolucionAlta)
    RenderCroquis-->>Servicio: croquisImagenPngBytes
    Servicio->>MotorPDF: compilarDocumento(templateInstitucional, SiniestroReportData, croquis, avisoRN004)
    MotorPDF-->>Servicio: archivoPdfBytes, hashSha256
    Servicio->>Auditoria: registrarEvento(EXPORTAR_PDF, siniestroId, usuario)
    Servicio-->>Vista: InformeGeneradoDTO(pdfBytes, nombreFichero, hashSha256)
    Vista-->>Instructor: Lanzar descarga en navegador (StreamResource)
```
