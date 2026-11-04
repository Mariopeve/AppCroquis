---
id: SEQ-005
nombre: Cálculo Cinemático de Velocidad por Huella
caso_de_uso: CU-008
contrato: OP-REC-003
version: 1.0
actualizado: 2026-11-04
---

# SEQ-005: Cálculo Cinemático de Velocidad por Huella

```mermaid
sequenceDiagram
    autonumber
    actor Instructor as Instructor
    participant Vista as CalculoVelocidadDialog (Vaadin)
    participant Servicio as CalculosCinematicosService
    participant EvidenciaRepo as EvidenciaRepository
    participant CalculoRepo as CalculoRepository
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Instructor->>Vista: Seleccionar huella (d=28.5m), mu=0.75, pendiente=0%, pulsar "Calcular"
    Vista->>Servicio: calcularVelocidadFrenada(hipotesisId, parametros, usuario)
    Note over Servicio: @Transactional
    Servicio->>EvidenciaRepo: findById(evidenciaHuellaId)
    Servicio->>Servicio: Validar rango mu in [0.05, 1.20] (RN-008)
    Servicio->>Servicio: Aplicar modelo determinista v = sqrt(vr^2 + 2*g*(mu*eta +- p/100)*d) * 3.6
    Servicio->>Servicio: Calcular rango incertidumbre [mu_min, mu_max]
    Servicio->>Servicio: Adjuntar leyenda legal preceptiva (RN-004)
    Servicio->>CalculoRepo: save(nuevo Calculo(resultado, formula, fuente, avisoLegal))
    CalculoRepo-->>Servicio: calculoGuardado
    Servicio->>Auditoria: registrarEvento(CALCULO_VELOCIDAD, hipotesisId, usuario)
    Servicio-->>Vista: CalculoResultadoDTO
    Vista-->>Instructor: Mostrar v=74.8 km/h, rango [71.2 - 78.3 km/h], fórmula y aviso legal visible
```
