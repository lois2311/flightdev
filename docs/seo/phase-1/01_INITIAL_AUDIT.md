# 01 — Auditoría Inicial (Línea Base Fase 1)

**Fecha:** 2026-12-08  
**Repositorio:** `flightdev` (Next.js 16.4.6, React 19.3, TypeScript 7, Tailwind CSS 4, Vitest 5.1)

---

## 1. Arquitectura y estado técnico inicial

- **Framework:** Next.js App Router (`src/app/`).
- **Rutas estáticas indexables:** 14 rutas declaradas en `src/content/routes.ts` y validadas por `src/content/routes.test.ts`.
- **Rutas dinámicas indexables:**
  - 4 verticales de Vendra (`/productos/vendra/[rubro]`: `tiendas`, `ferreterias`, `restaurantes`, `distribuidoras`).
  - 3 artículos en `/blog/[slug]`.
- **SEO técnico existente:**
  - `src/app/sitemap.ts` y `src/app/robots.ts` presentes y funcionales.
  - `src/lib/seo.ts` centraliza `pageMetadata()`, `organizationLd()`, `websiteLd()`, `breadcrumbLd()`, `softwareLd()`, `serviceLd()`, `articleLd()` y `faqLd()`.
  - `src/app/llms.txt/route.ts` ya existente (`force-static`).
  - `src/app/layout.tsx` incluye soporte para verificación GSC (`NEXT_PUBLIC_GSC_VERIFICATION`) y Bing (`NEXT_PUBLIC_BING_VERIFICATION`), además de `@vercel/analytics` y `@vercel/speed-insights`.
- **Suite de pruebas inicial:** 5 archivos, 53 pruebas pasando (incluyendo `src/design/slop.test.ts` y `src/content/routes.test.ts`).

---

## 2. Hallazgos verificados y brechas detectadas

| Área | Hallazgo verificado en código | Severidad |
|---|---|---|
| **SEO Local / Schema** | `organizationLd()` en `src/lib/seo.ts` solo declaraba `areaServed: Colombia`, sin `address` (Manizales, Caldas, CO), sin `telephone`, sin `contactPoint`, sin cobertura regional del Eje Cafetero y sin builder opt-in para `LocalBusiness`. | **Alta** |
| **NAP en Footer y Contacto** | `SiteFooter.tsx` y `src/app/contacto/page.tsx` mostraban solo correo y texto "Manizales, Colombia"; faltaban enlace `tel:` y WhatsApp centralizado, así como renderizado de perfiles oficiales cuando `NEXT_PUBLIC_SAME_AS` esté configurado. | **Alta** |
| **Validación de `SAME_AS`** | `src/config.ts` hacía `split(',')` sin validar protocolo/URL ni deduplicar, lo que podía inyectar URLs mal formadas en JSON-LD. | **Media** |
| **Conversión Vendra POS** | En `src/content/products.ts`, `priceFrom` (`''`) y `testimonials` (`[]`) estaban vacíos. En `/productos/vendra/page.tsx` la sección de planes/DIAN no tenía CTAs directos de cotización/WhatsApp cuando no hay precio público, ni estructura tipada para planes futuros. | **Alta** |
| **Analítica de conversiones** | `src/lib/analytics.ts` no incluía los 5 eventos prioritarios normalizados (`whatsapp_click`, `demo_request`, `contact_click`, `pricing_view`, `product_cta_click`), no protegía contra llamadas SSR (`window` indefinido) ni filtraba claves PII por seguridad. No existía tracking de visualización de planes (`pricing_view`). | **Alta** |
| **`llms.txt` / GEO** | `src/app/llms.txt/route.ts` no detallaba ubicación en Manizales, Caldas ni cobertura del Eje Cafetero, omitía las 4 URLs verticales de Vendra (`/productos/vendra/tiendas`, `/ferreterias`, etc.) y no reflejaba el enfoque desde emprendedores hasta varios almacenes. | **Media** |
| **Higiene SEO / Enlace interno** | En `src/content/posts.ts` (línea 65), el artículo de flotas enlazaba a `/productos/fleettrack` (ruta retirada que redirige 308 a `/productos/nexo`). Además, `src/app/layout.tsx` mantenía "FleetTrack Pro" en la descripción fallback raíz. | **Media** |
| **Configuración de Vitest** | `vitest.config.ts` no declaraba el alias `@/` hacia `src/`, impidiendo probar módulos que importan `@/config` o `@/lib/*`. | **Baja** |
