# Preparación Operativa de SEO Local — FlightDev / Vendra POS

Este documento separa claramente lo que ya quedó implementado en el código de lo que requiere acceso a cuentas externas o confirmación de datos del negocio.

---

## 1. Datos empresariales ya disponibles y verificados en el código

Centralizados en `src/config.ts`:

- **Nombre comercial:** FlightDev
- **Producto principal:** Vendra POS
- **Ciudad / Departamento / País:** Manizales, Caldas, Colombia (`es-CO`)
- **Dominio canónico:** `https://www.flightdevco.com` (configurable vía `NEXT_PUBLIC_SITE_URL`)
- **Correo de contacto:** `luisemecasa@flightdevco.com` (configurable vía `NEXT_PUBLIC_CONTACT_EMAIL`)
- **Teléfono / WhatsApp de ventas:** `+57 315 550 8627` (`573155508627`, configurable vía `NEXT_PUBLIC_WHATSAPP_NUMBER` y `NEXT_PUBLIC_BUSINESS_PHONE`)
- **Cobertura comercial configurada en `areaServed`:** Manizales, Caldas, Villamaría, Chinchiná, Pereira, Dosquebradas, Risaralda, Armenia, Quindío y Colombia.

---

## 2. Datos pendientes de confirmación por el negocio

Ninguno de estos datos fue inventado en el código. Cuando se confirmen, se activan mediante variables de entorno (`.env.example`) o en `src/content/products.ts`:

| Dato pendiente | Variable / Archivo | Impacto al completarlo |
|---|---|---|
| Dirección física pública verificada (si aplica atención en oficina) | `NEXT_PUBLIC_STREET_ADDRESS`, `NEXT_PUBLIC_POSTAL_CODE` | Activa automáticamente el bloque JSON-LD `LocalBusiness` / `ProfessionalService` y muestra la dirección en footer y contacto. |
| Coordenadas geográficas exactas (5+ decimales) | `NEXT_PUBLIC_GEO_LAT`, `NEXT_PUBLIC_GEO_LNG` | Completa `GeoCoordinates` en `LocalBusiness`. |
| URLs oficiales de perfiles (LinkedIn, Instagram, Facebook, Google Business Profile) | `NEXT_PUBLIC_SAME_AS`, `NEXT_PUBLIC_GBP_URL` | Agrega `sameAs` al JSON-LD, muestra los enlaces oficiales en el footer y los expone en `/llms.txt`. |
| Precio de entrada público y/o planes comerciales aprobados | `priceFrom`, `startingPriceCop`, `plans` en `src/content/products.ts` | Activa los precios visibles, `Offer` en `SoftwareApplication` JSON-LD y tarjetas de planes. |
| Testimonios reales con autorización | `testimonials` en `src/content/products.ts` | Activa la sección "Comercios que ya venden con Vendra". |
| ID de Google Analytics 4 y/o Meta Pixel | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Activa la medición en GA4/Meta (bajo consentimiento de cookies). |
| Tokens de verificación Search Console y Bing Webmaster | `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION` | Inserta meta tags de verificación en `<head>`. |

---

## 3. Configuración recomendada de Google Business Profile (GBP)

> **Estado:** Requiere creación/verificación manual en `https://business.google.com`. No fue creado ni simulado desde el repositorio.

1. **Nombre del perfil:** `FlightDev — Vendra POS` (o `FlightDev` si la razón social/marca en cámara de comercio es exclusivamente FlightDev; evitar keyword stuffing).
2. **Tipo de negocio:**
   - Si no hay oficina abierta al público: configurar como **Negocio de área de servicio (SAB)** con base en Manizales, Caldas (ocultando dirección residencial).
   - Si hay oficina física con atención al cliente: configurar como **Híbrido** (dirección física verificable + área de servicio).
3. **Categoría principal:** `Empresa de software` (*Software company*).
4. **Categorías secundarias sugeridas (máx. 3–4 relevantes):**
   - Proveedor de sistemas de punto de venta (si está disponible en el catálogo local de Google).
   - Consultora informática.
   - Servicio de informática.
5. **Área de servicio:** Manizales, Villamaría, Chinchiná, Neira, Pereira, Dosquebradas, Armenia.
6. **URL del sitio web:** `https://www.flightdevco.com/productos/vendra` o `https://www.flightdevco.com` (mantener consistencia y UTM opcional solo para seguimiento interno, p. ej. `?utm_source=gbp&utm_medium=organic`).
7. **Servicios cargados en GBP:**
   - Sistema POS con Facturación Electrónica DIAN.
   - Sistema POS para Ferreterías y Comercios de Mostrador.
   - Sistema POS para Tiendas y Emprendedores.
   - Sistema POS para Varios Almacenes.
   - Desarrollo de Software y Automatización Empresarial.
8. **Fotos y publicaciones:** subir capturas reales de Vendra POS, logotipo de FlightDev y publicaciones quincenales sobre facturación DIAN, cierre de caja y novedades del producto.

---

## 4. Configuración recomendada de Bing Places

> **Estado:** Requiere acceso manual en `https://www.bingplaces.com`. Bing alimenta directamente resultados locales de **ChatGPT Search** y **Microsoft Copilot**.

1. Importar el perfil verificado desde Google Business Profile (opción oficial de sincronización en Bing Places) o crearlo manualmente con el **mismo NAP exacto**.
2. Verificar la propiedad en **Bing Webmaster Tools** (`https://www.bing.com/webmasters`) usando `NEXT_PUBLIC_BING_VERIFICATION` o importando desde Google Search Console.
3. Enviar el sitemap `https://www.flightdevco.com/sitemap.xml` en Bing Webmaster Tools.

---

## 5. Requisitos de consistencia NAP

Mantener exactamente el mismo **Nombre, Ubicación/Dirección y Teléfono** en:

1. Sitio web (`SiteFooter.tsx`, `/contacto`, JSON-LD en `src/lib/seo.ts`).
2. Google Business Profile.
3. Bing Places y Apple Business Connect.
4. Directorios locales (Cámara de Comercio de Manizales por Caldas, LinkedIn, Instagram, Facebook Business).

**Regla:** cualquier cambio de teléfono o dirección se actualiza primero en las variables de entorno del sitio y el mismo día en todos los perfiles externos.

---

## 6. Configuración de Google Search Console (GSC)

> **Estado:** Requiere acceso a la cuenta de Google del propietario del dominio.

1. Acceder a `https://search.google.com/search-console`.
2. **Verificación de dominio (recomendada):**
   - Elegir tipo **Propiedad de dominio** (`flightdevco.com`) y agregar el registro `TXT` DNS provisto por Google en el proveedor DNS del dominio.
   - Alternativa rápida (ya soportada por el código): elegir **Prefijo de URL** (`https://www.flightdevco.com`), copiar el token de meta tag HTML y configurarlo en `NEXT_PUBLIC_GSC_VERIFICATION` en Vercel.
3. **Envío del sitemap:**
   - En GSC → *Sitemaps*, enviar `https://www.flightdevco.com/sitemap.xml`.
   - Confirmar estado **Correcto** y cantidad de URLs descubiertas (14 rutas estáticas + 4 segmentos de Vendra + 3 artículos = 21 URLs).

---

## 7. Eventos que deben revisarse en analítica

En Vercel Analytics (activo sin cookies) y en GA4 (al configurar `NEXT_PUBLIC_GA_ID`):

- `whatsapp_click` (footer, contacto, botón flotante, hero multipunto, sección planes, confirmación de demo).
- `demo_request` (envío exitoso en `QuickLead` y `LeadForm`, botón "Pedir demo" en píldora fija y rubros).
- `contact_click` (clics en `mailto:` y `tel:` en footer y `/contacto`).
- `pricing_view` (visualización única de la sección `#planes` en `/productos/vendra`).
- `product_cta_click` (CTAs de producto en hero, planes y páginas de rubros).

En GA4 → *Administrar → Eventos*, marcar `demo_request`, `lead_created` y `whatsapp_click` como **Eventos clave (conversiones)**.

---

## 8. Procedimiento para validar indexación

1. En GSC → *Inspección de URLs*, probar las rutas prioritarias:
   - `https://www.flightdevco.com/`
   - `https://www.flightdevco.com/productos/vendra`
   - `https://www.flightdevco.com/productos/vendra/tiendas`
   - `https://www.flightdevco.com/productos/vendra/ferreterias`
   - `https://www.flightdevco.com/contacto`
2. Validar datos estructurados en [Rich Results Test](https://search.google.com/test/rich-results) y [Schema Markup Validator](https://validator.schema.org/).
3. Verificar respuesta `200 OK` de:
   - `/robots.txt`
   - `/sitemap.xml`
   - `/llms.txt`
4. Comprobar en Google (`site:flightdevco.com`) tras 7–14 días que las URLs canónicas indexadas usen `https://www.flightdevco.com/...` sin duplicados `http://` ni rutas obsoletas (`/productos/fleettrack`).

---

## 9. Estrategia de recopilación de reseñas reales (sin manipulación)

- **Regla anti-gating:** nunca filtrar ni condicionar el enlace de reseña según satisfacción previa (prohibido por Google).
- **Momento óptimo:** enviar el enlace directo de reseña de GBP por WhatsApp entre 10 y 21 días después de que un comercio haya completado su puesta en marcha y emitido sus primeras facturas electrónicas con Vendra.
- **Guía natural para el cliente:** invitarlo a contar brevemente su tipo de negocio, ciudad y qué le ayudó del sistema (velocidad en caja, facturación DIAN, soporte).
- **Cadencia:** buscar las primeras 10 reseñas reales y mantener un ritmo constante (al menos 1–2 reseñas nuevas cada 2–3 semanas) respondiendo todas desde la cuenta propietaria.
