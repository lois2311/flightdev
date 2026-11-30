# FlightDev: dirección creativa v4, "El viaje de una venta"

Reemplaza la v3 (`FLIGHTDEV_CREATIVE_DIRECTION_V3.md`) en el home y, por fases, en el resto del sitio. Estado: **aprobada**. Fase 1 implementada en la vista previa `/v4` (ver `docs/adr/ADR-005-direccion-v4-producto-protagonista.md`).

## Por qué cambia

La v2 y la v3 construyeron una identidad de estudio ("carta aeronáutica sobre la cordillera"). Es coherente, pero vende a FlightDev en abstracto y deja a Vendra, el producto probado, como una tarjeta más. Las referencias aprobadas (Razorpay X, Jeton, Shopify Editions Summer '24 y RappiPay) muestran otra cosa: **el producto es el protagonista**, la tipografía es grande y moderna, y el scroll transforma objetos reales de la interfaz.

## Inventario de marca encontrado (lo que ya existe y se reutiliza)

| Recurso | Dónde | Uso en v4 |
|---|---|---|
| Logo "vendra." en 5 variantes (símbolo, horizontal, POS, endoso "by flightdev", térmica) | `src/components/vendra/VendraLogo.tsx` | Tal cual |
| Sistema de marca oficial de Vendra (color, contraste, estados, tipografía) | `../vendra-content/brand/vendra/docs/VENDRA_BRAND_SYSTEM.md` | **Fuente de verdad** de color y tipografía |
| Vendi, el personaje de Vendra: 6 expresiones, 9 poses, Lottie, WebM transparente y `Vendi.jsx` con reducir movimiento | `../vendra-content/brand/vendi/` | El "personaje" de las escenas (cumple el papel del ilustrado de Razorpay X) |
| Componentes reales de la caja: `CodeDisplay`, `CartPanel`, `CheckoutPanel`, `CobroExitoso`, `FiscalInvoiceDialog`, `MetricTile`, `HourlyBarChart` | `../pos.pirotecnia/src/components/` | Las tarjetas flotantes salen de aquí, no se inventan |
| Demo interactiva de la caja | `src/components/vendra/PosDemo.tsx` | Escena de demo en vivo |
| Logos de FlightDev y "flightdev x vendra" | `../vendra-content/brand/flightdev/` | Header, footer, escena del estudio |
| Captura real de FleetTrack | `src/content/media/fleettrack-command-center.webp` | Escena del estudio |
| Contenido, SEO, JSON-LD, formulario de leads, analítica | `src/content/*`, `src/lib/seo`, `src/components/leads`, `site/*` | Se conserva sin cambios de lógica |

**Hallazgo:** el sitio usa Archivo + IBM Plex Mono, pero la marca oficial de Vendra usa **Space Grotesk + Figtree + JetBrains Mono**. La v4 corrige esa divergencia.

## Brief

```
INTENSITY      9/10 en el home (página insignia, compite por atención con Alegra y Siigo);
               6/10 en páginas internas.
SURFACE        Flagship. El movimiento es parte del argumento: muestra cómo viaja una venta.
DIRECTION      Suizo / tipográfico internacional, con un elemento prestado: objetos de interfaz
               reales como protagonistas (Jeton). Elegido porque la claridad es el producto:
               una caja que cobra en segundos. Se rompe si aparecen serif, grano, papel cálido,
               degradados decorativos o párrafos centrados de más de una línea.

BUSINESS       Vendra POS para comercios con mucho movimiento en Colombia (tiendas, ferreterías,
               restaurantes, distribuidoras, varios puntos). FlightDev como el equipo detrás,
               que también construye software para empresas.
PRIMARY CTA    Pedir una demo de Vendra (formulario existente en /contacto, con producto preseleccionado).
SECONDARY CTA  Probar la caja aquí mismo (PosDemo en la página).
OBJECTIONS     "¿Mi equipo lo va a aprender?" · "¿Qué pasa si se cae internet?" ·
               "¿Sirve con Nequi, Daviplata y factura electrónica?" · "¿Quién responde si falla?"

VISUAL DNA
  Typography   Space Grotesk en titulares a tamaño de cartel (hasta ~14vw en el hero, tracking
               negativo); Figtree en texto; JetBrains Mono en precios, códigos y tickets.
               La escala tipográfica es la composición, como en Jeton.
  Color        Campos de color a sangre, uno por escena. Voltaje #B4E854 es el campo de Vendra
               (texto Noche encima); Noche #0A1428 el de FlightDev; Nube #F6F8FB las escenas
               de explicación; Azul Cielo #2F8CFF el de FleetTrack. Sobre un campo de color,
               el CTA toma el color contrario. Sin degradados. Estados con los colores
               oficiales (correcto, atención, error).
  Shape        La estructura es recta y sobre retícula. Las tarjetas de interfaz conservan los
               radios reales de la app de Vendra, porque son la app. Botones de 12 px.
  Space        Retícula de 12 columnas, márgenes generosos, ritmo vertical largo entre escenas
               y denso dentro de cada tarjeta de interfaz.
  Depth        Profundidad por escala y superposición: tarjetas a distintas velocidades de
               scroll y un objeto 3D (el rombo de Vendra). Sin sombras difusas genéricas.
  Composition  Titular gigante anclado a la retícula; los objetos de interfaz orbitan y se
               cruzan sobre él (Jeton, imagen 3). Una idea por escena.

MOTION DNA
  Enter        Los objetos llegan desde donde vienen en la historia: el pedido sale del
               celular del vendedor, el código viaja a la caja, el recibo sale de la impresora.
               Nada aparece de la nada con un fundido.
  Exit         El objeto de una escena se convierte en el de la siguiente (el ticket se vuelve
               factura y luego punto en la gráfica del día). Sin cortes.
  Hover        Las tarjetas de interfaz responden como en la app (estado activo, foco), nada más.
  Scroll       Hero con tarjetas en paralaje que convergen; UNA escena fijada y ligada al
               scroll (el viaje de la venta, máx. 250 % de alto de ventana); el resto, entradas
               escalonadas. El scroll nunca se secuestra.
  Transition   Entre rutas, View Transitions nativas para el logo y el titular.
  Reduced      Composición estática final de cada escena; Vendi sin animación.

FEELING        Rapidez, y luego confianza.

DIFFERENTIATORS
  1. El viaje de una venta: un solo ticket recorre la página (pedido, código de 4 dígitos,
     cobro con Nequi, recibo térmico, factura DIAN, cierre de caja) ligado al scroll.
  2. Vendi, el personaje propio de Vendra, como guía de las escenas (no una ilustración de stock).
  3. La caja real se puede probar en la página, sin registrarse.
```

## Guion del home (escenas)

| # | Escena | Campo | Qué se entiende | Qué se siente | Mecánica | Referencia |
|---|---|---|---|---|---|---|
| 0 | **Hero**: titular gigante ("Vende en el piso. Cobra en la caja.", a validar) con 4 tarjetas reales alrededor: pedido, código 6960, pago con Nequi, recibo | Voltaje | Qué es Vendra en 5 segundos | Rapidez | Tarjetas en paralaje que convergen al bajar; rombo 3D de Vendra girando | Jeton 2 y 3 |
| 1 | **El problema**: Vendi agobiado en la caja, notificaciones apiladas ("Fila de 8 clientes", "Se cayó el internet", "Cuadre de caja: −$40.000") | Nube | El dolor del comercio | Reconocimiento | Notificaciones que se apilan al entrar | Razorpay X |
| 2 | **El viaje de una venta** (escena fijada): "Arma. Código. Cobra. Recibo." en tipografía gigante, una palabra por paso, mientras el ticket viaja | Noche | El flujo único de Vendra | Claridad | Fijada y ligada al scroll, 4 pasos | Jeton 4 + RappiPay |
| 3 | **Pruébalo**: PosDemo dentro de un marco de dispositivo | Nube | Que funciona de verdad | Confianza | Demo interactiva; el resto quieto | Jeton 5 |
| 4 | **Todo lo demás**: sin internet, roles, varios puntos, inventario, cierre y arqueo, factura electrónica | Noche | Que cubre la operación completa | Solidez | Objetos esféricos o fichas que se ordenan al hacer scroll, cada una abre su detalle | Shopify Editions |
| 5 | **Prueba**: cifras y comercios reales (si se aprueban); si no, segmentos y la garantía de soporte | Voltaje | Que otros ya lo usan | Confianza | Contadores que se detienen en el dato real | — |
| 6 | **El equipo detrás**: FlightDev, FleetTrack Pro, desarrollo y automatización, caso AG Cleaning | Noche | Que hay un equipo que también construye a la medida | Respaldo | Titular "flightdev" gigante con el avión de papel; entradas escalonadas | Shopify Editions (titular "UNIFIED") |
| 7 | **Cierre**: pedir demo / hablar con el equipo | Voltaje | El siguiente paso | Decisión | Vendi saluda (Lottie) | — |

Ocho escenas superan las seis recomendadas para relatos con scroll; solo la 2 es fijada, las demás son secciones de lectura normal, así que el riesgo de abandono es bajo. Si las pruebas muestran caída antes de la 5, se fusionan 4 y 5.

## Lo que se retira

- El concepto "carta aeronáutica": relieve de la cordillera, waypoints, instrumentos, `Radar`, `FlightTour`, `Flyover`, `Terrain` en el home, y la imagen `flightdev-hero.webp`.
- Archivo condensada e IBM Plex Mono (se reemplazan por la tipografía oficial de Vendra).
- La regla "sin tarjetas, radio de 3 px": las tarjetas de interfaz vuelven porque representan la app.
- El avión de papel queda solo como firma de FlightDev (escena 6, header, footer).

## Cambios a las reglas automáticas (`src/design/slop.test.ts`)

| Regla | Ahora | v4 | Motivo |
|---|---|---|---|
| Aparición al hacer scroll (`data-reveal`) | 0 | Se reemplaza por una lista blanca de escenas con movimiento coreografiado | La v4 sí anima entradas, pero cada una con su objeto y su motivo |
| Titular con máscara (`MaskLines`, `data-mask`) | 0 | Se mantiene en 0 | Las entradas son de objetos, no de titulares |
| Titular a dos colores | 0 | Se mantiene en 0 | "Arma. Código. Cobra." usa un color por palabra completa, no un acento dentro de una frase; se agrega un caso de prueba que lo distinga |
| Cursor con brillo, pulsos, marquesinas, texto con degradado, guion largo, flecha como glifo | 0 | Se mantienen en 0 | Siguen siendo lo que hace ver genérico un sitio |
| Tres columnas iguales | 1 | Se mantiene | — |

Las decisiones quedan registradas en `docs/adr/ADR-005-direccion-v4-producto-protagonista.md`.

## Plan de implementación

### Fase 0: preparación (medio día)
1. Resolver el trabajo sin commit en `page.tsx`, `SiteHeader.tsx` y `fx.ts` (commit o descarte, lo decide el equipo).
2. Rama `redesign/v4`.
3. Instalar GSAP (con ScrollTrigger). Lenis se descartó: el scroll nativo basta (ADR-005). `lottie-web` para Vendi llega en la fase 2, cuando una escena lo use.
4. Tokens nuevos en `globals.css` a partir del sistema de marca de Vendra; fuentes con `next/font`: Space Grotesk, Figtree, JetBrains Mono.
5. Actualizar `slop.test.ts`, `FLIGHTDEV_ART_DIRECTION.md`, `FLIGHTDEV_DESIGN_SYSTEM.md`, el presupuesto de rendimiento y escribir el ADR-005.

### Fase 1: corte vertical (1 a 2 días), **punto de aprobación**
Construir solo el hero (escena 0) y el viaje de la venta (escena 2) en una ruta de vista previa `/v4` (sin indexar), con el home actual intacto en producción. Revisión visual con agent-browser en 390, 768, 1280 y 1440 px. **No se sigue sin aprobar este corte**: es donde se valida si el nivel visual llega a las referencias.

### Fase 2: resto de escenas (2 a 3 días)
Escenas 1, 3, 4, 5, 6 y 7 en `/v4`. Una carpeta por escena en `src/components/home-v4/` (página → escenas → componentes); la animación vive en un hook por escena con `gsap.context()` y `matchMedia` para reducir movimiento y limpieza al desmontar.

### Fase 3: cambio del home y limpieza (1 día)
`/v4` pasa a ser `/`. Se eliminan los componentes del home anterior que queden sin uso (`Radar`, `landing.module.css`, `flightdev-hero.webp`, `FlightTour`, `Flyover` y los de `components/home/` sin referencias). Header y footer con la nueva tipografía.

### Fase 4: páginas internas a intensidad 6 (2 a 3 días)
Primero `/productos/vendra` (reutiliza escenas 2 y 3), luego `/productos/fleettrack`, servicios, contacto, nosotros, casos, blog y legales. Mismo sistema, menos movimiento.

### Fase 5: control de calidad
- `visual-qa` con agent-browser: cuatro anchos, teclado, foco, contraste, reducir movimiento, sin WebGL.
- Rendimiento: LCP ≤ 2,5 s con el titular como LCP; CLS ≤ 0,1; INP ≤ 200 ms; JS transferido ≤ 260 KB (sube de 190 KB por GSAP y Lottie; se revisa en el corte vertical).
- `npm run build` y `npm test` en verde.

## Material gráfico pendiente

| Recurso | Estado | Quién |
|---|---|---|
| Tarjetas de interfaz de Vendra | Se reconstruyen en código a partir de los componentes reales de `pos.pirotecnia` | Implementación |
| Vendi en las poses del guion (agobiado, señala, celebra, saluda) | Existen 6 expresiones y 9 poses; "agobiado" puede faltar | Revisar con quien diseñó a Vendi |
| Rombo 3D de Vendra | Se construye con CSS 3D o WebGL propio a partir del símbolo (dos triángulos); three.js solo si no alcanza | Implementación |
| Capturas reales de la app con datos de prueba | En el backlog (CONT-2); el repo `vendra-content` ya tiene la canalización de capturas | Equipo Vendra |
| Fotografía de comercios reales usando Vendra (opcional, como Jeton) | No existe | Equipo comercial, con autorización de los clientes |

## Preguntas abiertas (necesitan respuesta antes de la fase 1)

1. **Cifras y clientes**: ¿hay datos reales publicables (comercios activos, ventas procesadas, puntos de venta) y clientes que autoricen su nombre o logo? Sin eso, la escena 5 se diseña sin cifras.
2. **Titular del hero**: "Vende en el piso. Cobra en la caja." es una propuesta a partir del flujo real; ¿hay un mensaje de marca ya definido?
3. **Factura electrónica**: hay componentes de factura fiscal en la app; ¿se puede afirmar en la página que Vendra emite factura electrónica DIAN?
4. **FleetTrack en el home**: ¿se queda en la escena 6 como segundo producto, o pasa solo a `/productos`?
5. **Precios**: ¿se publican planes, o el único camino es pedir la demo?
