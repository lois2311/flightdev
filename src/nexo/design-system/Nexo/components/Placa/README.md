# Placa

Placa colombiana particular: la forma más rápida de reconocer un vehículo en listas, OT y turnos.

- `nx-placa` con la placa en mayúscula con espacio (`KLM 482`) y la ciudad en `<small>`; `nx-placa--sm` en tablas y tarjetas (sin ciudad).
- Colores `placa-amarilla`, `placa-filete`, `neutral-ink-mono`: iguales en ambos temas porque imitan el objeto real. No los uses en ningún otro lugar.
- Siempre con `aria-label` que diga "Placa" y el texto. Acompáñala con marca, modelo, año y kilometraje en `nx-data`.
