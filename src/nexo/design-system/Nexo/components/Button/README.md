# Button

Botón de acción con cuatro variantes; el primario toma el acento del producto activo.

- `nx-btn nx-btn--primary`: una sola acción principal por vista (Recibir vehículo, Aprobar cotización, Entregar). Fondo `accent`, texto `text-on-accent`. En Taller es Chispa con texto Noche; dentro de `data-product="fleettrack"` es Ruta con texto blanco.
- `nx-btn--secondary`: acciones de apoyo, borde `border-control`. `nx-btn--ghost`: acciones en línea ("+ Agregar repuesto"). `nx-btn--danger`: cancelar o eliminar, siempre con confirmación en la propia interfaz.
- Tamaños: `--sm` (32 px, tablas), por defecto 40 px, `--lg` (48 px, móvil), `--touch` (56 px, ancho completo, tablet en bahía y app del conductor).
- Etiquetas con verbo en infinitivo o imperativo corto: "Aprobar", "Entregar", "Iniciar turno". Atajo opcional en `<span class="nx-kbd">`.
