// Product facts used by pages and structured data. Every feature listed here is verified in the
// product repositories (pyroventa `master`, fleettrack-pro `main`) — see docs/FLIGHTDEV_PRODUCT_STRATEGY.md.
// Do not add roadmap items here.

export type Feature = { title: string; text: string; optional?: boolean };
export type Testimonial = { quote: string; name: string; business: string; city: string };
export type VendraPlan = {
  name: string;
  audience: string;
  price: string;
  billing: string;
  documents: string;
  summary: string;
  features: readonly string[];
};

export const VENDRA = {
  slug: 'vendra',
  name: 'Vendra POS',
  path: '/productos/vendra',
  tagline: 'Punto de venta, trazabilidad y factura electrónica DIAN para comercios en Colombia.',
  summary:
    'Desde tu primera tienda hasta varios almacenes: funciona en celular, tablet o computador, separa vender de cobrar con un código de 4 dígitos y deja trazabilidad completa de ventas, caja, inventario y facturación electrónica DIAN.',
  segments: [
    'Emprendedores y tiendas que inician',
    'Tiendas y minimercados',
    'Ferreterías',
    'Restaurantes y cafeterías',
    'Distribuidoras',
    'Comercios con varios puntos de venta',
  ],
  flow: [
    { text: 'Arma el pedido desde el celular o la tablet, de pie y junto al cliente.' },
    { text: 'Vendra genera un código de 4 dígitos que el cliente lleva a la caja.' },
    { text: 'La cajera digita el código, elige el medio de pago y cobra.' },
    { text: 'Sale el recibo térmico o en PDF y la venta queda registrada en el punto.' },
  ],
  features: [
    { title: 'Venta separada del cobro', text: 'El piso vende y la caja cobra. Las filas se mueven sin que el vendedor deje al cliente.' },
    { title: 'Caja pensada para teclado', text: 'Atajos de teclado para vender, cerrar caja y consultar reportes sin tocar el mouse.' },
    { title: 'Medios de pago locales', text: 'Efectivo y transferencias como Nequi, Daviplata y Bancolombia, con descuentos al cobrar.' },
    { title: 'Cierre y arqueo', text: 'Cierre de caja con arqueo y devoluciones registradas con su motivo.' },
    { title: 'Varios puntos de venta', text: 'Una empresa, varios puntos, con precios diferenciales por punto.' },
    { title: 'Cada rol ve lo suyo', text: 'Vendedor, cajero con PIN, administrador de punto y administrador de empresa.' },
    { title: 'Sigue vendiendo sin internet', text: 'Aplicación web instalable: si se cae la red, las ventas se guardan en cola y se envían al volver.' },
    { title: 'Factura electrónica', text: 'La caja emite la factura electrónica ante la DIAN, con su número y CUFE, al cobrar. Cada plan trae sus documentos del año y puedes ampliarlos.' },
    { title: 'Acompañamiento personal', text: 'Una persona del equipo te acompaña en la puesta en marcha y después. No eres un ticket más en una empresa con miles de clientes.' },
    { title: 'Impresión térmica y PDF', text: 'Recibos en impresora térmica o en PDF para enviar al cliente.' },
    { title: 'Inventario por punto', text: 'Existencias por producto y punto, reposición, mermas y movimientos. Se activa por empresa.', optional: true },
  ] satisfies Feature[],
  // Numbers shown on the home. The first is a business figure given by the team (nov 2026); the rest are product facts.
  highlights: [
    { value: '+5.000', text: 'facturas electrónicas emitidas con Vendra en un solo mes.' },
    { value: '4', text: 'dígitos tiene el código que el cliente lleva a la caja. La cajera lo digita y cobra.' },
    { value: '3', text: 'billeteras locales además del efectivo: Nequi, Daviplata y Bancolombia.' },
  ],
  faqs: [
    { q: '¿Qué es un software POS?', a: 'Es el programa con el que un negocio vende, cobra y registra cada venta. Una caja registradora suma y guarda el efectivo; un POS como Vendra además deja escrito qué se vendió, quién lo vendió y cómo pagó el cliente, hace el cierre de caja y emite la factura electrónica.' },
    { q: '¿Cuándo debo entregar factura electrónica y no tiquete POS?', a: 'Cuando la venta supera 5 UVT, que en 2026 son $261.870 antes de impuestos, y siempre que el cliente la pida. En esos casos Vendra emite la factura electrónica desde la misma caja. Tu contador te confirma qué documento le corresponde a tu negocio.' },
    { q: '¿Vendra funciona si se cae el internet?', a: 'Sí. Vendra es una aplicación web instalable: cuando la conexión falla, las ventas quedan en cola en el equipo y se envían automáticamente cuando vuelve la red. El estado de sincronización está siempre visible.' },
    { q: '¿Sirve para un negocio con un solo punto de venta?', a: 'Sí. Funciona con un punto y crece a varios puntos de la misma empresa, cada uno con sus precios, usuarios y cierres de caja.' },
    { q: '¿Qué medios de pago puedo registrar?', a: 'Efectivo y transferencias como Nequi, Daviplata y Bancolombia. Los descuentos se aplican al momento de cobrar.' },
    { q: '¿Maneja inventario?', a: 'Vendra tiene un módulo de inventario opcional por empresa: existencias por producto y punto, reposición, mermas y movimientos. Lo activamos cuando tu operación lo necesita.' },
    { q: '¿Vendra emite facturación electrónica?', a: 'Sí. Vendra emite la factura electrónica ante la DIAN, con su número y CUFE, en el momento de cobrar. Los planes traen desde 400 documentos al año y puedes ampliarlos según el volumen de tu negocio.' },
    { q: '¿Quién me ayuda a empezar?', a: 'Una persona de nuestro equipo. Configuramos contigo los puntos, los usuarios, los productos y la facturación, y sigues hablando con la misma gente después. Como no atendemos miles de clientes, cada negocio tiene acompañamiento directo.' },
    { q: '¿Cómo paso mis productos a Vendra?', a: 'En la puesta en marcha cargamos tus productos contigo. Si ya los tienes en una hoja de cálculo o en otro sistema, partimos de ese listado para que no tengas que escribirlos uno por uno.' },
    { q: '¿Qué necesito de la DIAN para facturar con Vendra?', a: 'Como con cualquier sistema de facturación, tu negocio debe estar habilitado como facturador electrónico ante la DIAN y tener una resolución de numeración vigente. En la puesta en marcha te guiamos en esos pasos y dejamos la resolución configurada en Vendra.' },
    { q: '¿Necesito comprar equipos especiales?', a: 'Vendra corre en el navegador de celulares, tablets y computadores. Para recibos impresos se usa una impresora térmica compatible.' },
  ],
  // Shown only when filled, and only with real, approved data:
  // - priceFrom: display string (e.g. '$89.000 al mes')
  // - startingPriceCop: numeric COP price for SoftwareApplication Offer JSON-LD
  // - plans: structured commercial tiers
  // - testimonials: quotes from clients who gave explicit permission
  // Empty = quote CTA mode and testimonials section hidden (never fabricated).
  priceFrom: '',
  startingPriceCop: undefined as number | undefined,
  plans: [] as VendraPlan[],
  testimonials: [] as Testimonial[],
  // How people say it after a recommendation. Used as schema alternateName and in llms.txt.
  aliases: ['Vendra', 'Vendra POS', 'POS Vendra', 'Vendra punto de venta'],
  seo: {
    title: 'Software POS en Colombia con factura DIAN | Vendra POS',
    description: 'Punto de venta para tiendas y ferreterías: el vendedor arma el pedido en el celular y la caja lo cobra con un código. Nequi, cierre de caja y factura DIAN.',
  },
} as const;

export function getVendraConversionState(vendra: {
  priceFrom: string;
  plans: readonly VendraPlan[];
  testimonials: readonly Testimonial[];
}) {
  const hasPublicPlans = vendra.plans.length > 0;
  const hasPriceFrom = vendra.priceFrom.trim().length > 0;
  return {
    hasPublicPlans,
    hasPriceFrom,
    showQuoteCta: !hasPublicPlans && !hasPriceFrom,
    showTestimonials: vendra.testimonials.length > 0,
  };
}

export const NEXO = {
  slug: 'nexo',
  name: 'Nexo',
  path: '/productos/nexo',
  tagline: 'Del ingreso a la entrega.',
  summary:
    'Un solo aplicativo para el mundo automotriz: Nexo Taller para recepción, órdenes de trabajo, cotizaciones, WhatsApp y factura electrónica DIAN; y FleetTrack para flotas, conductores, turnos y control económico.',
  segments: [
    'Talleres automotrices y centros de servicio',
    'Talleres con flota propia o clientes corporativos',
    'Empresas de transporte especial y corporativo',
    'Operadores de flotas en Colombia',
  ],
  tallerModules: [
    { title: 'Recepción en bahía', text: 'Ingreso desde tablet con mapa de daños, fotos anotadas y comparación visual entre ingreso y entrega.' },
    { title: 'Órdenes de trabajo por etapas', text: 'Cada placa avanza por Recepción, Diagnóstico, Cotización, Reparación y Entrega con bahía y responsable.' },
    { title: 'Cotización y aprobación digital', text: 'Envías la cotización por enlace o WhatsApp. Tu cliente ve las fotos de la inspección y aprueba desde su celular.' },
    { title: 'CRM, WhatsApp y recordatorios', text: 'Vista 360 del cliente, historial por placa, mantenimientos por vencer, cola de seguimiento y campañas por WhatsApp.' },
    { title: 'Agenda y citas', text: 'Programación de citas según los horarios reales de atención y capacidad de tus bahías.' },
    { title: 'Inventario y catálogo', text: 'Repuestos, mano de obra y existencias descontadas directo sobre cada orden de trabajo.' },
    { title: 'Factura electrónica DIAN y cartera', text: 'Emisión fiscal desde la orden cerrada, pagos, control de caja y seguimiento de cuentas por cobrar.' },
    { title: 'Historial y encuestas', text: 'Hoja de vida completa de cada vehículo por placa y encuesta automática al entregar las llaves.' },
  ] satisfies Feature[],
  fleetModules: [
    { title: 'Vehículos y documentos', text: 'Hoja de vida de cada vehículo: kilometraje, SOAT, revisión técnico-mecánica e historial conectado con el taller.' },
    { title: 'Conductores y metas', text: 'Perfil de cada conductor, desempeño económico y metas asignadas por periodo.' },
    { title: 'Turnos y app del conductor', text: 'El conductor abre y cierra turno desde su celular; tú ves la operación y programas horarios en tiempo real.' },
    { title: 'Ingresos, gastos y combustible', text: 'Control económico por turno, conductor y vehículo, con reportes para decidir cada semana.' },
    { title: 'Servicios y enlace público', text: 'Despacho de servicios privados con un enlace público para que tu cliente consulte el estado sin crear cuenta.' },
    { title: 'Mantenimiento conectado', text: 'El mantenimiento preventivo y correctivo de tu flota aterriza directo en las órdenes de Nexo Taller.' },
  ] satisfies Feature[],
  problems: [
    'La orden de trabajo vive en un cuaderno, las fotos de ingreso en un chat y la cotización en un PDF suelto.',
    'El cliente llama tres veces al día para preguntar si su carro ya está listo o cuánto va a costar.',
    'Los vencimientos de SOAT, técnico-mecánica y mantenimientos de la flota se recuerdan cuando el vehículo ya falló.',
    'No sabes cuánto produjo cada bahía ni cuánto costó cada vehículo hasta que cierra el mes.',
  ],
  faqs: [
    { q: '¿Cómo elijo un software para mi taller mecánico?', a: 'Revisa cinco cosas: que la recepción se haga con fotos desde una tablet o un celular, que el cliente pueda aprobar la cotización sin llamadas, que cada orden muestre su etapa y su responsable, que los repuestos se descuenten del inventario y que facture ante la DIAN desde la misma orden. Pide una demo con un caso de tu taller, de principio a fin.' },
    { q: '¿Qué es una orden de trabajo digital?', a: 'Es el registro de todo lo que le pasa a un vehículo en el taller: cómo llegó, qué se le encontró, qué autorizó el cliente, qué se hizo y cuánto costó. En Nexo cada orden avanza por recepción, diagnóstico, cotización, aprobación, reparación y entrega, y queda guardada en el historial de la placa.' },
    { q: '¿Cuánto cuesta Nexo?', a: 'Se cotiza según los módulos que actives y el tamaño de tu operación. En la demo revisamos qué necesitas primero y te enviamos el valor por escrito.' },
    { q: '¿Sirve para un taller pequeño o de motos?', a: 'Sí. Puedes empezar con recepción, órdenes y cotizaciones, y activar lo demás cuando lo necesites. Las órdenes también reciben motos.' },
    { q: '¿Puedo usar solo Nexo Taller o solo FleetTrack?', a: 'Sí. Nexo reúne los dos módulos en una sola plataforma, pero activas primero el que tu operación necesita hoy: gestión de taller, control de flotas o ambos conectados.' },
    { q: '¿Cómo aprueba una cotización mi cliente?', a: 'Desde la orden de trabajo envías un enlace por WhatsApp. Tu cliente abre la cotización en su celular, revisa las fotos anotadas de la inspección y aprueba sin crear cuenta.' },
    { q: '¿Nexo Taller emite factura electrónica ante la DIAN?', a: 'Sí. Al cerrar la orden puedes facturar electrónicamente ante la DIAN, registrar pagos en caja y llevar el control de cartera pendiente.' },
    { q: '¿FleetTrack incluye rastreo GPS continuo?', a: 'No. FleetTrack se enfoca en la operación diaria: vehículos, conductores, turnos, ingresos, gastos, mantenimiento y despacho de servicios.' },
    { q: '¿Qué equipos necesito en la bahía o para mis conductores?', a: 'Cualquier tablet o celular con navegador. La recepción de bahía y la app del conductor están pensadas para botones grandes y tareas rápidas.' },
    { q: '¿Cómo pasamos nuestros clientes, vehículos e inventario a Nexo?', a: 'En la puesta en marcha importamos tus listados contigo y configuramos tus horarios, plantillas de WhatsApp y resolución de facturación.' },
  ],
  seo: {
    title: 'Software para talleres mecánicos en Colombia | Nexo',
    description: 'Recibe cada carro con fotos y mapa de daños, cotiza por enlace y factura ante la DIAN. Órdenes de trabajo por etapas, citas, WhatsApp y control de flotas.',
  },
} as const;

export const FLEETTRACK = {
  slug: 'fleettrack',
  name: 'FleetTrack',
  path: '/productos/nexo',
  tagline: 'Gestión de flotas integrada dentro de Nexo.',
  summary:
    'Vehículos, conductores, turnos, ingresos, gastos, mantenimiento y servicios en una sola plataforma. El administrador opera desde el panel y el conductor desde su celular.',
  segments: NEXO.segments,
  modules: NEXO.fleetModules,
  problems: NEXO.problems,
  faqs: NEXO.faqs,
  seo: NEXO.seo,
} as const;
