# 04 — Tracking de Conversiones y Analítica

## 1. Arquitectura de medición

Centralizada en `src/lib/analytics.ts` (`track(event, params)`), con tres destinos:

1. **Vercel Web Analytics (`@vercel/analytics`)**: activo sin cookies (cookieless). Recibe todos los eventos de cliente excepto `lead_created` (que se registra desde el servidor en `src/lib/leads/intake.ts` para evitar bloqueo por ad-blockers y duplicados).
2. **Google Analytics 4 (`gtag`)**: carga únicamente cuando `NEXT_PUBLIC_GA_ID` está configurado **y** el visitante aceptó cookies de analítica en `src/components/site/Analytics.tsx`.
3. **Meta Pixel (`fbq`)**: carga únicamente cuando `NEXT_PUBLIC_META_PIXEL_ID` está configurado **y** el visitante aceptó cookies.

### Protecciones implementadas
- **SSR-safe:** no falla si `window` no existe.
- **No bloqueante:** llamadas envueltas en `try/catch`; si el script no existe o falla, el usuario navega con normalidad.
- **Sin PII:** `sanitizeAnalyticsParams()` descarta automáticamente claves sensibles (`email`, `phone`, `name`, `firstName`, `lastName`, `message`, `company`) y valores `undefined`.
- **Sin duplicados por scroll:** `TrackSectionView` usa `useRef` + `io.disconnect()` para emitir `pricing_view` una sola vez por carga.

---

## 2. Catálogo de eventos prioritarios implementados

| Evento | Cuándo se dispara | Parámetros enviados | Mapeo Meta Pixel | Ubicaciones instrumentadas |
|---|---|---|---|---|
| `whatsapp_click` | Clic en enlaces a WhatsApp | `page_path`, `label`, `product` | `Contact` | `WhatsAppButton.tsx`, `SiteFooter.tsx`, `contacto/page.tsx`, `Hero.tsx` (multipunto), `productos/vendra/page.tsx` (`#planes`), `LeadForm.tsx` y `QuickLead.tsx` (pantalla de confirmación) |
| `demo_request` | Clic en CTA de demo o envío exitoso de formulario de demo | `page_path`, `form` o `label`, `product` | `Lead` | `LeadForm.tsx`, `QuickLead.tsx`, `WhatsAppButton.tsx` (píldora "Pedir demo"), `productos/vendra/[rubro]/page.tsx` |
| `contact_click` | Clic en correo (`mailto:`) o teléfono (`tel:`) | `page_path`, `label` | `Contact` | `SiteFooter.tsx`, `contacto/page.tsx` |
| `pricing_view` | Cuando la sección `#planes` entra al 25% del viewport (1 vez por vista) | `page_path`, `product`, `label` | `ViewContent` | `productos/vendra/page.tsx` mediante `TrackSectionView.tsx` |
| `product_cta_click` | Clic en CTAs secundarios de exploración/cotización de producto | `page_path`, `product`, `label` | — | `Hero.tsx`, `productos/vendra/page.tsx`, `productos/vendra/[rubro]/page.tsx` |

Eventos previos preservados por compatibilidad: `view_product`, `form_start`, `form_submit`, `lead_created`.

---

## 3. Configuración pendiente (externa)

- Definir `NEXT_PUBLIC_GA_ID` (formato `G-XXXXXXXXXX`) en Vercel (Production) para activar GA4.
- Definir `NEXT_PUBLIC_META_PIXEL_ID` en Vercel si se correrán campañas de Meta Ads.
- En GA4, marcar `demo_request`, `lead_created` y `whatsapp_click` como **Eventos clave**.

---

## 4. Cómo validar los eventos manualmente

1. Abrir el sitio en navegador con DevTools → *Network* o la extensión **Google Tag Assistant / GA4 DebugView**.
2. Aceptar el banner de cookies (cuando `NEXT_PUBLIC_GA_ID` esté configurado).
3. En `/productos/vendra`:
   - Hacer scroll hasta la sección *"La factura sale de la misma caja"* (`#planes`) → verificar que `pricing_view` se dispara **exactamente 1 vez**.
   - Hacer clic en *"Consultar por WhatsApp"* → verificar `whatsapp_click` con `product: "vendra"`.
   - Hacer clic en *"Cotizar plan para mi negocio"* → verificar `product_cta_click`.
4. En el footer:
   - Hacer clic en el correo y teléfono → verificar `contact_click` con `label: "footer-email"` y `"footer-phone"`.
5. En `QuickLead` o `LeadForm`:
   - Completar un envío de prueba → verificar `form_start`, `form_submit`, `lead_created` y `demo_request` sin ningún campo PII en el payload del evento.
