import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { quoteRecord, toRpcPayload, validateLead } from '@/lib/leads/schema';
import type { Board, LeadDetail } from '@/lib/crm/view';

const sql = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const MIGRATION = ['./0001_growth_core.sql', './0002_phone_first_leads.sql', './0003_crm.sql'].map(sql).join('\n');
const ME = 'ventas@x.co';

let db: PGlite;
const call = async <T>(fn: string, ...args: unknown[]) =>
  (await db.query<{ r: T }>(`select public.${fn}(${args.map((_, i) => `$${i + 1}`).join(', ')}) as r`, args)).rows[0].r;
const payload = (plan: string, number: string, phone: string) => {
  const r = validateLead({ firstName: 'Ana', phone, consent: true, quote: { product: 'vendra', plan, pay: 'mensual' } });
  if (!r.ok) throw new Error('fixture must be valid');
  return JSON.stringify(toRpcPayload(r.value, null, quoteRecord(r.value.quote!, number)));
};
const ask = (plan: string, number: string, phone = '3001234567') => call('create_lead', payload(plan, number, phone));
const add = (plan: string, number: string, phone = '3001234567') => call<string>('crm_create', ME, payload(plan, number, phone));
const board = () => call<Board>('crm_board', ME);
const save = (id: string, change: object, actor = ME) => call('crm_progress', actor, id, JSON.stringify(change));

beforeAll(async () => {
  db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role;');
  await db.exec(MIGRATION);
  await db.exec(MIGRATION); // safe to run again
}, 120_000);
beforeEach(async () => {
  await db.exec('truncate public.activities, public.leads, public.contacts, public.companies, public.crm_members');
  await db.exec(`insert into public.crm_members (email, name) values ('${ME}', 'Vale'); insert into public.crm_members (email, name, active) values ('ex@x.co', 'Ex', false)`);
  await ask('comercio', 'COT-AAAAA');
});

describe('0003_crm', () => {
  it('refuses strangers and former members in every function, and gives client roles nothing', async () => {
    const id = (await board()).leads[0].id;
    for (const who of ['ex@x.co', 'nadie@x.co', '', null]) {
      await expect(call('crm_board', who)).rejects.toThrow('not_a_member');
      await expect(call('crm_lead', who, id)).rejects.toThrow('not_a_member');
      await expect(save(id, { type: 'note', body: 'x' }, who as string)).rejects.toThrow('not_a_member');
    }
    for (const role of ['anon', 'authenticated']) {
      const { rows } = await db.query<{ ok: boolean }>(`select bool_or(has_function_privilege($1, p.oid, 'execute')) or has_table_privilege($1, 'public.crm_members', 'select') as ok
        from pg_proc p where p.proname like 'crm\\_%'`, [role]);
      expect(rows[0].ok).toBe(false);
    }
  });

  it('shows the last quote asked for and keeps the first in the history', async () => {
    await ask('conversa', 'COT-BBBBB');
    const { leads, member } = await board();
    expect(member).toBe('Vale');
    expect(leads).toHaveLength(1);
    expect(leads[0]).toMatchObject({ name: 'Ana', stage: 'new', waitingSince: expect.any(String), quote: { number: 'COT-BBBBB', total: 869_900 }, next: { subject: 'Primer contacto con el lead' } });
    const detail = await call<LeadDetail>('crm_lead', ME, leads[0].id);
    expect(detail.history.map(h => h.type).sort()).toEqual(['form_resubmission', 'task']);
  });

  it('saves the contact, the stage and the next step together, leaving one open step', async () => {
    const id = (await board()).leads[0].id;
    await save(id, { type: 'whatsapp', stage: 'contacted', next: 'Enviar demo', due: '2026-12-24' });
    const [lead] = (await board()).leads;
    expect(lead).toMatchObject({ stage: 'contacted', waitingSince: null, next: { subject: 'Enviar demo' } });
    expect(new Date(lead.next!.dueAt!).toISOString()).toBe('2026-12-24T14:00:00.000Z'); // 9:00 in Bogotá
    const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from activities where type = 'task' and done_at is null`);
    expect(rows[0].n).toBe(1);
    const detail = await call<LeadDetail>('crm_lead', ME, id);
    expect(detail.history.find(h => h.type === 'stage_change')).toMatchObject({ subject: 'Nuevo lead a Contactado', actor: 'Vale' });
  });

  it('changes nothing when any part is wrong', async () => {
    const id = (await board()).leads[0].id;
    const before = JSON.stringify(await call('crm_lead', ME, id));
    await expect(save(id, { type: 'call', stage: 'diagnosis' })).rejects.toThrow('invalid_stage'); // another pipeline's stage
    await expect(save(id, { type: 'form_submission', body: 'x' })).rejects.toThrow('invalid_type');
    await expect(save(id, { stage: 'lost' })).rejects.toThrow('reason_required');
    await expect(save(id, { type: 'note' })).rejects.toThrow('empty_note');
    await expect(save(id, { type: 'call', next: 'Llamar' })).rejects.toThrow('due_required');
    await expect(save(id, {})).rejects.toThrow('nothing_to_save');
    expect(JSON.stringify(await call('crm_lead', ME, id))).toBe(before);
  });

  it('brings back to the queue whoever asks again after an answer, but not a quote made by the team', async () => {
    const id = (await board()).leads[0].id;
    await save(id, { type: 'call' });
    expect(await add('esencial', 'COT-DDDDD')).toBe(id);
    expect((await board()).leads[0]).toMatchObject({ waitingSince: null, quote: { number: 'COT-DDDDD' } });
    await ask('conversa', 'COT-EEEEE');
    expect((await board()).leads[0].waitingSince).toEqual(expect.any(String));
  });

  it('adds someone who called, signed by who did it, and says so when a quote was not stored', async () => {
    const id = await add('comercio', 'COT-FFFFF', '3109876543');
    expect((await call<LeadDetail>('crm_lead', ME, id)).history[0].actor).toBe('Vale');
    for (const n of ['1', '2', '3']) await add('comercio', `COT-GGGG${n}`, '3109876543');
    await expect(add('comercio', 'COT-GGGG4', '3109876543')).rejects.toThrow('too_many');
    await expect(call('crm_create', 'ex@x.co', '{}')).rejects.toThrow('not_a_member');
  });

  it('closes a lost sale with its reason, and a new request from that person opens another', async () => {
    const id = (await board()).leads[0].id;
    await save(id, { stage: 'lost', body: 'Se quedó con otro proveedor', next: 'No debe quedar', due: '2026-12-24' });
    const [lead] = (await board()).leads;
    expect(lead).toMatchObject({ lost: true, next: null });
    expect((await call<LeadDetail>('crm_lead', ME, id)).history.find(h => h.type === 'stage_change')?.body).toBe('Se quedó con otro proveedor');
    expect(await ask('esencial', 'COT-CCCCC')).toEqual({ status: 'created' });
    expect((await board()).leads).toHaveLength(2);
  });
});
