# TarjetaOT

Tarjeta de orden de trabajo para el tablero del taller: quién, qué vehículo, en qué etapa y cuánto.

- Orden fijo: línea mono (código OT · bahía · hora) con el estado a la derecha; placa + servicio + vehículo y cliente; `EtapasOT`; total en `data-lg` y una acción secundaria.
- Superficie `nx-card` (`surface-card`, borde `border-subtle`, `radius-lg`, sin sombra). La tarjeta completa puede ser clicable; entonces quita el botón.
- Montos en pesos colombianos: `$1.840.000` (punto de miles, sin decimales).
