# ADR-006: portada de papel, cotizador y menú visible

22 de diciembre de 2026. Reemplaza las decisiones 12 (cambio de avión a rombo, solo en el menú), 27 (puerta en `/`) y 29 (salida de Vendra) del ADR-005. Lo demás de ese ADR sigue vigente.

## Decisiones

1. **La portada es una hoja que se pliega con el scroll** (`home/PaperStage.tsx`, `home/paperStageMotion.ts`): recibo de Vendra, avión de FlightDev, orden de Nexo Taller. En pantallas anchas el scroll elige el cuadro; en pantallas altas un video avanza de escena en escena; con movimiento reducido son tres imágenes fijas.
2. **La hoja termina en el cotizador** (`home/QuoteBuilder.tsx`): producto, plan y forma de pago, con salida a WhatsApp y a PDF.
3. **Un solo tarifario:** `src/content/pricing.ts`. Mientras `PRICES_APPROVED` sea `false`, los montos solo se ven con `next dev`; en producción dice «A cotizar» y los montos no viajan al navegador.
4. **El menú muestra los productos con sus logos oficiales.** En la portada saltan a cada escena; en las demás páginas de FlightDev llevan a cada página. «Cotizar» queda visible en la portada también en celular.
5. **Dentro de un producto, su logo va solo,** con «Inicio» al lado para volver. Respeta el manual de Vendra: su encabezado no nombra a FlightDev.
6. **Los cuadros viven en `public/papel/v1`** y se guardan un año en caché. Una película nueva va en `v2`.

## Consecuencias

- `home/Door.tsx` y `home/door.module.css` quedan sin uso.
- La portada pesa cerca de 7 MB en computador y 1,5 MB en celular, por encima del presupuesto de `FLIGHTDEV_PERFORMANCE_BUDGET.md`. Los cuadros cargan después de mostrar la página, y quien tiene ahorro de datos recibe solo una parte.
- Los logos salen de `pos.pirotecnia/public/brand` y `TALLER/apps/web/public/brand`. El de FlightDev solo existe en PNG (`vendra-content/brand/flightdev`); conviene tener el vector.
