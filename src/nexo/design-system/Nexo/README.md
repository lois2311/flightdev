## Marca y arquitectura

- **flightdev** es la casa matriz de tecnología. Respalda y construye, pero no es protagonista frente al cliente: aparece solo como endoso "by flightdev" (login, pantalla de carga, footer web, contratos, facturas). Su marca vive en el sistema VENDRA Design System; aquí se usa tal cual.
- **nexo** es la marca de flightdev para el mundo automotriz: talleres y flotas. Nombre: *nexo* = unión. Es el punto donde se encuentran el vehículo, el taller que lo repara y la flota que lo opera. Línea de marca: **"Del ingreso a la entrega."**
- **Productos** (lo que el cliente compra y usa):
  - **Nexo Taller**: gestión completa del taller: CRM, recepción, diagnóstico, cotización, reparación y entrega. Producto insignia; usa el acento de nexo (Chispa).
  - **FleetTrack**: control de flotas: vehículos, conductores, turnos, daños con IA, mantenimiento. Conserva su nombre y su monograma F, ahora endosado "by nexo". Acento propio: Ruta `product-fleettrack`.
- Jerarquía visible: producto grande → "by nexo" pequeño. nexo grande → "by flightdev" pequeño. Nunca tres niveles en la misma pieza: en un producto no aparece flightdev, salvo en contratos y facturas.
- Escritura: el wordmark va en minúscula (`nexo`); en texto corrido escribe "Nexo" con mayúscula inicial, "Nexo Taller" y "FleetTrack" (camel case, sin "Pro"; Pro queda como nombre de plan). flightdev siempre en minúscula.

## Logo

- **Símbolo "El puente"**: una N de dos pilares (`fd-azul-vuelo` u `neutral-hueso`) unidos por una banda diagonal en Chispa `nexo-chispa`, que es también una carretera: lleva tres trazos de línea divisoria (`neutral-hueso` sobre fondo claro, `neutral-noche` en reversa). Los pilares son Taller y Flota; la banda es el nexo y el camino que recorre cada vehículo. Se construye en una retícula de 100: pilares de 22 de ancho y 80 de alto, separados 28; la banda corre de la esquina superior interior del pilar izquierdo a la inferior interior del derecho, con 36 de alto vertical; los trazos siguen su eje, con 3,2 de grosor y espacios iguales. Mismo lenguaje que el avión de flightdev y el rombo de VENDRA: polígonos planos de dos tintas, sin degradados.
- **Wordmark**: "nexo" en Space Grotesk Bold, tracking −4 %, convertido a curvas. La "o" es una rueda: llanta en la tinta del wordmark, rin en Chispa, cinco tuercas y maza en la tinta. La altura de la "x" queda centrada en el símbolo, que mide 1,5 veces esa altura. La rueda solo vive en el logo completo de nexo; en "nexo taller" y en el endoso "by nexo" la "o" es normal, porque a ese tamaño la rueda no se lee.
- **Versiones** (`assets/Nexo/`): `nexo-logo-horizontal` (principal), `nexo-logo-endorsed` (con "by flightdev", para login, carga, web), `nexo-symbol` (app, favicon, avatar), `nexo-app-icon` (tile Noche con radio `radius-tile`), `nexo-symbol-mono` (una tinta `neutral-ink-mono`, trazos calados en el blanco del papel: impresión térmica, grabado, sellos). Cada una tiene su `-reverse` para fondos Noche y Superficie.
- **Monogramas de producto** (`assets/Productos/`): comparten la retícula de 64 del favicon original de FleetTrack: tile con radio 14, trazos de 8, terminales en chevron y el punto de control abajo a la derecha. **F** de FleetTrack (original, sin tocar) sobre Ruta con tinta blanca; **T** de Nexo Taller sobre Chispa con tinta Noche: la barra superior es el elevador, el tallo la columna, el punto el control de cada vehículo.
- **Usos incorrectos**: no cambies los colores de la banda ni de los pilares fuera de las versiones dadas; no quites ni muevas los trazos de la carretera; no conviertas la rueda en un círculo plano ni la pongas en otra letra; no pongas Chispa sobre Chispa; no gires, inclines ni contornees el símbolo; no agregues sombras ni degradados; no reescribas el wordmark en otra fuente; no pongas la F o la T fuera de su tile; no uses el logo de nexo en el header de un producto.

## Contenido y voz

- **Voz: Clara · Experta · Del lado del taller.** Hablamos como un jefe de taller con buena letra: frases cortas, verbo primero, cifras exactas. Tuteo ("tú"), español de Colombia, sin jerga de software ni códigos de error.
- Sí: "Vehículo recibido. Bahía 3." — No: "El proceso de recepción ha sido completado exitosamente."
- Sí: "Falta la aprobación del cliente. Enviar cotización por WhatsApp." — No: "Error 403: acción no permitida en el estado actual."
- Sí: "KLM 482 lleva 3 días esperando repuesto." — No: "Se detectó una demora en la orden."
- Sí: "Del ingreso a la entrega." · "Cada vehículo, a la vista." · "Tu taller y tu flota, conectados." — No: "La solución integral de gestión automotriz para su negocio."
- **Formatos**: pesos `$1.840.000` (punto de miles, sin decimales; con decimales `$12.500,50`); kilometraje `45.210 km`; placas en mayúscula con espacio `KLM 482`; órdenes `OT-0482`; fechas `lun 7 dic` en interfaz y `07/12/2026` en documentos; hora en 24 h `09:42`.
- **Mayúsculas**: oraciones normales en títulos y botones. Las líneas de metadatos van en `label` (mono, MAYÚSCULA, separador `·`): `OT-0482 · BAHÍA 3 · 09:42`.
- **Emoji**: nunca en la interfaz. Glifos permitidos: `·` `×` `→` `−`.

## Color

- Las neutras son de la familia flightdev (las mismas de VENDRA): Noche, Superficie, Hueso, Niebla en oscuro; Nube, blanco, Azul Vuelo y Pista en claro. Lo que distingue a nexo es **Chispa** `nexo-chispa`: naranja de taller, de señal y de chispa de encendido, que contrasta con el azul de flightdev.
- **Tema oscuro (Noche)** es el predeterminado: tablero del taller, tablet en bahía, app del conductor. **Tema claro (Día)** para recepción, reportes, cotizaciones e impresión. Cambia con `data-theme="dark" | "light"`.
- Usa los tokens semánticos: `bg-app`, `surface-card`, `surface-selected`, `border-subtle`, `border-control`, `text-primary`, `text-secondary`, `accent`, `accent-text`, `text-on-accent`. La paleta cruda (`nexo-*`, `fd-*`, `neutral-*`, `product-*`) es solo para logos y piezas de marca.
- Chispa es relleno: botón primario, pestaña activa, progreso de la OT. Encima va siempre `text-on-accent` (Noche, 6,1:1), nunca blanco. Como texto, usa `accent-text` (Chispa profunda en claro).
- Dentro de FleetTrack pon `data-product="fleettrack"` en el contenedor: `accent` pasa a Ruta y `text-on-accent` a blanco.
- Estados: `success-*`, `warning-*` (ámbar, más claro que Chispa), `danger-*` (rosado-rojo, distinto de Chispa), `info-*`. El estado siempre se escribe; el color nunca va solo.
- Foco de teclado en azul `focus-ring`, nunca en Chispa: así el foco no se confunde con lo seleccionado.

## Tipografía

- **Space Grotesk** (`display`, compartida con VENDRA y FleetTrack): logo, títulos y cifras grandes de marketing. Estilos `display-xl`, `display-lg`, `title`, `heading`.
- **Figtree** (`ui`, la tipografía de interfaz de flightdev): todo el texto de la app. Estilos `body-lg`, `body`, `body-strong`, `body-sm`, `button`.
- **JetBrains Mono** (`mono`, compartida con la familia): placas, kilometraje, códigos de OT, VIN, horas, dinero y etiquetas. Estilos `label`, `data`, `data-lg`, `placa`. Cifras tabulares siempre.
- La serif editorial que tuvo FleetTrack (Instrument Serif, luego Fraunces) queda fuera del sistema nexo: el tono es operativo.

## Fundamentos visuales

- **Fondos** planos. Sin degradados, texturas ni glow. El "hero" de la marca es un campo grande de Noche con el símbolo o una pieza de Chispa.
- **Fotografía**: solo real, de talleres y vehículos reales (manos, herramientas, bahías, tableros), luz natural, sin filtros. Nada de bancos de imagen con gente posando. Nunca bajo el logo ni con texto encima sin un campo sólido.
- **Esquinas**: `radius-md` en botones e inputs, `radius-lg` en tarjetas, `radius-xl` en modales, `radius-pill` en píldoras, `radius-tile` en monogramas e íconos de app.
- **Bordes y sombras**: bordes de 1 px (`border-subtle`, `border-control` en controles), sin sombras en la interfaz. `shadow-overlay` solo para lo que flota: modal, menú, hoja inferior.
- **Espaciado**: escala de 4 (`space-1` … `space-8`). Tarjeta: `space-4` de padding y `space-3` de gap. Página: `space-5` en móvil, `space-6` en escritorio.
- **Tamaños táctiles**: 40 px por defecto (`control-md`), 48 px en móvil (`control-lg`), 56 px en la tablet de la bahía y la app del conductor (`control-touch`): se opera con guantes y manos sucias.
- **Movimiento**: corto y lineal, 120–200 ms, sin rebotes. La barra de `EtapasOT` puede avanzar con una transición de 200 ms; nada más se anima solo.
- **Estados interactivos**: hover = `surface-selected` en filas y botones secundarios; presionado = `accent-pressed`; deshabilitado = 45 % de opacidad; seleccionado en listas = `surface-selected`.

## Iconografía

- **Lucide** (lo que ya usa FleetTrack, `lucide-react`): contorno de 1,75 px, 20 px en interfaz, 16 px en tablas, color `currentColor` heredado del texto.
- Íconos de dominio de Lucide recomendados: `car`, `truck`, `wrench`, `gauge`, `clipboard-check`, `camera`, `fuel`, `map-pin`, `calendar-clock`, `receipt`.
- Los únicos pictogramas propios son el símbolo nexo y los monogramas F y T. No uses emoji ni íconos rellenos mezclados con contorno.

## Archivos

- `tokens.json` (fuente de verdad) y `tokens.css` (variables `--nombre`); `components/bundle.css` carga las fuentes de Google y define las clases `nx-*`.
- Componentes: `Marca`, `Button`, `Badge`, `Placa`, `EtapasOT`, `TarjetaOT`, cada uno con su guía y vista previa en `components/<Nombre>/`.
- Logos en `assets/Nexo/` y `assets/Productos/`, cada grupo con su README de uso.
