import Link from 'next/link';
import LegalPage from '@/components/site/LegalPage';
import { CONTACT_EMAIL } from '@/config';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Cómo eliminar tus datos',
  description: 'Cómo un negocio desconecta Vendra de WhatsApp Business y pide borrar sus contactos, chats y datos, y cómo cualquier persona pide eliminar los datos que FlightDev tiene sobre ella.',
  path: '/eliminar-datos',
});

const MAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Eliminar mis datos')}`;

export default function DeleteDataPage() {
  return (
    <LegalPage title="Cómo eliminar tus datos" path="/eliminar-datos" version="2026-12" pending={['plazos confirmados', 'revisión por asesor legal']}>
      <p>Puedes pedir en cualquier momento que FlightDev elimine los datos que tiene sobre ti o sobre tu negocio. La solicitud es gratuita.</p>

      <h2>1. Si tu negocio conectó WhatsApp Business a Vendra</h2>
      <ol>
        <li><strong>Desconecta Vendra</strong> (opcional, pero detiene la sincronización de inmediato): en la app de WhatsApp Business de tu celular, entra a la configuración de la cuenta, busca la conexión con Vendra en la sección de plataforma empresarial o dispositivos conectados, y elige desconectar. Los menús de WhatsApp pueden cambiar con cada versión.</li>
        <li><strong>Pide la eliminación</strong> escribiendo a <a href={MAIL}>{CONTACT_EMAIL}</a> con el asunto «Eliminar mis datos» desde el correo registrado en Vendra, indicando:
          <ul>
            <li>Nombre del negocio y NIT o documento.</li>
            <li>Número de WhatsApp conectado.</li>
            <li>Si quieres borrar todo o solo lo sincronizado desde WhatsApp (contactos y chats).</li>
          </ul>
        </li>
        <li><strong>Confirmamos tu identidad</strong> respondiendo al correo registrado o al número conectado, para evitar que un tercero borre tus datos.</li>
      </ol>

      <h2>2. Qué se elimina</h2>
      <ul>
        <li>Contactos, conversaciones e historial sincronizados desde WhatsApp Business.</li>
        <li>Imágenes, audios, documentos y demás archivos de esos chats.</li>
        <li>Los identificadores y credenciales de acceso de tu cuenta de WhatsApp Business guardados en Vendra.</li>
        <li>Si pides cerrar la cuenta, también los datos de clientes, productos y usuarios de tu negocio en Vendra.</li>
      </ul>
      <p>Solo conservamos lo que la ley nos obliga a guardar, como facturas y registros contables, y solo por el tiempo que exige la ley. Los mensajes que ya están en la app de WhatsApp de tu celular o de tus clientes no se ven afectados: esos los controla WhatsApp.</p>

      <h2>3. Plazos</h2>
      <p>Confirmamos que recibimos tu solicitud en un máximo de cinco (5) días hábiles y la completamos en un máximo de quince (15) días hábiles, el plazo que fija la Ley 1581 de 2012 para los reclamos. Te avisamos por correo cuando los datos estén eliminados. Las copias de respaldo se sobrescriben en un máximo de treinta (30) días adicionales.</p>

      <h2>4. Si nos contactaste por el sitio web</h2>
      <p>Si nos dejaste tus datos en un formulario o por WhatsApp, escribe a <a href={MAIL}>{CONTACT_EMAIL}</a> con tu nombre y el correo o número con el que nos contactaste, y borramos tu solicitud y tus datos de contacto en los mismos plazos.</p>

      <h2>5. Si eres cliente de un negocio que usa Vendra</h2>
      <p>El negocio que te escribe es el responsable de tus datos. Puedes pedirle directamente que los elimine, o escribirnos y le trasladamos tu solicitud.</p>

      <p>Más detalles en nuestra <Link href="/privacidad">política de privacidad</Link>.</p>
    </LegalPage>
  );
}
