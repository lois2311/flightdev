'use client';

import { startTransition, useActionState, type FormEvent } from 'react';
import type { Result } from '@/app/crm/actions';

/** Runs a server action without React's automatic form reset, so what was typed survives an error. */
export function useSubmit(action: (prev: Result, form: FormData) => Promise<Result>) {
  const [state, dispatch, pending] = useActionState(action, null);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => dispatch(form));
  };
  return { error: state?.error, pending, onSubmit };
}
