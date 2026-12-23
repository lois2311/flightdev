# 03 — Validación Técnica SEO (HTML Prerenderizado)

Validación ejecutada directamente sobre la salida del build de producción (`.next/server/app/`).

---

## 1. Validación por página prerenderizada

| Ruta prerenderizada | `<title>` | Canonical | H1 | JSON-LD válidos (`JSON.parse`) | NAP (`tel:`, `mailto:`, `wa.me`) | Enlaces legacy `/productos/fleettrack` |
|---|---|---|---|---|---|---|
| `/` | `FlightDev \| Software para empresas, Vendra POS y Nexo en Colombia` | `https://www.flightdevco.com` | 1 | `Organization`, `WebSite` | Sí | 0 |
| `/productos/vendra` | `Vendra POS \| Sistema de punto de venta con facturación electrónica DIAN en Colombia` | `https://www.flightdevco.com/productos/vendra` | 1 | `Organization`, `WebSite`, `BreadcrumbList`, `SoftwareApplication`, `FAQPage` | Sí | 0 |
| `/productos/vendra/ferreterias` | `POS para ferreterías en Colombia \| Vendra POS` | `https://www.flightdevco.com/productos/vendra/ferreterias` | 1 | `Organization`, `WebSite`, `BreadcrumbList` | Sí | 0 |
| `/contacto` | `Contacto: habla con nuestro equipo \| FlightDev` | `https://www.flightdevco.com/contacto` | 1 | `Organization`, `WebSite`, `BreadcrumbList` | Sí | 0 |
| `/blog/organizar-vehiculos-conductores-turnos-empresa-transporte` | `Cómo organizar vehículos, conductores y turnos en una empresa de transporte \| FlightDev` | `https://www.flightdevco.com/blog/organizar-vehiculos-conductores-turnos-empresa-transporte` | 1 | `Organization`, `WebSite`, `Article`, `BreadcrumbList` | Sí | 0 |

---

## 2. Validación de `robots.txt`, `sitemap.xml` y `llms.txt`

- **`/robots.txt`** (prerenderizado en `.next/server/app/robots.txt.body`):
  - `User-Agent: *`
  - `Allow: /`
  - `Disallow: /api/`
  - `Host: https://www.flightdevco.com`
  - `Sitemap: https://www.flightdevco.com/sitemap.xml`
- **`/sitemap.xml`** (prerenderizado en `.next/server/app/sitemap.xml.body`):
  - **21 URLs** indexables (14 estáticas + 4 verticales de Vendra + 3 artículos).
  - Cero referencias a rutas obsoletas (`/productos/fleettrack`).
- **`/llms.txt`** (prerenderizado en `.next/server/app/llms.txt.body`):
  - `200 OK`, `Content-Type: text/plain; charset=utf-8`, **9.952 bytes**.
  - Incluye ubicación verificada (`Manizales, Caldas, Colombia`), cobertura comercial (Eje Cafetero + Colombia), descripción completa de Vendra POS (emprendedores, ferreterías, varios almacenes, trazabilidad, DIAN) y todas las URLs prioritarias verificadas.

---

## 3. Validación de JSON-LD sin datos fabricados

- `Organization` incluye `address` (`Manizales`, `Caldas`, `CO`), `telephone`, `contactPoint` (`sales`, `es`, `CO`) y `areaServed` (Manizales, Caldas, Villamaría, Chinchiná, Pereira, Dosquebradas, Risaralda, Armenia, Quindío, Colombia).
- `LocalBusiness` **no se emite** en el build actual porque `NEXT_PUBLIC_STREET_ADDRESS` está vacío (decisión deliberada para no inventar dirección física ni disparar advertencias de campos faltantes); verificado por prueba unitaria que sí se emite como `['LocalBusiness', 'ProfessionalService']` vinculado a `/#organization` cuando se configura una dirección verificable.
- `SoftwareApplication` enlaza `publisher` y `provider` a `/#organization`, y omite `offers` mientras `startingPriceCop` no esté aprobado.
- Sin scripts JSON-LD duplicados en ninguna página.
