'use client';

import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { waLink } from '@/config';
import { waNumber } from '@/lib/crm/view';

/** Opens the chat in another tab and leaves the lead's page ready to write down what happened: otherwise nobody does. */
export default function WhatsApp({ id, name, phone, text, className, children }: { id: string; name: string; phone: string; text: string; className: string; children?: string }) {
  const router = useRouter();
  return (
    <a href={waLink(text, waNumber(phone))} target="_blank" rel="noopener noreferrer" aria-label={children ? undefined : `Escribir a ${name} por WhatsApp`}
      onClick={() => router.push(`/crm/leads/${id}?con=whatsapp`)} className={className}>
      <MessageCircle size={18} aria-hidden="true" />{children}
    </a>
  );
}
