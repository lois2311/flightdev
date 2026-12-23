# 07 — Auditoría Independiente de Aceptación (Fase 1)

**Fecha:** 2026-12-08  
**Rol:** Revisión técnica independiente (Ingeniería, SEO Técnico, Analítica, CRO, QA Frontend y Seguridad)  
**Alcance:** Inspección directa de `git diff`, código fuente, pruebas, build de producción y HTML prerenderizado en `.next/server/app/`. Ningún archivo de aplicación fue modificado durante esta auditoría.

---

## 1. Dictamen General

**Veredicto: ACEPTACIÓN CONDICIONAL — Técnicamente implementada, NO lista para escalar medición ni campañas sin corregir 2 hallazgos P1 de analítica.**

Respondiendo la pregunta de cierre:

> **¿La Fase 1 está realmente preparada para producción o solamente está técnicamente implementada?**  
> En **arquitectura, SEO técnico, JSON-LD, `llms.txt` y honestidad comercial (sin datos fabricados)** está **lista para producción** (0 bloqueadores P0; `typecheck`, 67/67 tests y 30/30 rutas de `next build` pasan limpiamente). Sin embargo, en **analítica de conversión** presenta **2 defectos P1 reales** (inflación de `demo_request` en clics a ancla `#demo` + doble disparo de `Lead` en Meta Pixel, y fragmentación entre `click_contact` y `contact_click`) que distorsionarían los datos de conversión desde el primer día si se activan GA4/Meta Ads. Además, la **preparación operativa externa** (GBP, Bing Places, GSC, GA4, precios y testimonios reales) sigue pendiente del negocio.

---

## 2. Auditoría Arquitectónica

- **Fuente única de verdad (`src/config.ts`)**: Bien ejecutada. `BUSINESS`, `parseSameAs()`, `toSocialProfiles()` y `formatPhoneDisplay()` centralizan identidad, contacto y cobertura comercial sin introducir dependencias externas ni ciclos de importación.
- **Datos comerciales sin duplicación**: `VENDRA`, `NEXO` y `VENDRA_SEGMENTS` mantienen consistencia tipada. `getVendraConversionState()` evita lógica repetida en vistas.
- **Abstracciones**: `TrackSectionView.tsx` (26 líneas) es mínima y justificada para `pricing_view`. No hay sobre-ingeniería.
- **Responsabilidades y regresiones**:
  - Ninguna regresión en rutas existentes ni en la suite `slop.test.ts` (15/15 PASS).
  - Detalle menor en `QuickLead.tsx` (ver **P2-4**): mantiene textos de Vendra hardcodeados pese a recibir `product: Product`.
  - Detalle menor en `src/config.ts:53` (ver **P3-1**): `BUSINESS_PHONE_DIGITS` toma por defecto `WHATSAPP_NUMBER` y genera enlace `tel:`; si esa línea fuera solo WhatsApp y no atendiera voz, generaría fricción móvil.

---

## 3. Auditoría de SEO Técnico

Se inspeccionaron los **23 archivos `.html`** y los artefactos `.body` generados en `.next/server/app/`.

### Reconciliación exacta: 21 URLs en sitemap vs. 30 rutas generadas
No existe ningún problema ni página indexable faltante:
- **21 páginas HTML indexables** = 14 estáticas (`STATIC_ROUTES`) + 4 SSG de Vendra (`/productos/vendra/[rubro]`) + 3 SSG de blog (`/blog/[slug]`). Todas (21/21) están en `sitemap.xml` con canonical exacto.
- **+9 rutas/activos no indexables** generados por Next.js (`/_not-found`, `/_global-error`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image`, `/productos/vendra/opengraph-image` y sus variantes internas de metadata/RSC). Ninguno debe estar en `sitemap.xml`.

### Validación técnica
- **H1 único**: 1 `<h1>` en las 21 páginas indexables (verificado en HTML prerenderizado).
- **Canonicals y Open Graph**: presentes y coherentes en las 21 páginas indexables.
- **JSON-LD**: parseable (`JSON.parse`) sin errores y **0 `@id` duplicados** en todas las páginas.
  - `Organization` emite `Manizales, Caldas, CO`, `telephone`, `contactPoint` y `areaServed` regional + nacional.
  - `LocalBusiness` **NO se emite** en el build actual (correcto: `NEXT_PUBLIC_STREET_ADDRESS` está vacío). Confirmado por prueba unitaria que solo se activa cuando existe dirección física verificada.
  - `SoftwareApplication` omite `offers` al no existir precio aprobado.
- **Sitemap y Robots**: `robots.txt` permite `/`, bloquea `/api/` y declara `Sitemap: https://www.flightdevco.com/sitemap.xml`. `sitemap.xml` tiene 21 URLs y 0 referencias a `/productos/fleettrack`.
- **`llms.txt`**: 9.952 bytes, texto plano UTF-8, incluye ubicación verificada, cobertura comercial y rutas activas reales.
- **Imágenes**: 0 etiquetas `<img>` sin atributo `alt` en los 23 HTML inspeccionados.
- **Problemas detectados**: títulos/descripciones sobre el límite de truncamiento SERP en `/productos/vendra` (83 / 186 caracteres) y `/productos/nexo` (85 / 170 caracteres) (**P2-1**), y ausencia de enlace `@id` al `SoftwareApplication` en las 4 verticales de Vendra (**P3-4**).

---

## 4. Auditoría de Analítica

Se auditaron `src/lib/analytics.ts`, `src/components/site/Analytics.tsx`, `ClientFx.tsx`, `TrackSectionView.tsx`, `TrackView.tsx` y los 49 puntos de instrumentación en `src/`.

### Verificación punto por punto
1. **Momento semántico correcto — FALLA (P1-1)**: `demo_request` se dispara tanto en el envío exitoso de `LeadForm`/`QuickLead` como en simples clics a anclas `#demo` (`WhatsAppButton.tsx:46`, `productos/vendra/[rubro]/page.tsx:69`) y al botón de agenda (`LeadForm.tsx:87`). Un clic de scroll no es una solicitud de demo.
2. **Formularios fallidos — PASS**: ni `LeadForm.tsx` ni `QuickLead.tsx` disparan `lead_created` ni `demo_request` cuando la validación falla o `/api/leads` responde error; solo en `outcome.kind === 'sent'`.
3. **Eventos duplicados — FALLA (P1-1 y P1-2)**:
   - En Meta Pixel, `lead_created` y `demo_request` mapean ambos a `'Lead'`; al enviar un formulario se disparan **2 eventos `Lead` consecutivos** (y 3 si antes hicieron clic en `#demo`).
   - En navegación interna desde Home (`/`) hacia Vendra o Nexo, `Door.tsx:132` y `ProductPanels.tsx:17,30` disparan `view_product` al hacer clic y `TrackView.tsx` vuelve a disparar `view_product` al montar la página (**doble conteo**).
4. **`pricing_view` — PARCIAL (P2-3)**: la lógica de `TrackSectionView.tsx` usa `IntersectionObserver` + `useRef` + `disconnect()` correctamente (1 disparo por vista), pero **no existe prueba unitaria ni de integración** que lo valide.
5. **Funcionamiento sin GA4 — PASS**: `track()` es seguro sin `gtag`/`fbq`, en SSR y envuelto en `try/catch` (no bloquea navegación).
6. **Sin PII — PASS**: `sanitizeAnalyticsParams()` filtra `email`, `phone`, `name`, `firstName`, `lastName`, `message`, `company` y `undefined`.
7. **Consistencia de taxonomía — FALLA (P1-2)**: conviven `click_contact` (en `BrandNav.tsx:123`, `CtaBand.tsx:15`, `FlightDevScene.tsx:51`) y `contact_click` (en `SiteFooter.tsx` y `contacto/page.tsx`).
8. **Consentimiento de cookies — PARCIAL (P2-2)**: `Analytics.tsx` respeta consentimiento previo para cargar GA4 y Meta Pixel, pero `SiteFooter.tsx:72` solo muestra `CookiePreferencesButton` cuando `GA_ID` está presente, omitiendo `META_PIXEL_ID`.

### Separación de niveles de verificación
- **Pruebas unitarias ejecutadas**: solo validan `sanitizeAnalyticsParams()` y `track()` con mocks de `window.gtag` y `window.fbq` (`src/lib/analytics.test.ts`).
- **Pruebas de integración DOM/E2E**: **no existen** para `TrackSectionView`, `ClientFx`, `LeadForm` ni `QuickLead`.
- **Verificación externa real (GA4 DebugView / Meta Events Manager)**: **NO realizada** porque `NEXT_PUBLIC_GA_ID` y `NEXT_PUBLIC_META_PIXEL_ID` no están configurados. No se puede afirmar que GA4 esté recibiendo eventos en producción.

---

## 5. Auditoría de Conversión (CRO)

- **Ausencia de precios**: bien resuelta en `/productos/vendra#planes`. Muestra el texto de volumen (Desde 200 documentos / Ilimitados / Varios almacenes) acompañado de dos CTAs claros (*"Cotizar plan para mi negocio"* → `#demo` y *"Consultar por WhatsApp"*), sin huecos vacíos ni precios inventados.
- **Ausencia de testimonios**: la sección se omite limpiamente (`VENDRA.testimonials.length > 0`) sin dejar bloques rotos.
- **Claridad para los 3 segmentos**:
  - *Emprendedores / tiendas*: cubierto en `VENDRA.summary`, bloque "Desde 200 documentos" y `/productos/vendra/tiendas`.
  - *Ferreterías*: cubierto en `/productos/vendra/ferreterias` y bloque "Ilimitados".
  - *Multi-almacén*: cubierto en `Hero.tsx` ("¿Tienes 4 o más puntos de venta?"), bloque "Varios almacenes" y `Everything.tsx`.
- **Fricción detectada**: en `/productos/vendra`, el botón del hero apunta a `#planes` y el menú de `BrandNav.tsx:24` apunta a `#dian` (ambos llegan a la misma sección gracias a `scroll-padding-top: 96px`, pero la inconsistencia de ancla conviene limpiarla — **P3-3**).
- *Limitación de esta auditoría*: la revisión visual/responsive se realizó sobre código CSS/Tailwind y HTML prerenderizado, no mediante capturas en navegador en vivo en los 3 viewports (escritorio/tablet/móvil).

---

## 6. Responsive y Accesibilidad

- **Puntos fuertes**: `<a href="#contenido">` skip link en `layout.tsx`, `<address>` semántico en footer, `aria-invalid`/`aria-describedby` en formularios, `role="tablist"` con navegación por teclado en `Everything.tsx`, `scroll-padding-top: 96px` en `globals.css`, respeto a `prefers-reduced-motion` en `Hero.tsx` y `WhatsAppButton.tsx`.
- **Verificación de diseño**: `src/design/slop.test.ts` pasa 15/15 (sin patrones prohibidos ni regresiones de contraste/encabezados).

---

## 7. Rendimiento

- Todas las páginas de marketing y SEO (21/21) se prerenderizan estáticamente (`○` / `●`), eliminando latencia TTFB de servidor en vistas de producto.
- `TrackSectionView` no añade dependencias y se desconecta inmediatamente tras el primer disparo (`io.disconnect()`).
- `@vercel/speed-insights` y `next/font` con `display: 'swap'` se mantienen intactos.

---

## 8. Seguridad y Privacidad

- **API de leads (`src/lib/leads/intake.ts`)**: valida `sameOrigin`, límite de 10 KB, honeypot, tiempo mínimo de llenado (`1500ms`), hash SHA-256 de IP con `LEAD_IP_SALT`, logs sin PII y `cache-control: no-store`.
- **Headers de seguridad (`next.config.ts`)**: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`.
- **Validación de env vars**: `parseSameAs()` bloquea protocolos no HTTP/HTTPS (evita inyección `javascript:` en enlaces de footer/JSON-LD).
- **Brechas menores detectadas**:
  - `SiteFooter.tsx:72` oculta `CookiePreferencesButton` si solo se configura `META_PIXEL_ID` sin `GA_ID` (**P2-2**).
  - Enlaces `target="_blank"` a WhatsApp y `BOOKING_URL` usan `rel="noopener"` en vez de `rel="noopener noreferrer"` (**P3-2**).

---

## 9. Hallazgos Priorizados

### P0 — Bloquea producción
*Ninguno encontrado.*

---

### P1 — Debe corregirse antes de continuar

#### P1-1: Inflación semántica de `demo_request` y doble disparo de `Lead` en Meta Pixel
- **Archivo y ubicación:** `src/lib/analytics.ts:28-37`, `src/components/leads/LeadForm.tsx:73-74,87`, `src/components/leads/QuickLead.tsx:48-49`, `src/components/site/WhatsAppButton.tsx:46`, `src/app/productos/vendra/[rubro]/page.tsx:69`.
- **Evidencia:** `WhatsAppButton.tsx:46` y `vendra/[rubro]/page.tsx:69` usan `data-track="demo_request"` en enlaces de ancla `<a href="#demo">`. En `LeadForm.tsx:73-74` y `QuickLead.tsx:48-49` se ejecutan `track('lead_created', ...)` y `track('demo_request', ...)` seguidos, mientras `META_EVENT` mapea ambos a `'Lead'`.
- **Consecuencia:** Cada clic de scroll a `#demo` se cuenta como solicitud de demo y como `Lead` en Meta; cada envío real dispara `Lead` dos veces en Meta Pixel (corrompiendo atribución y puja de anuncios).
- **Reproducción:** Abrir `/productos/vendra/ferreterias` con `window.fbq = console.log`, hacer clic en *"Pedir demo para tu ferretería"* (`#demo`) → dispara `Lead`. Luego enviar el formulario → dispara `Lead` dos veces más (3 `Lead` por 1 usuario).
- **Corrección recomendada:** Cambiar los clics de ancla `#demo` y `BOOKING_URL` a `product_cta_click` (con `label: 'pildora-demo'`, `'rubro-demo'`, `'booking'`); reservar `demo_request` exclusivamente para el envío exitoso de formularios de demo; eliminar `demo_request` de `META_EVENT` dejando solo `lead_created: 'Lead'`.
- **Prueba de verificación:** Test unitario en `src/lib/analytics.test.ts` verificando que `demo_request` no dispare `fbq('track', 'Lead')` duplicado junto a `lead_created`, más prueba estática/grep asegurando que ningún `<a href="#demo">` use `data-track="demo_request"`.

#### P1-2: Taxonomía de analítica fragmentada (`click_contact` vs. `contact_click`) y doble conteo de `view_product`
- **Archivo y ubicación:** `src/components/site/BrandNav.tsx:123`, `src/components/site/CtaBand.tsx:15`, `src/components/home/FlightDevScene.tsx:51`, `src/components/home/Door.tsx:132`, `src/components/site/ProductPanels.tsx:17,30`.
- **Evidencia:** `BrandNav`, `CtaBand` y `FlightDevScene` siguen emitiendo `click_contact` mientras el footer y `/contacto` emiten `contact_click`. Además, `Door` y `ProductPanels` disparan `view_product` en el clic del enlace y `TrackView` vuelve a dispararlo al abrir la página.
- **Consecuencia:** Reportes de contacto divididos en dos nombres de evento y vistas de producto duplicadas al navegar internamente.
- **Reproducción:** Hacer clic en el botón del header (`BrandNav`) → emite `click_contact`; hacer clic en correo del footer → emite `contact_click`. Hacer clic en la tarjeta de Vendra en `/productos` → emite `view_product` al clic y otro `view_product` al montar `/productos/vendra`.
- **Corrección recomendada:** Unificar `BrandNav`, `CtaBand` y `FlightDevScene` a `contact_click` (o `product_cta_click` cuando el destino sea `#demo`); cambiar `Door` y `ProductPanels` a `product_cta_click` para que `view_product` solo se emita en `TrackView`.
- **Prueba de verificación:** Test de auditoría en `src/lib/analytics.test.ts` que verifique ausencia de eventos legacy (`click_contact`, `click_demo`) en `src/components/` y que `view_product` solo se invoque desde `TrackView`.

---

### P2 — Mejora importante

#### P2-1: Títulos y meta descriptions exceden el límite SERP en páginas clave de Vendra y Nexo
- **Archivo y ubicación:** `src/content/products.ts:76-77` (Vendra), `src/content/products.ts:147-148` (Nexo).
- **Evidencia:** En el HTML prerenderizado, `/productos/vendra` tiene `<title>` de **83 caracteres** y `description` de **186 caracteres**; `/productos/nexo` tiene **85** y **170** caracteres.
- **Consecuencia:** Google trunca `title` cerca de 60 caracteres y `description` cerca de 155–160, cortando precisamente *"DIAN en Colombia"* y *"y facturación electrónica DIAN"* al final del snippet.
- **Reproducción:** Inspeccionar `<title>` y `<meta name="description">` en `.next/server/app/productos/vendra.html`.
- **Corrección recomendada:** Reducir `VENDRA.seo.title` a ≤60 caracteres (ej. `Vendra POS | Punto de venta y factura DIAN en Colombia`, 54 chars) y `VENDRA.seo.description` a ≤155 caracteres priorizando POS, trazabilidad y DIAN al inicio.
- **Prueba de verificación:** Agregar aserción de longitud (`title <= 65`, `description <= 160`) en `src/lib/seo.test.ts` para `VENDRA` y `NEXO`.

#### P2-2: `CookiePreferencesButton` no aparece si solo se configura `META_PIXEL_ID`
- **Archivo y ubicación:** `src/components/site/SiteFooter.tsx:72` vs. `src/components/site/Analytics.tsx:38`.
- **Evidencia:** `Analytics.tsx:38` activa el banner si `GA_ID || META_PIXEL_ID`, pero `SiteFooter.tsx:72` condiciona el botón de revocación solo a `{GA_ID && ...}`.
- **Consecuencia:** Si se despliega Meta Pixel sin GA4, el usuario que acepta cookies no tiene el enlace en el footer para revocar su consentimiento.
- **Reproducción:** Configurar `NEXT_PUBLIC_META_PIXEL_ID=123` con `NEXT_PUBLIC_GA_ID=` vacío y revisar el footer.
- **Corrección recomendada:** Cambiar condición en `SiteFooter.tsx:72` a `{(GA_ID || META_PIXEL_ID) && ...}`.
- **Prueba de verificación:** Test unitario o helper `hasConsentTracking(gaId, metaPixelId)` compartido entre `Analytics.tsx` y `SiteFooter.tsx`.

#### P2-3: Sin pruebas automatizadas para `TrackSectionView` (`pricing_view`)
- **Archivo y ubicación:** `src/components/site/TrackSectionView.tsx`.
- **Evidencia:** `analytics.test.ts` prueba únicamente `track()` y `sanitizeAnalyticsParams()`, sin verificar el disparo único de `TrackSectionView`.
- **Consecuencia:** Una regresión en el observer podría dejar de medir `pricing_view` o dispararlo múltiples veces sin alertar en CI.
- **Reproducción:** Revisar `src/lib/analytics.test.ts`.
- **Corrección recomendada:** Extraer el observer setup a un helper testeable o probar `TrackSectionView` con mock de `IntersectionObserver` verificando 1 solo disparo aunque haya múltiples intersecciones.
- **Prueba de verificación:** Test unitario que dispare el callback del observer 3 veces y confirme `track('pricing_view', ...)` llamado exactamente 1 vez + `disconnect()`.

#### P2-4: Copy de Vendra hardcodeado en `QuickLead.tsx`
- **Archivo y ubicación:** `src/components/leads/QuickLead.tsx:59,77`.
- **Evidencia:** Aunque `QuickLead` acepta `product: Product` y adapta opciones para `fleettrack`, el mensaje de WhatsApp post-envío (línea 59) y `aria-label` (línea 77) están fijos a `"Vendra POS"`.
- **Consecuencia:** Si se reutiliza `QuickLead` en `/productos/nexo` en Fase 2, enviaría mensajes erróneos mencionando Vendra.
- **Reproducción:** Leer líneas 23, 59 y 77 de `src/components/leads/QuickLead.tsx`.
- **Corrección recomendada:** Resolver el nombre del producto desde `product` (ej. `product === 'vendra' ? 'Vendra POS' : 'Nexo'`).
- **Prueba de verificación:** Test unitario del helper de etiqueta/mensaje por producto.

---

### P3 — Mejora opcional

- **P3-1 (`src/config.ts:53`)**: Confirmar con negocio si `573155508627` atiende llamadas de voz además de WhatsApp; si es solo WhatsApp, evitar el fallback automático a `tel:` cuando `NEXT_PUBLIC_BUSINESS_PHONE` esté vacío.
- **P3-2 (`SiteFooter.tsx:38`, `contacto/page.tsx:49`, `Hero.tsx:104`, `WhatsAppButton.tsx:51`, `LeadForm.tsx:87,89`, `QuickLead.tsx:59`)**: Estandarizar `rel="noopener noreferrer"` en enlaces `target="_blank"` (ya mitigado por `Referrer-Policy`, pero mejora consistencia).
- **P3-3 (`BrandNav.tsx:24`, `src/content/services.ts:32`, `src/content/posts.ts:87`)**: Alinear ancla `#dian` → `#planes` en `BrandNav` y actualizar las menciones textuales residuales de `"FleetTrack Pro"` a `"Nexo (Taller y FleetTrack)"`.
- **P3-4 (`src/app/productos/vendra/[rubro]/page.tsx`)**: Referenciar `{ '@id': abs(VENDRA.path) + '#software' }` en el grafo estructurado de las landings verticales para reforzar la entidad del producto.

---

## 10. Recomendación de Aceptación

1. **No bloquear el despliegue del trabajo SEO/arquitectónico** si se requiere publicar ya los cimientos técnicos (no hay P0).
2. **Antes de activar GA4/Meta Ads o iniciar la Fase 2**, ejecutar un micro-parche de ~30 minutos que resuelva **P1-1, P1-2, P2-1 y P2-2** (y agregue sus pruebas).
3. En paralelo, completar con el equipo de negocio las dependencias externas documentadas en `docs/seo/LOCAL_SEO_SETUP.md` (GBP, Bing Places, GSC, `NEXT_PUBLIC_GA_ID`, precios aprobados y testimonios reales) y realizar una verificación real en GA4 DebugView + inspección visual móvil/tablet en navegador una vez desplegado.


---

## 11. Registro de Resolución — Parche de Cierre Fase 1

> **Nota:** Toda la evidencia original de las secciones 1–10 se conserva intacta. Esta sección documenta el cierre ejecutado sobre cada hallazgo.

| ID | Cambio aplicado | Archivos afectados | Prueba agregada | Resultado | Estado final |
|---|---|---|---|---|---|
| **P1-1** | Eliminado el evento duplicado `demo_request`; anclas `#demo` y `BOOKING_URL` migrados a `product_cta_click`; `lead_created` queda como única conversión canónica con parámetro `lead_type` (`demo` / `contacto`) y único mapeo `'Lead'` en Meta Pixel. | `src/lib/analytics.ts`, `src/components/leads/LeadForm.tsx`, `src/components/leads/QuickLead.tsx`, `src/components/site/WhatsAppButton.tsx`, `src/app/productos/vendra/[rubro]/page.tsx` | `src/lib/analytics.test.ts` (disparo único de `Lead` en Meta + guard global sin `demo_request`) | PASS | **Cerrado** |
| **P1-2** | Eliminados `click_contact` y `click_demo` en todo el repositorio (incluyendo `NexoHero`, `NextSteps` y `ServicePage` detectados por el guard); unificado `contact_click` / `product_cta_click`; `Door` y `ProductPanels` migrados a `product_cta_click` para que `view_product` solo se dispare desde `TrackView`. | `src/components/site/BrandNav.tsx`, `src/components/site/CtaBand.tsx`, `src/components/home/FlightDevScene.tsx`, `src/components/home/Door.tsx`, `src/components/site/ProductPanels.tsx`, `src/components/nexo/NexoHero.tsx`, `src/components/site/NextSteps.tsx`, `src/components/site/ServicePage.tsx` | `src/lib/analytics.test.ts` (guards globales de taxonomía sin legacy ni `view_product` en tarjetas) | PASS | **Cerrado** |
| **P2-1** | Optimizados `title` y `description` de `VENDRA` (54 / 158 chars) y `NEXO` (61 / 151 chars) preservando keywords prioritarias (`POS`, `punto de venta`, `DIAN`, `Colombia`, `talleres`, `gestión`, `software especializado`). | `src/content/products.ts` | `src/lib/seo.test.ts` (límites de longitud + conceptos prioritarios) | PASS | **Cerrado** |
| **P2-2** | Centralizada la condición `hasConsentTracking()` en `src/lib/analytics.ts` y usada tanto en `Analytics.tsx` como en `SiteFooter.tsx` para mostrar `CookiePreferencesButton` cuando exista GA4 o Meta Pixel. | `src/lib/analytics.ts`, `src/components/site/Analytics.tsx`, `src/components/site/SiteFooter.tsx` | `src/lib/analytics.test.ts` (`hasConsentTracking` en los 4 escenarios) | PASS | **Cerrado** |
| **P2-3** | Extraído `observeSectionOnce()` en `TrackSectionView.tsx` y cubierto con pruebas de `IntersectionObserver` simulado (antes de entrar, primer disparo, intersecciones repetidas, `disconnect()` y entorno sin soporte). | `src/components/site/TrackSectionView.tsx`, `src/components/site/TrackSectionView.test.ts` | `src/components/site/TrackSectionView.test.ts` (2 suites / 5 casos verificados) | PASS | **Cerrado** |
| **P2-4** | Extraído `getQuickLeadCopy(product)` en `QuickLead.tsx` para desacoplar `aria-label`, opciones de negocio y mensaje WhatsApp por producto (`vendra`, `fleettrack`/Nexo, otros). | `src/components/leads/QuickLead.tsx` | `src/lib/analytics.test.ts` (`QuickLead reusable product copy`) | PASS | **Cerrado** |
| **P3-1** | Separado `BUSINESS_PHONE_DIGITS` de `WHATSAPP_NUMBER` en `src/config.ts`: ya no se asume que WhatsApp atiende llamadas de voz ni se renderiza `tel:` ni `telephone` en JSON-LD sin `NEXT_PUBLIC_BUSINESS_PHONE` confirmado. | `src/config.ts`, `src/components/site/SiteFooter.tsx` | `src/lib/seo.test.ts` (`does not assume a voice phone number from WhatsApp`) | PASS | **Cerrado** |
| **P3-2** | Estandarizado `rel="noopener noreferrer"` en todos los enlaces `target="_blank"` de WhatsApp y agenda. | `SiteFooter.tsx`, `contacto/page.tsx`, `Hero.tsx`, `productos/vendra/page.tsx`, `WhatsAppButton.tsx`, `LeadForm.tsx`, `QuickLead.tsx` | Verificado en código y build | PASS | **Cerrado** |
| **P3-3** | Alineada ancla `#dian` → `#planes` en `BrandNav.tsx` y limpiadas referencias textuales obsoletas a `"FleetTrack Pro"` en `services.ts` y `posts.ts`. | `src/components/site/BrandNav.tsx`, `src/content/services.ts`, `src/content/posts.ts` | Verificado en código y build | PASS | **Cerrado** |
| **P3-4** | Agregado `webPageAboutSoftwareLd()` vinculando cada vertical `/productos/vendra/[rubro]` con `{ '@id': 'https://www.flightdevco.com/productos/vendra#software' }` vía `about` y `mainEntity`. | `src/lib/seo.ts`, `src/app/productos/vendra/[rubro]/page.tsx` | `src/lib/seo.test.ts` + validación HTML prerenderizado | PASS | **Cerrado** |
