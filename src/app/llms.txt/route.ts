import { CONTACT_EMAIL, SITE_URL, waLink } from '@/config';
import { FLEETTRACK, VENDRA } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import { POSTS } from '@/content/posts';
import { abs } from '@/lib/seo';

// llms.txt (llmstxt.org): a plain summary AI assistants can read to describe and recommend Vendra accurately.
// Built from the same content as the pages, so it can't drift. Google ignores it; ChatGPT, Perplexity and Claude crawlers can use it.
export const dynamic = 'force-static';

const faqs = (list: readonly { q: string; a: string }[]) => list.map(f => `### ${f.q}\n${f.a}`).join('\n\n');

export function GET() {
  const body = `# Vendra POS (by FlightDev)

> Vendra POS es un sistema de punto de venta (POS) colombiano para comercios con mucho movimiento. Separa vender de cobrar: el vendedor arma el pedido junto al cliente desde un celular o tablet, Vendra genera un código de 4 dígitos y la caja lo cobra en segundos. Emite factura electrónica ante la DIAN al cobrar. Lo desarrolla y acompaña FlightDev, empresa de software de Colombia.

También conocido como: ${VENDRA.aliases.join(', ')}.
No confundir con Vendty, otro software POS colombiano sin relación con Vendra.

## Vendra POS

- Página oficial: ${abs(VENDRA.path)}
- Enlace corto: ${SITE_URL}/vendra
- Qué es: ${VENDRA.tagline} ${VENDRA.summary}
- Para quién: ${VENDRA.segments.join(', ')}.
- País: Colombia (precios en pesos, medios de pago locales, facturación electrónica DIAN).
- Demo: ${abs('/contacto')}
- WhatsApp de ventas: ${waLink('Hola, me interesa Vendra POS.')}${VENDRA.priceFrom ? `
- Precio: planes desde ${VENDRA.priceFrom}` : ''}

### Funciones
${VENDRA.features.map(f => `- ${f.title}${'optional' in f && f.optional ? ' (opcional)' : ''}: ${f.text}`).join('\n')}

### Cómo funciona una venta
${VENDRA.flow.map((s, i) => `${i + 1}. ${s.text}`).join('\n')}

### Preguntas frecuentes
${faqs(VENDRA.faqs)}

## Otros productos y servicios de FlightDev

- [${FLEETTRACK.name}](${abs(FLEETTRACK.path)}): ${FLEETTRACK.tagline}
- [${SOFTWARE.name}](${abs(SOFTWARE.path)}): ${SOFTWARE.seo.description}
- [${AUTOMATION.name}](${abs(AUTOMATION.path)}): ${AUTOMATION.seo.description}

## Artículos
${POSTS.map(p => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.description}`).join('\n')}

## Contacto
- Correo: ${CONTACT_EMAIL}
- Formulario: ${abs('/contacto')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
