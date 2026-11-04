---
tipo: concepto
estado: verificado
creado: 2026-11-04
actualizado: 2026-11-04
etiquetas: [fisica, cinematica, frenada, velocidad]
---

# Cálculo Cinemático de Velocidad por Huella de Frenada

## 1. Fundamento Físico
El cálculo se basa en el principio de conservación de la energía mecánica, donde el trabajo de rozamiento realizado por los neumáticos contra el pavimento disipa la energía cinética del vehículo en movimiento:

$$W_{\text{rozamiento}} = E_{c0} - E_{cf}$$

Para una frenada de detención completa ($v_f = 0$) en plano horizontal:

$$v_0 = \sqrt{2 \cdot g \cdot \mu \cdot d}$$

Donde:
- $v_0$: Velocidad inicial estimada en el inicio de la frenada ($\text{m/s}$).
- $g$: Aceleración de la gravedad estándar ($9.81\text{ m/s}^2$).
- $\mu$: Coeficiente de rozamiento o adherencia neumático-calzada (adimensional).
- $d$: Longitud métrica medida de la huella sobre el firme ($\text{m}$).

Para obtener la velocidad en $\text{km/h}$:

$$v_{0\text{ (km/h)}} = v_{0\text{ (m/s)}} \cdot 3.6$$

---

## 2. Generalización: Pendiente e Inclinación de la Calzada
Cuando la calzada presenta pendiente longitudinal ($p$ expresada en porcentaje):

$$v_0 = \sqrt{2 \cdot g \cdot \left(\mu \cdot \eta \pm \frac{p}{100}\right) \cdot d + v_r^2}$$

- $+ p/100$: En rasante ascendente (cuesta arriba: la gravedad asiste a la frenada).
- $- p/100$: En pendiente descendente (cuesta abajo: la gravedad alarga la frenada).
- $\eta$: Eficacia del sistema de frenado ($\in (0, 1.0]$).
- $v_r$: Velocidad residual en el punto de impacto si la huella terminó en colisión.

---

## 3. Limitación y Carácter Orientativo Preceptivo
> [!IMPORTANT]
> Este modelo determinista asume frenada con bloqueo o deceleración máxima sostenida constante. No contempla deformación dinámica de neumáticos, variación térmica de fricción ni transferencia de carga instantánea entre ejes. Por ello, de acuerdo con la regla `RN-004`, **toda cifra obtenida tiene carácter estrictamente orientativo** y debe expresarse junto a un intervalo de incertidumbre.
