'use client';

import { useActionState } from 'react';
import { signIn } from '@/app/crm/actions';
import { FIELD, PRIMARY, Problem } from './ui';

export default function SignIn({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="grid gap-1.5 text-[15px] font-semibold">Correo
        <input name="email" type="email" autoComplete="username" required defaultValue={state?.email} className={FIELD} />
      </label>
      <label className="grid gap-1.5 text-[15px] font-semibold">Contraseña
        <input name="password" type="password" autoComplete="current-password" required className={FIELD} />
      </label>
      <Problem>{state?.error ?? notice}</Problem>
      <button disabled={pending} className={PRIMARY}>{pending ? 'Entrando…' : 'Entrar'}</button>
    </form>
  );
}
