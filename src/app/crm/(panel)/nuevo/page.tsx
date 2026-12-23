import type { Metadata } from 'next';
import NewLead from '@/components/crm/NewLead';
import { getLead } from '@/lib/crm/server';

export const metadata: Metadata = { title: 'Nuevo lead' };

export default async function NewLeadPage({ searchParams }: PageProps<'/crm/nuevo'>) {
  const { de } = await searchParams, from = typeof de === 'string' ? await getLead(de) : null;
  return (
    <>
      <h1 className="font-grotesk text-3xl font-bold tracking-tight">{from ? `Nueva cotización para ${from.name}` : 'Nuevo lead'}</h1>
      <p className="mt-1 max-w-2xl text-vuelo/70">Queda con su número de cotización y el precio de hoy, igual que si la hubiera pedido en la página.</p>
      <NewLead from={from} />
    </>
  );
}
