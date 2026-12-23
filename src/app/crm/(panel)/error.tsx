'use client';

import { PRIMARY } from '@/components/crm/ui';

export default function CrmFailed({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="grid max-w-lg gap-3">
      <h1 className="font-grotesk text-2xl font-bold">No pudimos leer los datos</h1>
      <p>La base de datos no respondió. Tus leads siguen guardados.</p>
      <button onClick={() => retry()} className={`${PRIMARY} justify-self-start`}>Volver a intentar</button>
    </div>
  );
}
