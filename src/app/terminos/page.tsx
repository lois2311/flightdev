import Link from 'next/link';
import LegalPage from '@/components/site/LegalPage';
import { CONTACT_EMAIL } from '@/config';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Términos de servicio',
  description: 'Condiciones de uso del sitio web de FlightDev y del servicio Vendra, incluida su conexión con WhatsApp Business.',
  path: '/terminos',
});

export default function TermsPage() {
  return (
    <LegalPage title="Términos de servicio" path="/terminos" version="2026-12" pending={['razón social', 'NIT', 'revisión por asesor legal']}>
      <p>Estos términos regulan el uso del sitio web de FlightDev y del servicio Vendra, incluida su conexión con WhatsApp Business. Al navegar el sitio o usar Vendra aceptas estas condiciones.</p>

      <h2>1. Información del sitio</h2>
      <p>La información sobre productos y servicios es descriptiva y puede cambiar. Las condiciones comerciales de cada producto o proyecto (alcance, precio, soporte, niveles de servicio) se definen en la propuesta o el contrato correspondiente, no en este sitio.</p>

      <h2>2. Simulaciones y esquemas</h2>
      <p>Algunas secciones muestran simulaciones animadas o esquemas conceptuales para explicar cómo funciona un producto. Están identificadas como tales y no son capturas de datos reales de clientes.</p>

      <h2>3. Propiedad intelectual</h2>
      <p>Las marcas FlightDev, Vendra y FleetTrack, los logotipos, textos, diseños y código de este sitio pertenecen a FlightDev o a sus titulares. No se permite su reproducción sin autorización.</p>

      <h2>4. Uso permitido</h2>
      <p>No está permitido usar el sitio, sus formularios o Vendra para enviar información falsa, datos de terceros sin autorización, publicidad no solicitada o contenido malicioso, ni intentar acceder a sistemas o datos no públicos.</p>

      <h2>5. Responsabilidad</h2>
      <p>Procuramos que el sitio y Vendra estén disponibles y actualizados, pero no garantizamos que funcionen sin interrupciones. Los enlaces a sitios de terceros se ofrecen como referencia y no implican responsabilidad sobre su contenido.</p>

      <h2>6. Uso de Vendra con WhatsApp Business</h2>
      <p>Vendra se conecta a WhatsApp a través de la plataforma oficial de WhatsApp Business de Meta. Vendra es un producto de FlightDev y no está afiliado, patrocinado ni respaldado por Meta o WhatsApp. Al conectar su número, el negocio:</p>
      <ul>
        <li>Declara que es titular del número o está autorizado para conectarlo, y que la información que entrega es veraz.</li>
        <li>Acepta también los <a href="https://www.whatsapp.com/legal/business-terms" target="_blank" rel="noopener noreferrer">Términos de WhatsApp Business</a>, la <a href="https://business.whatsapp.com/policy" target="_blank" rel="noopener noreferrer">Política de WhatsApp Business</a> y la Política de Comercio de Meta, y se compromete a cumplirlos.</li>
        <li>Se obliga a contar con la autorización de sus clientes para contactarlos por WhatsApp y para tratar sus datos, y a no enviar spam ni contenido ilegal, engañoso o prohibido por esas políticas.</li>
        <li>Entiende que los mensajes que envía desde Vendra pueden tener un costo que Meta cobra directamente al negocio, con el medio de pago que el negocio registre ante Meta. Lo que responde desde su celular sigue las condiciones de la app de WhatsApp Business.</li>
        <li>Conoce las condiciones de la coexistencia que define Meta: el historial (hasta seis meses de chats individuales) solo se comparte si el negocio lo acepta; los chats de grupo, mensajes temporales, de ver una sola vez, ubicación en tiempo real, listas de difusión y llamadas no pasan a Vendra; y algunos dispositivos vinculados pueden desconectarse al conectar.</li>
        <li>Puede desconectar Vendra en cualquier momento desde su app de WhatsApp Business o escribiéndonos, y pedir la eliminación de sus datos como se indica en <Link href="/eliminar-datos">cómo eliminar tus datos</Link>.</li>
      </ul>
      <p>FlightDev puede suspender la conexión de un negocio que incumpla estas condiciones o las políticas de Meta, o si Meta lo exige. La disponibilidad de WhatsApp depende de Meta; FlightDev no responde por cambios, interrupciones o bloqueos que Meta aplique a una cuenta o número.</p>

      <h2>7. Datos personales</h2>
      <p>El tratamiento de datos se rige por nuestra <Link href="/privacidad">política de tratamiento de datos personales</Link>.</p>

      <h2>8. Ley aplicable y contacto</h2>
      <p>Estos términos se rigen por las leyes de la República de Colombia. Para cualquier inquietud escribe a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </LegalPage>
  );
}
