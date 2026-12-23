import { describe, expect, it } from 'vitest';
import { bodyLines, dayQueue, greeting, quoteState, waNumber, type Lead } from './view';

const NOW = Date.parse('2026-12-23T01:00:00Z'); // still the 22nd in Bogotá, 8 p. m.
const lead = (over: Partial<Lead>): Lead => ({
  id: 'x', product: 'vendra', pipeline: 'vendra', stage: 'contacted', stageName: 'Contactado', won: false, lost: false, name: 'Ana Ruiz', company: null,
  phone: '300 123 4567', email: null, message: null, source: null, medium: null, landing: null, createdAt: '2026-12-20T15:00:00Z', updatedAt: '2026-12-20T15:00:00Z',
  quote: null, waitingSince: null, next: null, ...over,
});
const quote = (valid_until: string | null, total: number | null = 499_900) =>
  ({ number: 'COT-AAAAA', product: 'vendra', plan: 'comercio', plan_name: 'Comercio', pay: 'mensual', total, lines: [], note: '', valid_until }) as Lead['quote'];

describe('CRM view', () => {
  it('puts each open lead once in the day queue, under its most urgent reason, by the Bogotá calendar', () => {
    const q = dayQueue([
      lead({ id: 'late', next: { subject: 'Llamar', dueAt: '2026-12-21T14:00:00Z' }, quote: quote('2026-12-22') }),
      lead({ id: 'today', next: { subject: 'Demo', dueAt: '2026-12-22T14:00:00Z' } }),
      lead({ id: 'tomorrow', next: { subject: 'Demo', dueAt: '2026-12-23T14:00:00Z' } }),
      lead({ id: 'new2', waitingSince: '2026-12-22T23:00:00Z' }),
      lead({ id: 'new1', waitingSince: '2026-12-20T15:00:00Z', next: { subject: 'Primer contacto', dueAt: '2026-12-21T15:00:00Z' } }),
      lead({ id: 'expiring', quote: quote('2026-12-24'), next: { subject: 'Demo', dueAt: '2026-12-29T14:00:00Z' } }),
      lead({ id: 'adrift' }),
      lead({ id: 'won', won: true, waitingSince: '2026-12-20T15:00:00Z' }),
    ], NOW);
    const ids = (g: { lead: Lead }[]) => g.map(d => d.lead.id);
    expect([ids(q.waiting), ids(q.due), ids(q.expiring), ids(q.adrift), q.later]).toEqual([['new1', 'new2'], ['late', 'today'], ['expiring'], ['adrift'], 1]);
    expect(q.waiting.map(d => [d.why, d.late])).toEqual([['Llegó hace 2 días', true], ['Llegó hace 2 h', false]]);
    expect(q.due.map(d => [d.why, d.late])).toEqual([['Llamar, venció ayer', true], ['Demo, hoy', false]]);
    expect(q.expiring[0].why).toBe('COT-AAAAA vence el 24 de dic');
  });

  it('never offers an expired price, and dials Colombian mobiles with their country code', () => {
    expect(greeting(lead({ quote: quote('2026-12-22') }), 'Vale', NOW)).toContain('por $499.900');
    expect(greeting(lead({ quote: quote('2026-12-21') }), 'Vale', NOW)).not.toContain('$');
    expect(quoteState(lead({ quote: quote(null, null) }), NOW)).toBe('Sin precio');
    expect([waNumber('300 123 4567'), waNumber('+57 (300) 123-4567'), waNumber('+1 305 555 0100')]).toEqual(['573001234567', '573001234567', '13055550100']);
  });

  it('reads a stored form, a cut one and a plain note', () => {
    expect(bodyLines({ type: 'form_resubmission', body: JSON.stringify({ first_name: 'Ana', phone: '300', message: 'Hola', details: { quote: quote(null, null) } }) })).toEqual(['Ana, 300', 'COT-AAAAA, Comercio, a cotizar', 'Hola']);
    expect(bodyLines({ type: 'task', body: '{"first_na' })).toEqual(['{"first_na']);
    expect(bodyLines({ type: 'note', body: '123' })).toEqual(['123']);
  });
});
