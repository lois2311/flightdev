# ADR-005: dirección v4, Vendra como protagonista del home

Estado: aceptada (fase 1 en la ruta de vista previa `/v4`). Fecha: 2026-11-29.

## Contexto

La v3 (carta aeronáutica y vuelo en WebGL) vendía al estudio en abstracto. Vendra es el producto probado y debe abrir el sitio. Las referencias aprobadas (Razorpay X, Jeton, Shopify Editions, RappiPay) piden tipografía grande, objetos de interfaz reales y transformaciones con el scroll. Detalle en `docs/FLIGHTDEV_CREATIVE_DIRECTION_V4.md`.

## Decisiones

1. **Tipografía oficial de Vendra** (Space Grotesk, Figtree, JetBrains Mono) en lugar de Archivo e IBM Plex Mono. Por ahora solo se carga en `/v4` (`app/v4/layout.tsx`); pasa a la raíz en la fase 3.
2. **GSAP + ScrollTrigger** para la escena fijada y la entrada del hero. Es la única librería de animación; cada escena usa `gsap.context()` y `gsap.matchMedia()` con limpieza al desmontar.
3. **Sin Lenis.** El scroll nativo basta; el scroll suave peleaba con el trackpad y no aporta al relato.
4. **Rombo 3D en CSS** (octaedro de 8 caras con `clip-path`), no WebGL ni three.js: es el símbolo de Vendra visto de frente y pesa 0 KB de librería.
5. **Mejora progresiva en la escena del viaje:** el HTML es una lista de 4 pasos legible sin JS, en móvil y con reducir movimiento. Solo en escritorio con movimiento se agrega la clase que la convierte en escena fijada.
6. **Tarjetas de interfaz** reconstruidas de los componentes reales de `pos.pirotecnia`, con la venta de ejemplo compartida (`content/vendra-sample.ts`) y rotuladas como datos de ejemplo.
7. **El logo de Vendra nunca va sobre Voltaje** (su faceta lima desaparece): va sobre una placa Noche (variante POS), según `VENDRA_BRAND_SYSTEM.md`.
8. **Reglas anti-genérico:** no cambian en la fase 1. La v4 no usa `data-reveal`, máscaras de titular ni titulares a dos colores. Las entradas del hero usan `data-enter` y la escena usa GSAP; si una fase posterior necesita relajar una regla, se hace aquí con su motivo.
9. **`/v4` fuera del sitemap y con `noindex`**; `routes.test.ts` la excluye como vista previa hasta la fase 3.
10. **Navegación de cápsula con vidrio** (`components/home-v4/BrandNav.tsx`), pedida tras la fase 1. Reemplaza la prohibición de la v3 ("header de cápsula flotante con vidrio"): la cápsula aquí carga información (marca y sección activas), no es decoración. Siempre contrasta con el campo de debajo: tinta sobre Voltaje, vidrio ahumado sobre fondos oscuros, papel esmerilado sobre el campo claro de FlightDev.
11. **Contexto de marca por sección.** Cada sección declara `data-brand`, `data-nav-label` y `data-nav-field`; la sección bajo la navegación define la marca activa (`html[data-brand]`). En contexto Vendra la navegación, el menú y el CTA son solo de Vendra (el manual prohíbe "by flightdev" en encabezado y menú); en contexto FlightDev, solo de FlightDev. El hero de Vendra pasó de la variante de endoso a la variante POS.
12. **Morfología avión ↔ rombo** (`MorphMark.tsx`): las dos marcas son dos triángulos que comparten una arista (el pliegue del avión y el eje del rombo), así que el cambio de marca es una interpolación punto a punto con GSAP. En la navegación se dispara al cambiar de contexto; en la escena de FlightDev va ligado al scroll.
13. **Campo de FlightDev: Nube (día)** en lugar de Noche, para que el cambio de marca se vea también en el color de la página y no solo en el logo.
14. **Menú en `<dialog>` nativo** con `showModal()`: atrapa el foco, cierra con Escape y deja la página inerte sin código propio.

## Consecuencias

- JS de la ruta `/v4` sube por GSAP y ScrollTrigger; se mide en la fase 5 contra el presupuesto revisado (≤ 260 KB).
- Mientras dure la fase 1 conviven dos sistemas tipográficos; se resuelve al reemplazar el home.

## Fase 2 (2026-11-29)

15. **Vendi en React, no en Lottie.** `components/vendra/Vendi.tsx` es la versión tipada de `vendra-content/brand/vendi/app/react/Vendi.jsx` (7 KB, todas las expresiones y poses, respeta reducir movimiento). Reemplaza a `lottie-web` (~250 KB) en las escenas 1, 3 y 7. Si el componente original cambia, se copia de nuevo.
16. **Escena 3 interactiva de verdad.** "Pruébalo" es una caja que se usa: se escribe el código, se elige el medio de pago y se cobra, con el flujo de teclado de la caja real (Enter busca, Enter cobra). `PosDemo` (guionada) queda para `/productos/vendra`.
17. **Cierre sobre Noche, no Voltaje.** El cuerpo de Vendi es lima y desaparece sobre Voltaje; el campo Noche además separa el cierre de la escena de cifras.
18. **Cifras.** La escena 5 abre con "+5.000 facturas gestionadas en un solo mes", dato dado por el equipo (nov 2026); las demás cifras son hechos del producto. La factura electrónica (número DIAN y CUFE, vía Factus) se agrega a las funciones verificadas.

## Fase 3 (2026-11-29)

19. **La v4 es el home.** `/v4` se borra y redirige a `/`. Se elimina la v3 completa (tour de vuelo, terreno, avión de papel, `home/` antiguo, `showcase/`, `SiteHeader`, `flightplan.ts`). El trabajo sin commit de la landing v3 queda en `git stash` ("respaldo: landing v3 sin commit").
20. **Un solo lenguaje para todas las rutas.** `site/Scene.tsx` (campos nube, blanco, voltaje, noche) y `BrandPage` (marca y etiqueta de navegación) reemplazan los estilos por página. Los acentos y CTA salen de variables por campo y marca (`--accent`, `--cta-*` en `globals.css`), así un mismo componente funciona en FlightDev y en Vendra.
21. **Navegación por punto, no por observador.** `BrandNav` lee la sección bajo la cápsula con `elementsFromPoint` y toma marca, etiqueta y campo del ancestro más cercano. Funciona igual en el home y en las páginas internas sin registrar secciones.
22. **`/productos/vendra` en contexto Vendra de punta a punta**, con `SaleJourney` y `TryCaja` del home. `PosDemo` se elimina: la caja interactiva la reemplaza.
23. **Contenido retirado:** `/soluciones` (redirige a `/productos`) y `/recursos` (redirige a `/blog`), ambas páginas índice sin contenido propio.
24. **Pie de página Nube con la palabra `flightdev` gigante:** es el único lugar donde FlightDev respalda a Vendra en su página.
25. **Tipografías en el layout raíz** (Space Grotesk, Figtree, JetBrains Mono); desaparece el segundo sistema tipográfico que dejó la fase 1.
26. **"Para quién es Vendra" como historia con scroll** (`vendra/QueueStory.tsx`). Vendi atiende solo la hora pico, la fila crece, un cliente se va y, con Vendra, Vendi vende en el piso mientras la caja cobra con el código. El escenario es CSS `sticky` (no pin de GSAP), así funciona igual en móvil; el timeline lo mueven los textos. Con movimiento reducido el escenario cambia de estado por texto, sin desplazamientos. Los segmentos cierran la historia en tipografía grande. El letrero de la tienda cambia de negocio en cada paso.

## Fase 4: dos homes (2026-11-29)

27. **Opción A: puerta en `/` y dos homes.** La primera pantalla de `/` es un comparador (`home/Door.tsx`, referencias de 21st.dev "side by side slide" y "diff"): FlightDev (noche) es la capa base y Vendra (Voltaje) va recortada encima con `clip-path` en `--p`. En escritorio el divisor sigue el cursor; en táctil se arrastra el círculo o se toca un lado; con teclado es un `slider`. Inclinarse hacia un lado revela más de ese mundo y el rombo del círculo se pliega en avión al cruzar el centro. Al seguir bajando se entra al home de FlightDev (equipo, productos, caso, blog y "¿Por dónde seguimos?").
28. **El home de Vendra es `/productos/vendra`**, con las escenas que antes estaban en `/` (hero, historia de Vendi, venta, caja, funciones, cifras, DIAN, acompañamiento, preguntas y demo). Se eliminan `Problem` (la historia de Vendi lo cubre) y `Closing` (el formulario de demo cierra la página). Se conserva la URL por SEO.
29. **Navegación sin callejones.** En contexto Vendra el rombo de la barra lleva al home de Vendra y el menú termina en "Volver al inicio" (la puerta, sin nombrar FlightDev). En contexto FlightDev el menú abre con "Vendra POS". Cada home termina en un destino: el formulario de demo en Vendra y `NextSteps` en FlightDev.
