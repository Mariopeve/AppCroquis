---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Visión y alcance

## 1. Problema

Tras un accidente de tráfico, los agentes recogen datos dispersos (mediciones, fotografías, posiciones finales, declaraciones). Reconstruir mentalmente la secuencia a partir de ellos es difícil y costoso de explicar a terceros. **[Validar con la Policía Local de Puerto Real cómo se hace hoy.]**

## 2. Propuesta

Una aplicación web que centraliza los datos del siniestro y permite representarlos en una escena 2D a escala, con línea temporal y animación, para comparar hipótesis sobre cómo ocurrió.

## 3. Usuarios

| Rol | Descripción | Necesidad principal |
|---|---|---|
| Agente | Interviene en el lugar y registra datos | Introducir datos rápido y sin errores |
| Instructor / Responsable | Analiza y redacta atestado e informes | Reconstruir, comparar hipótesis, exportar informe |
| Administrador | Gestiona usuarios y configuración | Control de accesos y auditoría |

## 4. Alcance de la primera versión (propuesta)

Incluido:
- Alta y gestión de siniestros.
- Escenario básico: vía recta o intersección sencilla, a escala.
- Vehículos, huellas de frenada y posiciones finales.
- Línea temporal con animación de trayectorias.
- Cálculo orientativo de velocidad a partir de huella de frenada.
- Exportación de informe PDF.
- Usuarios, roles y auditoría.

Fuera de alcance de la primera versión:
- Simulación física avanzada o multicuerpo.
- Vista 3D.
- Importación automática desde drones o escáneres.
- Integración con sistemas externos de atestados.
- Aplicación móvil nativa.

## 5. Restricciones

- Datos personales en contexto policial: ver [08-seguridad-rgpd](../08-seguridad-rgpd/README.md).
- Los resultados son orientativos y no tienen valor pericial por sí mismos.
- Stack fijado en [ADR-0001](../06-adr/0001-stack-tecnologico.md).

## 6. Criterios de éxito (a validar)

- Un agente puede reconstruir un accidente sencillo en menos de **[X]** minutos tras una sesión de formación.
- El informe exportado resulta comprensible para alguien que no estuvo en el lugar.
- **[Definir con el cliente.]**

## 7. Riesgos iniciales

| Riesgo | Mitigación |
|---|---|
| Interpretación de los cálculos como dictamen pericial | Avisos visibles y en informe; fórmulas y supuestos expuestos |
| Fuga de datos personales | Minimización, roles, auditoría, datos de prueba sintéticos |
| Complejidad del lienzo de reconstrucción | Prototipo de la tecnología antes de implementar el módulo |
| Requisitos mal entendidos | Validación temprana de casos de uso con agentes reales |
