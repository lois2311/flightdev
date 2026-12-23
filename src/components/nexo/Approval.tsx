'use client';

import { useState } from 'react';
import Image from 'next/image';
import quote from '@/content/media/nexo/cotizacion.webp';
import yes from '@/content/media/nexo/si.webp';
import no from '@/content/media/nexo/no.webp';
import { cop } from '@/content/vendra-sample';
import s from './approval.module.css';

/** The jobs in the capture and where their buttons sit (top, in % of its height). Prices include tax, as on screen. */
const JOBS = [
  { name: 'Pastillas de freno delanteras', price: 224910, top: 22.6 },
  { name: 'Disco de freno ventilado, 2 unidades', price: 390320, top: 40.7 },
  { name: 'Cambio de pastillas y discos', price: 142800, top: 59.27 },
  { name: 'Balanceo de las cuatro ruedas', price: 71400, top: 80.83 },
];

/** What the customer gets by link: the real quote, answered on its own capture. Approving part of it is allowed. */
export default function Approval() {
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null, null, null]);
  const left = answers.filter(a => a === null).length, approved = answers.filter(Boolean).length;
  const total = JOBS.reduce((sum, j, i) => sum + (answers[i] ? j.price : 0), 0);
  const answer = (i: number, value: boolean) => setAnswers(a => a.map((v, k) => (k === i ? value : v)));

  return (
    <div className={s.piece}>
      <div className={s.phone}>
        <div className={s.screen}>
          <Image src={quote} alt="Cotización de la orden ODS-000482: chirrido al frenar en bajada y vibración en el timón" sizes="380px" />
          {JOBS.map((j, i) => (
            <div key={j.name} role="group" aria-label={`${j.name}, ${cop(j.price)}`}>
              {[true, false].map(value => (
                <button key={String(value)} type="button" onClick={() => answer(i, value)} aria-pressed={answers[i] === value}
                  className={s.button} style={{ top: `${j.top}%`, left: value ? '7.44%' : '51.03%', backgroundImage: `url(${(value ? yes : no).src})` }}>
                  <span className="sr-only">{value ? 'Aprobar' : 'No aprobar'}</span>
                </button>
              ))}
            </div>
          ))}
          <span aria-hidden="true" className={s.total}>{cop(total)}</span>
        </div>
      </div>
      <p role="status" className={s.said}>
        {left === 4 ? 'Toca Aprobar o No aprobar en cada trabajo.'
          : left ? `Apruebas ${cop(total)}. ${left === 1 ? 'Falta 1 trabajo' : `Faltan ${left} trabajos`} por responder.`
            : approved ? `Listo: ${approved} de 4 trabajos por ${cop(total)}. El taller empieza solo con lo aprobado.` : 'No apruebas ningún trabajo. El taller lo ve y no empieza.'}
      </p>
    </div>
  );
}
