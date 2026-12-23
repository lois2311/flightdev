# 05 — Dependencias Externas y Bloqueos de Negocio

Todo lo que depende de decisiones comerciales o accesos a cuentas externas quedó preparado en el código sin inventar información.

---

## 1. Datos comerciales pendientes del equipo de FlightDev

| # | Dato requerido | Dónde cargarlo | Estado actual en producción |
|---|---|---|---|
| 1 | **Precio de entrada público** de Vendra POS (texto + valor numérico COP) | `priceFrom` y `startingPriceCop` en `src/content/products.ts` | Vacío → muestra CTA de cotización honesta y omite `Offer` en JSON-LD. |
| 2 | **Tabla de planes aprobados** (Emprendedor / Comercio / Multi-almacén) | `plans` en `src/content/products.ts` | Vacío → muestra bloques verificados por volumen (Desde 200 documentos / Ilimitados / Varios almacenes). |
| 3 | **Testimonios reales autorizados** (cita, nombre, comercio, ciudad) | `testimonials` en `src/content/products.ts` | Vacío → sección oculta (sin espacios vacíos ni testimonios simulados). |
| 4 | **Dirección física pública y coordenadas** (solo si existe oficina abierta al público) | `NEXT_PUBLIC_STREET_ADDRESS`, `NEXT_PUBLIC_POSTAL_CODE`, `NEXT_PUBLIC_GEO_LAT`, `NEXT_PUBLIC_GEO_LNG` | Vacío → emite `Organization` con Manizales/Caldas/CO y omite `LocalBusiness` hasta tener dirección verificable. |
| 5 | **Perfiles oficiales de FlightDev** (LinkedIn, Instagram, Facebook, GBP) | `NEXT_PUBLIC_SAME_AS`, `NEXT_PUBLIC_GBP_URL` | Vacío → omite `sameAs` y bloque de perfiles en footer hasta recibir URLs reales. |
| 6 | **Línea telefónica corporativa** (si se desea separar del WhatsApp actual `573155508627`) | `NEXT_PUBLIC_BUSINESS_PHONE` / `NEXT_PUBLIC_WHATSAPP_NUMBER` | Usa el número de WhatsApp de ventas ya confirmado en `src/config.ts`. |

---

## 2. Accesos y acciones externas pendientes

1. **Google Business Profile (GBP):** crear/reclamar y verificar la ficha en Manizales (ver `docs/seo/LOCAL_SEO_SETUP.md`).
2. **Bing Places & Bing Webmaster Tools:** reclamar perfil y configurar `NEXT_PUBLIC_BING_VERIFICATION`.
3. **Google Search Console:** verificar dominio `flightdevco.com` (DNS TXT o `NEXT_PUBLIC_GSC_VERIFICATION`) y enviar `https://www.flightdevco.com/sitemap.xml`.
4. **Google Analytics 4 / Meta Pixel:** configurar `NEXT_PUBLIC_GA_ID` (y `NEXT_PUBLIC_META_PIXEL_ID` si aplica) en las variables de entorno de Vercel.
5. **Directorios locales:** registrar NAP consistente en Cámara de Comercio de Manizales por Caldas, LinkedIn y redes oficiales.
6. **Primeras 10 reseñas reales en GBP:** solicitar a clientes activos de Vendra en Manizales y Eje Cafetero.
