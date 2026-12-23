# Badge

Píldora de estado en mono mayúscula con punto de color; el texto siempre dice el estado, el color solo lo refuerza.

- `nx-badge--success` Correcto (entregado, a tiempo, pagado), `--warning` Atención (esperando repuesto, aprobación pendiente, mantenimiento próximo), `--danger` Error (daño detectado, OT vencida, pago rechazado), `--info` (en diagnóstico, nota), sin modificador para neutro (borrador, archivado).
- `nx-badge--accent nx-badge--plain` solo para etiquetar el producto o la etapa actual, nunca para un estado.
- Máximo tres palabras. No inventes colores nuevos para estados nuevos: mapea a uno de los cuatro.
