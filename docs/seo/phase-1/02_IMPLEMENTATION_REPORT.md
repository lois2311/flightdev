# 02 — Reporte de Implementación (Fase 1)

## Resumen de cambios por Workstream

### Workstream A — SEO Local, NAP y Datos Estructurados
- **`src/config.ts`**:
  - Agregada validación, normalización y deduplicación de URLs en `parseSameAs()` + etiquetas legibles en `toSocialProfiles()` / `SOCIAL_PROFILES`.
  - Centralizada la identidad y cobertura comercial en `BUSINESS` (Manizales, Caldas, Colombia; cobertura comercial en Manizales, Caldas, Villamaría, Chinchiná, Pereira, Dosquebradas, Risaralda, Armenia, Quindío y Colombia).
  - Centralizado formato telefónico (`BUSINESS_PHONE_DIGITS`, `BUSINESS_PHONE_E164`, `BUSINESS_PHONE_DISPLAY`, `formatPhoneDisplay`).
  - Agregadas variables opt-in sin datos inventados: `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_STREET_ADDRESS`, `NEXT_PUBLIC_POSTAL_CODE`, `NEXT_PUBLIC_GEO_LAT`, `NEXT_PUBLIC_GEO_LNG`, `NEXT_PUBLIC_GBP_URL` (documentadas en `.env.example`).
- **`src/lib/seo.ts`**:
  - `organizationLd()` ahora incluye `address` (`Manizales, Caldas, CO` + `streetAddress`/`postalCode` solo si están configurados), `telephone`, `contactPoint` de ventas (`es`, `CO`), `areaServed` regional + nacional y `sameAs` validado.
  - Nuevo builder `localBusinessLd()` (`['LocalBusiness', 'ProfessionalService']`) vinculado a `/#organization` vía `parentOrganization`, que **solo se emite cuando existe `streetAddress` verificado** para evitar direcciones inventadas o advertencias en Google Rich Results.
  - `softwareLd()` ahora enlaza `publisher` y `provider` a `/#organization`, declara `areaServed` y solo emite `offers` (`Offer` en COP) cuando `startingPriceCop` numérico está configurado.
  - `serviceLd()` usa el `areaServed` centralizado.
- **`src/app/layout.tsx`**:
  - Integrado `localBusinessLd()` condicionalmente dentro del único `<JsonLd>` raíz (sin scripts duplicados).
  - Actualizada la descripción raíz fallback para reflejar Manizales, Colombia, Vendra POS con facturación electrónica DIAN y Nexo (Taller y FleetTrack).
- **`src/components/site/SiteFooter.tsx`** y **`src/app/contacto/page.tsx`**:
  - NAP unificado desde `BUSINESS`: `<address>`, `mailto:`, `tel:`, WhatsApp (`wa.me`) y dirección física solo si está configurada.
  - Renderizado condicional de `SOCIAL_PROFILES` en footer cuando `NEXT_PUBLIC_SAME_AS` esté definido.
  - Enlaces directos a `/productos/vendra/tiendas` y `/productos/vendra/ferreterias` en la columna de productos del footer.

### Workstream B — Conversión de Vendra POS
- **`src/content/products.ts`**:
  - Refinado el mensaje de `VENDRA` (`tagline`, `summary`, `segments`, `seo`) para cubrir con claridad: emprendedores y tiendas que inician, dispositivos comunes, trazabilidad de ventas, control de caja/inventario, varios puntos de venta y facturación electrónica DIAN.
  - Agregado tipo `VendraPlan`, campos `startingPriceCop` y `plans: []`, y helper `getVendraConversionState()` que gestiona de forma segura el modo cotización (sin precios inventados) y oculta testimonios vacíos.
- **`src/app/productos/vendra/page.tsx`**:
  - Sección `#planes` con `<TrackSectionView event="pricing_view" product="vendra" />`.
  - Cuando no hay precios públicos aprobados, muestra CTAs claros: **Cotizar plan para mi negocio** (`#demo`) + **Consultar por WhatsApp**. Cuando se agreguen planes aprobados en `VENDRA.plans`, se renderizan automáticamente sin tocar la vista.
- **`src/components/home/Hero.tsx`** y **`src/app/productos/vendra/[rubro]/page.tsx`**:
  - Jerarquía consistente de CTAs entre la landing principal y las verticales (Pedir demo → WhatsApp → Consultar planes y DIAN → Ver funcionamiento completo).

### Workstream C — `llms.txt` y GEO
- **`src/app/llms.txt/route.ts`**:
  - Reestructurado con secciones claras: Información empresarial (ubicación en Manizales, Caldas y cobertura comercial), Vendra POS (segmentos desde emprendedores hasta varios almacenes, trazabilidad, DIAN, escalabilidad), URLs prioritarias verificadas (incluyendo todas las rutas de `VENDRA_SEGMENTS`) y artículos.

### Workstream D — Analítica de Conversiones
- **`src/lib/analytics.ts`**:
  - Agregados los 5 eventos prioritarios: `whatsapp_click`, `demo_request`, `contact_click`, `pricing_view`, `product_cta_click` (manteniendo compatibilidad con eventos previos).
  - Guard SSR, `sanitizeAnalyticsParams()` para bloquear claves PII, y ejecución segura (`try/catch`) que nunca bloquea la navegación.
- **`src/components/site/TrackSectionView.tsx`**:
  - Nuevo componente cliente ligero con `IntersectionObserver` que dispara `pricing_view` una sola vez por vista de página.
- Instrumentación conectada en `WhatsAppButton.tsx`, `Hero.tsx`, `SiteFooter.tsx`, `contacto/page.tsx`, `LeadForm.tsx`, `QuickLead.tsx`, `productos/vendra/page.tsx` y `productos/vendra/[rubro]/page.tsx`.

### Workstream E — Higiene Técnica SEO y Pruebas
- **`src/content/posts.ts`**: corregido enlace interno `/productos/fleettrack` → `/productos/nexo` en el artículo de gestión de flotas.
- **`vitest.config.ts`**: agregado alias `@` → `src` para pruebas unitarias.
- **`src/lib/seo.test.ts`** y **`src/lib/analytics.test.ts`**: 14 pruebas unitarias nuevas que verifican JSON-LD, `parseSameAs`, modo cotización/testimonios vacíos, `llms.txt`, `sitemap`, `robots` y sanitización/despacho de analítica.
