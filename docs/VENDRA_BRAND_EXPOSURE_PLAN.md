# Vendra — Plan de exposición de marca (SEO, IA y analítica)

Objetivo: cuando alguien a quien le recomendaron Vendra la busque en Google o le pregunte a un asistente de IA, la primera respuesta sea Vendra POS. Segundo objetivo: aparecer en búsquedas genéricas de "sistema POS Colombia".

## 1. Diagnóstico (29 nov 2026)

- **"Vendra" no tiene presencia indexada hoy.** Una búsqueda de "Vendra POS Colombia" no devuelve nada nuestro.
- **Riesgo de confusión con Vendty**, un POS de Bogotá con nombre casi igual. Google puede corregir "Vendra" → "Vendty" mientras no tengamos señales de marca propias. Todo lo de este plan va a reducir ese riesgo.
- **Vendra vive en `flightdev.dev/productos/vendra`.** Google muestra el nombre del sitio ("FlightDev"), no "Vendra". Para una búsqueda de marca, el dominio propio es la señal más fuerte que existe.
- La base técnica es buena: páginas estáticas, metadata por página, sitemap, JSON-LD, Open Graph y captura de UTM ya estaban.

## 2. Lo que quedó implementado en el código

| Qué | Dónde |
|---|---|
| Vercel Web Analytics (sin cookies, no requiere banner) | `src/app/layout.tsx` |
| Eventos (`lead_created`, `view_product`, `click_demo`…) a GA4 + Vercel + Meta | `src/lib/analytics.ts` |
| Meta Pixel, solo tras aceptar cookies; `PageView` en cada navegación; `Lead`, `ViewContent`, `Contact` | `src/components/site/Analytics.tsx` |
| Visitas desde ChatGPT, Perplexity, Gemini, Copilot y Claude se guardan con `medium = ai` en el lead | `src/lib/attribution.ts` |
| Título de Vendra empieza por la marca; H1 incluye "Vendra POS" | `src/content/products.ts`, `Hero.tsx` |
| JSON-LD con `brand`, `alternateName` (Vendra, POS Vendra…), `featureList`, audiencias | `src/lib/seo.ts` |
| `sameAs` de la organización desde `NEXT_PUBLIC_SAME_AS` | `src/config.ts` |
| Verificación de Bing Webmaster Tools (`NEXT_PUBLIC_BING_VERIFICATION`) | `src/app/layout.tsx` |
| `/llms.txt`: resumen para asistentes de IA, generado del mismo contenido del sitio | `src/app/llms.txt/route.ts` |
| Enlace corto `flightdev.dev/vendra` → página de Vendra (301) | `next.config.ts` |
| Política de cookies actualizada (Meta Pixel y Vercel Analytics) | `src/app/politica-de-cookies/page.tsx` |
| Speed Insights: Core Web Vitals de usuarios reales (los mismos datos con los que Google ordena resultados) | `src/app/layout.tsx` |
| `lead_created` enviado a Web Analytics **desde el servidor**, solo para leads reales (no spam ni duplicados), con `product`, `medium` y página de llegada | `src/lib/leads/intake.ts` |
| Custom Metrics: `leads.created` (por producto y canal), `leads.requests` y `leads.duration_ms` (por resultado) | `src/lib/leads/intake.ts`, `src/app/api/leads/route.ts` |

## 2b. Cierre de ventas (implementado)

- Botón flotante de WhatsApp (573155508627 hasta tener la línea corporativa: `NEXT_PUBLIC_WHATSAPP_NUMBER`), con mensaje según la página. Se oculta en el hero y sobre el formulario. Cada clic cuenta como `click_contact` / Meta `Contact`.
- Formulario: WhatsApp obligatorio, correo opcional. Migración `supabase/migrations/0002_phone_first_leads.sql` (deduplica por celular cuando no hay correo).
- Aviso inmediato de cada lead nuevo por correo (Resend) a `LEADS_NOTIFY_TO`, con enlace para responder por WhatsApp en un toque.
- Confirmación con botón de WhatsApp y, si existe `NEXT_PUBLIC_BOOKING_URL`, botón para agendar la demo.
- FAQs de objeciones: cómo pasar los productos y qué se necesita de la DIAN.
- Precio de entrada (`VENDRA.priceFrom`) y testimonios (`VENDRA.testimonials`) en `src/content/products.ts`: se muestran solo cuando se llenan con datos reales.

## 3. Activación (esta semana, sin código)

1. **Vercel (plan Pro):**
   - *Analytics → Enable* (visitas, eventos personalizados y filtros por UTM).
   - *Speed Insights → Enable*.
   - *Observability Plus* para consultar las Custom Metrics (`vc metrics leads.created --aggregation sum --group-by medium --since 30d`). Cada `metric()` cuesta como un evento de Observability (US$1,20 por millón): con el volumen de leads es despreciable.
   - En Web Analytics, filtrar el evento `lead_created` por `medium` es el reporte de "de dónde vienen los clientes".
2. **Variables en Vercel (Production):** `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`, `NEXT_PUBLIC_SAME_AS` (cuando existan los perfiles del punto 5). Redesplegar.
3. **Google Search Console:** propiedad de dominio, enviar `sitemap.xml`, *Inspeccionar URL → Solicitar indexación* de `/productos/vendra` y `/`.
4. **Bing Webmaster Tools:** importar desde Search Console y activar IndexNow. ChatGPT Search y Copilot se alimentan del índice de Bing.
5. **Vercel Firewall:** no activar el bloqueo de bots de IA. GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot y Google-Extended deben poder leer el sitio (el `robots.txt` ya los permite).
6. **Meta Business:** crear el píxel, verificar el dominio y marcar `Lead` como evento de conversión.
7. **GA4:** crear un grupo de canales "IA" con origen que contenga `chatgpt|perplexity|gemini|copilot|claude`.

## 4. La decisión más importante: dominio propio para Vendra

Comprar `vendra.co` o `vendra.com.co` (si no están, `vendrapos.co` o `vendrapos.com`) y servir Vendra ahí.

- El dominio exacto es la señal de marca más fuerte para la búsqueda "Vendra" y hace que Google muestre "Vendra" como nombre del sitio.
- Es lo que la gente escribe después de una recomendación.
- **Hacerlo antes de conseguir enlaces y reseñas**, para que todo apunte a la URL final.
- Técnicamente es barato: mismo proyecto Next, el dominio apunta a las rutas de Vendra y `/productos/vendra` redirige con 301 al nuevo dominio. Hay que actualizar `SITE_URL` para esas páginas, el sitemap y el canonical.

## 5. Construir la entidad "Vendra" (Knowledge Graph)

Google y los asistentes recomiendan lo que pueden identificar como una entidad clara. Crear, con el mismo nombre ("Vendra POS"), logo y frase descriptiva en todos:

- **Perfil de Empresa de Google** "Vendra POS", categoría *Empresa de software*, con área de servicio (Colombia o ciudades donde atienden). Es el panel que aparece a la derecha en la búsqueda de marca.
- LinkedIn (página de producto o empresa), Instagram y Facebook `@vendrapos` (Facebook es necesario para anuncios de Meta), canal de YouTube con la demo de una venta completa.
- Wikidata (elemento "Vendra POS", instancia de *software de punto de venta*, desarrollador FlightDev, país Colombia) y Crunchbase.
- Pegar todas esas URLs en `NEXT_PUBLIC_SAME_AS`.

Frase única para todas partes:
> Vendra POS es el sistema de punto de venta colombiano que separa vender de cobrar, con factura electrónica DIAN.

## 6. El canal que ya tienen: cada recibo es publicidad

Vendra emitió **+5.000 facturas en un mes**. Cada recibo térmico y PDF puede llevar al pie:

> Hecho con Vendra POS · flightdev.dev/vendra

con un QR a `https://flightdev.dev/vendra?utm_source=recibo&utm_medium=pos&utm_campaign=hecho-con-vendra`. Es exposición gratuita frente a dueños de otros comercios que compran en los clientes de Vendra (decisión de producto en el repo de Vendra; que el cliente pueda desactivarlo).

## 7. Programa de referidos medible

La búsqueda que más importa (alguien recomendado) hoy llega como "directo" u "orgánico". Para atribuirla:

- A cada cliente, un enlace propio: `flightdev.dev/vendra?utm_source=referido&utm_medium=referral&utm_campaign=<nombre-cliente>`.
- Pedirles que recomienden diciendo **"Vendra POS"** (no solo "Vendra") para evitar la confusión con Vendty.
- Siguiente paso de producto: campo opcional "¿Quién te recomendó?" en el formulario de demo.

## 8. Convención UTM

Todo en minúsculas, con guiones, sin tildes.

| Canal | utm_source | utm_medium | utm_campaign |
|---|---|---|---|
| Bio de Instagram | instagram | social | bio |
| Publicación orgánica | instagram / facebook / linkedin | social | `<tema>-<aaaa-mm>` |
| Anuncios Meta | facebook / instagram | paid-social | `{{campaign.name}}` (parámetro dinámico de Meta) |
| Google Ads | google | cpc | `<campaña>` (o auto-tagging) |
| WhatsApp comercial | whatsapp | chat | `<vendedor>` |
| Firma de correo | email | signature | equipo |
| Recibos de Vendra | recibo | pos | hecho-con-vendra |
| Referidos | referido | referral | `<cliente>` |
| Ferias y eventos (QR) | evento | offline | `<evento>-<aaaa>` |

La atribución de primera visita se guarda con cada lead en Supabase.

## 9. Pauta: ser el primero desde el día uno

El orgánico tarda semanas. Mientras tanto:

- **Campaña de Google Ads de marca** con "vendra", "vendra pos", "pos vendra" en concordancia exacta y de frase, segmentada a Colombia. Es barata (nadie más puja por la marca) y protege el primer lugar.
- **Retargeting en Meta** a visitantes de `/productos/vendra` que no pidieron demo (requiere el píxel y el consentimiento).

## 10. Contenido para búsquedas genéricas

Una página o artículo por intención, solo con contenido real del producto:

- **Por segmento:** POS para ferretería, minimercado, restaurante y cafetería, distribuidora. Cada una con el flujo de venta de ese negocio y una pregunta frecuente propia.
- **Por función:** POS con facturación electrónica DIAN; POS que funciona sin internet; POS con Nequi y Daviplata; cierre y arqueo de caja.
- **Comparativas honestas:** Vendra frente a Siigo POS, Alegra, Loggro y Vendty. Qué hace distinto (venta separada del cobro, acompañamiento directo) y cuándo conviene otra opción. Son las páginas que más usan los asistentes de IA para recomendar.
- **Blog:** el backlog de `FLIGHTDEV_SEO_STRATEGY.md`, más "cómo reducir filas en la caja" y "qué pide la DIAN para facturar en un POS".

## 11. Posicionamiento en asistentes de IA (GEO)

ChatGPT, Perplexity, Gemini y Claude recomiendan lo que aparece mencionado en fuentes que ellos leen. Por orden de impacto:

1. **Directorios de software con reseñas reales:** Capterra Colombia, GetApp, G2 y Software Advice. Pedir reseñas a los clientes actuales.
2. **Listas de "mejores sistemas POS en Colombia":** contactar a medios de tecnología y pymes (Enter.co, Impacto TIC, blogs de contadores) y ofrecer acceso de prueba.
3. **Comparativas propias** (punto 10) con datos concretos y frases que se puedan citar.
4. **YouTube:** la demo de una venta completa, con título "Vendra POS: así se vende y se cobra".
5. **Comunidades:** grupos de comerciantes, Reddit r/Colombia y foros de contadores. Responder preguntas, no hacer spam.
6. `llms.txt` y el índice de Bing (ya cubiertos).

**Medición mensual:** hacer las mismas 10 preguntas en ChatGPT, Perplexity, Gemini y Claude ("¿qué sistema POS me recomiendas para una ferretería en Colombia?", "¿qué es Vendra POS?") y registrar si mencionan a Vendra y con qué fuente. Revisar también los leads con `medium = ai`.

## 12. Prueba social

- Casos de éxito reales en `/casos-de-exito` (nombre del negocio, ciudad, qué cambió) con el permiso del cliente.
- Cuando existan reseñas verificables en el sitio, agregar `aggregateRating` al JSON-LD. Antes no: Google penaliza las valoraciones inventadas.

## 13. Indicadores y calendario

| Plazo | Meta |
|---|---|
| Semana 1 | Analítica activa, Search Console y Bing verificados, campaña de marca en Google Ads, decisión de dominio |
| Día 30 | `/productos/vendra` indexada; primero en "vendra pos"; perfiles de marca creados; 5 reseñas en Capterra |
| Día 60 | Primero orgánico en "vendra" en Colombia; panel de Perfil de Empresa visible; 2 comparativas y 4 páginas por segmento publicadas |
| Día 90 | Vendra mencionada por al menos 2 asistentes de IA en búsquedas de POS en Colombia; leads con atribución `referido` y `ai` en el reporte |

Revisar Search Console cada semana (consultas de marca, CTR, posición) y Vercel Analytics y GA4 cada mes (leads por fuente).
