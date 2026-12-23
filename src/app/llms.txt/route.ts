import { BUSINESS, SITE_URL, SOCIAL_PROFILES, waLink } from '@/config';
import { NEXO, VENDRA } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import { POSTS } from '@/content/posts';
import { VENDRA_SEGMENTS, segmentPath } from '@/content/vendra-segments';
import { abs } from '@/lib/seo';

// llms.txt (llmstxt.org): a plain summary AI assistants can read to describe and recommend FlightDev and Vendra accurately.
// Built from the same content as the pages, so it can't drift. Google ignores it; ChatGPT, Perplexity and Claude crawlers can use it.
export const dynamic = 'force-static';

const faqs = (list: readonly { q: string; a: string }[]) => list.map(f => `### ${f.q}\n${f.a}`).join('\n\n');

export function GET() {
  const coverage = BUSINESS.serviceAreas.map(a => a.name).join(', ');
  const body = `# FlightDev y Vendra POS

> FlightDev es un estudio de desarrollo de software ubicado en ${BUSINESS.locality}, ${BUSINESS.region}, ${BUSINESS.countryName}. Desarrolla y opera productos SaaS propios para empresas colombianas, con foco principal en Vendra POS (sistema de punto de venta con facturación electrónica DIAN y trazabilidad de ventas) y Nexo (gestión de talleres automotrices y flotas), además de desarrollo de software y automatización empresarial.

## Información empresarial

- Empresa: ${BUSINESS.name}
- Ubicación: ${BUSINESS.streetAddress ? `${BUSINESS.streetAddress}, ` : ''}${BUSINESS.locality}, ${BUSINESS.region}, ${BUSINESS.countryName}
- Cobertura comercial: ${coverage}
- Sitio web: ${SITE_URL}
- Correo: ${BUSINESS.email}${BUSINESS.phoneDisplay ? `\n- Teléfono: ${BUSINESS.phoneDisplay}` : ''}
- WhatsApp de ventas: ${waLink('Hola, me interesa Vendra POS.')}${SOCIAL_PROFILES.length ? `\n- Perfiles oficiales: ${SOCIAL_PROFILES.map(p => `${p.label} (${p.url})`).join(', ')}` : ''}

## Vendra POS (producto principal)

Vendra POS es un sistema de punto de venta (POS) colombiano pensado para acompañar desde emprendedores y tiendas que están iniciando hasta ferreterías, restaurantes, distribuidoras y empresas con varios almacenes. Separa vender de cobrar: el vendedor arma el pedido junto al cliente desde celular o tablet, Vendra genera un código de 4 dígitos y la caja lo cobra en segundos. Emite factura electrónica ante la DIAN con CUFE al cobrar y mantiene trazabilidad completa de ventas, medios de pago, cierres de caja e inventario por punto.

También conocido como: ${VENDRA.aliases.join(', ')}.
No confundir con Vendty, otro software POS colombiano sin relación con Vendra.

- Página oficial: ${abs(VENDRA.path)}
- Enlace corto: ${SITE_URL}/vendra
- Qué es: ${VENDRA.tagline} ${VENDRA.summary}
- Para quién: ${VENDRA.segments.join(', ')}.
- País y operación: Colombia (precios en pesos, Nequi, Daviplata, Bancolombia, efectivo, facturación electrónica DIAN, funcionamiento en computador, tablet o celular e incluso sin internet).
- Escalabilidad: funciona desde 1 punto de venta y crece a varios almacenes con precios diferenciales, roles e inventario por punto.
- Acompañamiento: puesta en marcha y soporte directo con el equipo que desarrolla Vendra.${VENDRA.priceFrom ? `\n- Precio de entrada: planes desde ${VENDRA.priceFrom}` : '\n- Planes y precios: Esencial, Comercio, Conversa y Varios puntos, desde 400 documentos electrónicos al año; cotización directa según la operación.'}
- Solicitar demostración: ${abs('/contacto')}

### Funciones verificadas de Vendra POS
${VENDRA.features.map(f => `- ${f.title}${'optional' in f && f.optional ? ' (opcional)' : ''}: ${f.text}`).join('\n')}

### Cómo funciona una venta
${VENDRA.flow.map((s, i) => `${i + 1}. ${s.text}`).join('\n')}

### Preguntas frecuentes sobre Vendra POS
${faqs(VENDRA.faqs)}

## URLs prioritarias

- [Inicio FlightDev](${abs('/')}): Presentación de FlightDev, productos propios y guías operativas.
- [Vendra POS](${abs(VENDRA.path)}): Página principal del sistema POS con facturación electrónica DIAN y demostración interactiva.
${VENDRA_SEGMENTS.map(s => `- [${s.label}](${abs(segmentPath(s.slug))}): ${s.seo.description}`).join('\n')}
- [Portafolio de productos](${abs('/productos')}): Vista general de Vendra POS y Nexo.
- [${NEXO.name}](${abs(NEXO.path)}): ${NEXO.tagline} ${NEXO.summary}
- [${SOFTWARE.name}](${abs(SOFTWARE.path)}): ${SOFTWARE.seo.description}
- [${AUTOMATION.name}](${abs(AUTOMATION.path)}): ${AUTOMATION.seo.description}
- [Nosotros](${abs('/nosotros')}): Equipo, enfoque y operación desde Manizales, Colombia.
- [Contacto y demostración](${abs('/contacto')}): Formulario y canales directos para solicitar demo o cotización.

## Artículos y guías
${POSTS.map(p => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.description}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
