# ADR-007: Páginas de producto con pantallas reales

Fecha: 2026-12-23. Estado: aceptada. Continúa ADR-005 y ADR-006.

## Contexto

`/productos/vendra` y `/productos/nexo` mostraban maquetas dibujadas en código. No se parecían al producto ni probaban nada. El negocio pidió fotos reales, funciones reales y una dirección visual a la altura de la portada, sin que toda la página dependiera de Blender.

## Decisión

1. **Toda pantalla es una captura del producto corriendo con datos de ejemplo.** No se redibuja ninguna interfaz. Lo interactivo (la caja de Vendra, la aprobación de Nexo) se juega sobre las capturas, con controles HTML encima.
2. **Blender solo abre la página.** Cada producto tiene una película de papel de 121 cuadros (61 en celular) que avanza con el scroll: `components/product/ProductFilm`. Usa el mismo principio que la portada, en un motor aparte y más pequeño.
3. **El cuerpo usa fotos generadas con Google Flow.** La pantalla del equipo se genera en un color plano y `docs/video/productos/foto.py` pone ahí la captura real. Son escenas ilustrativas: así lo dice la página, y nunca se presentan como clientes.
4. **Los campos de color alternan** entre película, foto, papel claro y noche, para que cada sección se distinga sin adornos.
5. **Sin capturas de FleetTrack.** Se cuenta con texto hasta tener pantallas propias con datos de ejemplo.
6. **Sin JavaScript o con movimiento reducido** todo se apila y se lee: fotos, textos y pantallas.

## Consecuencias

- Si cambia la interfaz del producto hay que volver a capturar y correr `python docs/video/productos/publicar.py <carpeta de trabajo>`.
- El tablero de Nexo se acerca con un recorte ampliado de la misma foto (`publicar.py … cerca`), así la captura queda dentro del marco del monitor en cualquier pantalla.
- Las carpetas `public/papel/<producto>-v1` se guardan un año en el navegador: una película nueva necesita una carpeta nueva (`-v2`).
- Los nombres de personas, placas y negocios de las capturas son inventados. Ninguna captura puede traer datos de un cliente.
- La investigación de mercado que sustenta títulos y preguntas está en `docs/seo/COMPETIDORES_VENDRA_NEXO.md`.
