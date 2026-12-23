'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { create, CrmError, progress, rpc, session } from '@/lib/crm/server';
import { quoteNumber } from '@/lib/leads/intake';
import { quoteRecord, toRpcPayload, validateLead } from '@/lib/leads/schema';

export type Result = { error: string; email?: string } | null;

const SAYS: Record<string, string> = {
  not_a_member: 'Tu cuenta existe, pero no tiene acceso al CRM. Pídeselo al administrador.',
  not_configured: 'El CRM no está conectado a la base de datos en este equipo.',
  empty_note: 'Escribe la nota antes de guardar.',
  reason_required: 'Escribe por qué se perdió: es lo que después te muestra qué mejorar.',
  due_required: 'Elige la fecha del próximo paso.',
  nothing_to_save: 'No hay cambios para guardar.',
  too_many: 'Ya hay varias cotizaciones seguidas para esta persona. Espera diez minutos: esta no quedó guardada.',
};
const says = (e: unknown) => {
  if (!(e instanceof CrmError)) throw e; // redirects travel as errors
  return { error: SAYS[e.message] ?? 'No pudimos guardar. Lo que escribiste sigue aquí: vuelve a intentarlo.' };
};
const text = (form: FormData, k: string) => String(form.get(k) ?? '').trim();

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const email = text(form, 'email').toLowerCase(), auth = (await session())?.auth;
  if (!auth) return { error: SAYS.not_configured, email };
  const { error } = await auth.signInWithPassword({ email, password: String(form.get('password') ?? '') });
  if (error) {
    return { email, error: error.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : error.status === 400 ? 'El correo o la contraseña no coinciden.' : 'No pudimos conectar. Vuelve a intentarlo.' };
  }
  try {
    await rpc('crm_guard', { p_actor: email });
  } catch (e) {
    await auth.signOut({ scope: 'local' });
    return { ...says(e), email };
  }
  redirect('/crm');
}

export async function signOut() {
  await (await session())?.auth.signOut({ scope: 'local' });
  redirect('/crm/entrar');
}

export async function saveProgress(id: string, _: Result, form: FormData): Promise<Result> {
  const body = text(form, 'body').slice(0, 4000), type = text(form, 'type');
  try {
    // An empty note is not an error when the person only moves the stage or sets the next step.
    await progress(id, { type: type === 'note' && !body ? '' : type, body, stage: text(form, 'stage'), next: text(form, 'next'), due: text(form, 'due') });
  } catch (e) { return says(e); }
  refresh();
  return null;
}

export async function moveStage(id: string, stage: string): Promise<Result> {
  try { await progress(id, { stage }); } catch (e) { return says(e); }
  refresh();
  return null;
}

export async function createLead(_: Result, form: FormData): Promise<Result> {
  const [product, plan] = text(form, 'offer').split('|'), source = text(form, 'source');
  const r = validateLead({
    firstName: text(form, 'firstName'), phone: text(form, 'phone'), company: text(form, 'company'), email: text(form, 'email'), message: text(form, 'message'),
    consent: form.get('consent') === 'on', quote: { product, plan, pay: text(form, 'pay') }, attribution: { source, medium: 'equipo' },
  });
  if (!r.ok) return { error: r.errors.consent ? 'Confirma que la persona autorizó guardar sus datos.' : Object.values(r.errors)[0]! };
  let id: string;
  try {
    // The person agreed by phone or chat, not on the web notice: the record must say so.
    id = await create({ ...toRpcPayload(r.value, null, quoteRecord(r.value.quote!, quoteNumber())), consent_version: 'registro-equipo' });
  } catch (e) { return says(e); }
  redirect(`/crm/leads/${id}`);
}
