import { VENDRA } from './products';

// One landing per business type (pattern from Square and Siigo). Every situation points at a verified feature in
// VENDRA.features, typed so a renamed or invented feature fails the build. No stats, clients, prices or legal claims.
type FeatureTitle = (typeof VENDRA.features)[number]['title'];
export type Situation = { title: string; text: string; feature: FeatureTitle };
export type VendraSegment = {
  slug: string;
  /** Exactly as in VENDRA.segments. */
  segment: (typeof VENDRA.segments)[number];
  /** Short label for links and the breadcrumb. */
  label: string;
  /** "tu ferretería": used in the section headings. */
  yours: string;
  h1: string;
  flow: string;
  intro: string;
  situations: [Situation, Situation, Situation];
  seo: { title: string; description: string };
};

export const VENDRA_SEGMENTS: VendraSegment[] = [
  {
    slug: 'tiendas',
    segment: 'Tiendas y minimercados',
    label: 'Tiendas y minimercados',
    yours: 'tu tienda',
    h1: 'Vendra POS para tiendas y minimercados.',
    flow: 'El vendedor arma el pedido en el piso y la caja lo cobra con un código de 4 dígitos.',
    intro: 'Mientras alguien atiende en los pasillos, la caja sigue cobrando. Cada venta sale con su recibo y queda registrada en el punto.',
    situations: [
      { title: 'Fila en la caja a la hora pico', feature: 'Venta separada del cobro', text: 'El vendedor arma el pedido del siguiente cliente mientras la caja cobra al anterior. La cajera digita el código de 4 dígitos y cobra sin volver a registrar producto por producto.' },
      { title: 'El cliente quiere pagar por Nequi', feature: 'Medios de pago locales', text: 'Efectivo, Nequi, Daviplata o Bancolombia: la cajera elige el medio de pago al cobrar y aplica el descuento ahí mismo.' },
      { title: 'Se cae el internet a media tarde', feature: 'Sigue vendiendo sin internet', text: 'Vendra se instala como aplicación. Si se cae la red, las ventas se guardan en cola y se envían cuando vuelve la conexión.' },
    ],
    seo: {
      title: 'POS para tiendas y minimercados en Colombia | Vendra POS',
      description: 'Sistema POS para tiendas y minimercados: el vendedor arma el pedido en el piso y la caja lo cobra con un código de 4 dígitos. Nequi, Daviplata y factura electrónica DIAN.',
    },
  },
  {
    slug: 'ferreterias',
    segment: 'Ferreterías',
    label: 'Ferreterías',
    yours: 'tu ferretería',
    h1: 'Vendra POS para ferreterías.',
    flow: 'El vendedor arma el pedido en el mostrador y la caja lo cobra con un código de 4 dígitos.',
    intro: 'El vendedor se queda con el cliente buscando cada referencia. La caja recibe el pedido completo y solo tiene que cobrar.',
    situations: [
      { title: 'Un cliente pide 15 referencias en el mostrador', feature: 'Venta separada del cobro', text: 'El vendedor las agrega al pedido desde la tablet mientras las busca con el cliente. Al terminar, el cliente lleva un código de 4 dígitos a la caja y la cajera cobra el pedido completo.' },
      { title: 'Un contratista pide factura electrónica', feature: 'Factura electrónica', text: 'Al cobrar, la caja emite la factura electrónica ante la DIAN con su número y CUFE. El recibo sale en la impresora térmica o en PDF.' },
      { title: 'Varios vendedores y una sola caja', feature: 'Cada rol ve lo suyo', text: 'Cada vendedor entra con su usuario y arma sus pedidos. La cajera cobra con su PIN y el administrador del punto ve lo de su punto.' },
    ],
    seo: {
      title: 'POS para ferreterías en Colombia | Vendra POS',
      description: 'Sistema POS para ferreterías: el vendedor arma el pedido en el mostrador y la caja lo cobra con un código de 4 dígitos. Factura electrónica DIAN, roles y cierre de caja.',
    },
  },
  {
    slug: 'restaurantes',
    segment: 'Restaurantes y cafeterías',
    label: 'Restaurantes y cafeterías',
    yours: 'tu restaurante',
    h1: 'Vendra POS para restaurantes y cafeterías.',
    flow: 'El vendedor arma el pedido junto al cliente y la caja lo cobra con un código de 4 dígitos.',
    intro: 'Una persona toma pedidos desde el celular o la tablet y la caja se dedica a cobrar. El recibo sale en la impresora térmica o en PDF.',
    situations: [
      { title: 'Fila en el mostrador a la hora del almuerzo', feature: 'Venta separada del cobro', text: 'Mientras la caja cobra, alguien más toma los pedidos de la fila desde el celular. Cada cliente llega a la caja con su código de 4 dígitos y la cajera cobra sin volver a digitar el pedido.' },
      { title: 'La cajera cobra sin tocar el mouse', feature: 'Caja pensada para teclado', text: 'Con atajos de teclado se vende, se cierra la caja y se consultan los reportes. Menos clics en los minutos de más movimiento.' },
      { title: 'Cuadrar la caja al cerrar', feature: 'Cierre y arqueo', text: 'Al final del día la caja se cierra con arqueo, y cada devolución queda registrada con su motivo.' },
    ],
    seo: {
      title: 'POS para restaurantes y cafeterías en Colombia | Vendra POS',
      description: 'Sistema POS para restaurantes y cafeterías: el pedido se arma junto al cliente y la caja lo cobra con un código de 4 dígitos. Atajos de teclado, cierre con arqueo y factura DIAN.',
    },
  },
  {
    slug: 'distribuidoras',
    segment: 'Distribuidoras',
    label: 'Distribuidoras',
    yours: 'tu distribuidora',
    h1: 'Vendra POS para distribuidoras.',
    flow: 'El vendedor arma el pedido en el piso y la caja lo cobra con un código de 4 dígitos.',
    intro: 'Los pedidos largos se arman con calma junto al cliente, y la caja los cobra en una sola operación.',
    situations: [
      { title: 'Un tendero llega a surtir con una lista larga', feature: 'Venta separada del cobro', text: 'El vendedor arma el pedido con él, producto por producto, desde la tablet. En la caja basta el código de 4 dígitos para cobrar el pedido completo.' },
      { title: 'Más de un punto, cada uno con sus precios', feature: 'Varios puntos de venta', text: 'Una empresa con varios puntos de venta, y cada punto con sus precios diferenciales, sus usuarios y su cierre de caja.' },
      { title: 'Saber qué queda en cada punto', feature: 'Inventario por punto', text: 'Con el módulo de inventario ves existencias por producto y punto, reposición, mermas y movimientos. Es opcional y se activa por empresa.' },
    ],
    seo: {
      title: 'POS para distribuidoras en Colombia | Vendra POS',
      description: 'Sistema POS para distribuidoras: el vendedor arma pedidos largos en el piso y la caja los cobra con un código de 4 dígitos. Varios puntos con sus precios e inventario por punto.',
    },
  },
];

export const segmentPath = (slug: string) => `${VENDRA.path}/${slug}`;
export const segmentBySlug = (slug: string) => VENDRA_SEGMENTS.find(s => s.slug === slug);
