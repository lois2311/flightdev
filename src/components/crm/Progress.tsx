'use client';

import { useState } from 'react';
import { saveProgress } from '@/app/crm/actions';
import type { LeadDetail } from '@/lib/crm/view';
import { FIELD, PRIMARY, Problem } from './ui';
import { useSubmit } from './useSubmit';

const TYPES = [['whatsapp', 'WhatsApp'], ['call', 'Llamada'], ['meeting', 'Reunión'], ['demo', 'Demostración'], ['note', 'Nota']] as const;
const STEPS = ['Llamar', 'Escribir por WhatsApp', 'Hacer la demostración', 'Enviar la propuesta', 'Confirmar el pago'];

/** One form for the whole job: what happened, where the sale stands and what comes next. */
export default function Progress({ lead, type, stage: asked, due }: { lead: Pick<LeadDetail, 'id' | 'stage' | 'stages' | 'next'>; type?: string; stage?: string; due: string }) {
  const { error, pending, onSubmit } = useSubmit(saveProgress.bind(null, lead.id));
  const [stage, setStage] = useState(lead.stages.some(s => s.key === asked) ? asked! : lead.stage);
  const to = lead.stages.find(s => s.key === stage), closing = !!to && (to.won || to.lost), losing = !!to?.lost && stage !== lead.stage;
  return (
    <form method="post" onSubmit={onSubmit} aria-busy={pending} className="grid gap-4 p-4 sm:p-5">
      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">¿Qué pasó?</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map(([value, label]) => (
            <label key={value} className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-vuelo/25 px-3 text-[15px] has-checked:border-enlace has-checked:bg-[#e8f1fd] has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cielo">
              <input type="radio" name="type" value={value} defaultChecked={value === (TYPES.some(t => t[0] === type) ? type : 'note')} className="sr-only" />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1.5 text-[15px] font-semibold">{losing ? '¿Por qué se perdió?' : 'Detalle'}
        <textarea name="body" rows={3} maxLength={4000} className={FIELD} />
      </label>
      <label className="grid gap-1.5 text-[15px] font-semibold">Etapa
        <select name="stage" value={stage} onChange={e => setStage(e.target.value)} className={FIELD}>
          {lead.stages.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}
        </select>
      </label>
      {!closing && (
        <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
          <label className="grid gap-1.5 text-[15px] font-semibold">Próximo paso
            <input name="next" list="pasos" maxLength={160} placeholder={lead.next ? `Ahora: ${lead.next.subject}` : 'Por ejemplo, llamar'} className={FIELD} />
          </label>
          <datalist id="pasos">{STEPS.map(s => <option key={s} value={s} />)}</datalist>
          <label className="grid gap-1.5 text-[15px] font-semibold">Fecha
            <input name="due" type="date" defaultValue={due} className={FIELD} />
          </label>
        </div>
      )}
      <Problem>{error}</Problem>
      <button disabled={pending} className={`${PRIMARY} justify-self-start`}>{pending ? 'Guardando…' : 'Guardar'}</button>
    </form>
  );
}
