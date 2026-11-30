# Plan de recolección de referencias

Objetivo: cada referencia termina en un cambio concreto del sitio o en la lista de descartes con su razón.
Tablero vivo: `docs/inspiration/tablero.html` (publicado como artifact).

## Método (igual para todas las fases)

1. Captura con el navegador del app (agent-browser no resuelve DNS externo en esta máquina), guardada en `docs/inspiration/<sitio>-<momento>.jpg`.
2. Ficha de tres líneas: **qué hace**, **en FlightDev** (componente y archivo), **prioridad** P1–P3.
3. Filtro antes de entrar al tablero:
   - no choca con `src/design/slop.test.ts` (marquesinas, titulares a dos tonos, pulsos, texto con degradado, fade-in uniforme);
   - no exige inventar datos (contadores, logos o testimonios sin permiso);
   - cabe en la dirección v4 «El viaje de una venta».
4. Lo que pasa el filtro se implementa en orden de prioridad; lo que no, va a «Descartes» con su razón.

## Fases

| Fase | Foco | Fuentes | Estado |
|---|---|---|---|
| 1 | Captura de leads, prueba, navegación, demos | Toast, Stripe, Apple, Palantir, Attio, Perplexity, Ramp, Linear, Cursor, Square, Vercel, Zirka | Hecha (16 capturas) · implementando |
| 2 | Competencia directa en Colombia y LatAm: cómo piden demo, precio, segmentación por tipo de negocio, prueba de facturación DIAN | Siigo, Alegra, Loggro, Bold, Treinta, Clip, Shopify POS, Lightspeed, Vendty | Revisada; capturas de Siigo, Square, Vendty y Loggro en el tablero |
| 3 | Transiciones entre páginas y scroll nativo (View Transitions entre documentos, scroll-driven CSS) | Google (modo IA), nuxt.com, shopify.com, redbus.my, stripe.com | Estudiada: plan de 3 transiciones (logo, titular, nav) en el tablero; sin implementar |
| 4 | Móvil primero: hero, CTA fijo y formularios a 375 px | Las mismas referencias de 1–3, capturadas en móvil | Pendiente |
| 5 | Confianza para comercio pequeño: casos, testimonios con nombre y ciudad, sellos DIAN | Competencia de fase 2 + casos B2B locales | Pendiente |

## Fase 1: qué se implementa

| # | Referencia | Cambio | Estado |
|---|---|---|---|
| 1 | Toast | Formulario corto dentro del hero de Vendra (nombre, negocio, WhatsApp) que crea el lead real en `/api/leads`, más la salida «¿4 o más puntos de venta?» (`QuickLead.tsx`) | Hecho |
| 2 | Apple (AirPods) | Píldora fija «Pedir demo» unida al botón flotante de WhatsApp en páginas con `#demo` | Hecho |
| 3 | Stripe | Contador real de facturas del mes | Bloqueado: necesita una fuente de datos real de Vendra |
| 4 | Palantir / Attio | Línea «En el blog» con el artículo más reciente, bajo la puerta del home (`app/page.tsx`) | Hecho |
| 5 | Loggro / Siigo (fase 2) | «Tipo de negocio» opcional en el formulario del hero | Hecho |

### Brief (dial 5: superficie de producto con objetivo comercial)

- **Negocio:** Vendra POS para tiendas, ferreterías y restaurantes en Colombia. CTA primario: pedir demo. Secundario: WhatsApp.
- **Objeción que ataca:** «llenar un formulario largo para que me llamen». El hero pide solo lo que la API exige.
- **Visual:** el formulario vive en el campo Voltaje con la misma placa Noche del botón actual; nada nuevo en la paleta.
- **Movimiento:** ninguno añadido; el éxito reemplaza el formulario sin animación decorativa.
- **Después del CTA:** mensaje con el número que dejó y enlace directo a WhatsApp.

## Implementado después (fases 1–3)

| Referencia | Cambio | Archivos |
|---|---|---|
| Perplexity | «¿Qué vendes?» sobre la caja de prueba: cambia la venta de ejemplo por rubro | `TryCaja.tsx`, `vendra-sample.ts` |
| Ramp | Quinto paso del viaje: el recibo pasa a factura DIAN y sus campos se llenan con el scroll | `SaleJourney.tsx`, `Invoice.tsx` |
| Linear / Cursor | Panel de FleetTrack en HTML con datos de ejemplo, en lugar de la imagen | `components/fleettrack/*`, `fleettrack-sample.ts` |
| Square / Siigo | Páginas por rubro: `/productos/vendra/{tiendas,ferreterias,restaurantes,distribuidoras}` | `app/productos/vendra/[rubro]`, `vendra-segments.ts` |
| v4 (fase 3) | View Transitions: placa y titular de Vendra viajan de la puerta y de `/productos` al hero; nav anclado | `Door.tsx`, `Hero.tsx`, `ProductPanels.tsx`, `BrandNav.tsx`, `globals.css` |

### Pendiente con motivo

- Contador real de facturas (Stripe) y precio visible: falta el dato real de Vendra (`VENDRA.priceFrom` está vacío).
- Logos de clientes (Vercel): falta permiso escrito.
- Telemetría en las esquinas de FleetTrack (Zirka): sería telemetría inventada; FleetTrack no rastrea por GPS.
- Ilustraciones por industria (Palantir) y FAQ con la norma DIAN: necesitan arte y revisión legal propios.
