type Sent = { kind: 'sent'; quote?: string } | { kind: 'failed'; message: string; mailto: boolean; fields?: string[] };

/** One POST to /api/leads with the anti-spam extras, mapped to what the visitor should read. Shared by every lead form. */
export async function postLead(payload: object, website: string, startedAt: number | null): Promise<Sent> {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...payload, website, elapsedMs: Date.now() - (startedAt ?? Date.now()) }),
    });
    if (res.status === 201) return { kind: 'sent', quote: await res.json().then((b: { quote?: string }) => b.quote, () => undefined) };
    if (res.status === 400) {
      const body = await res.json().catch(() => ({}));
      return body?.fields
        ? { kind: 'failed', message: 'Revisa los campos marcados e inténtalo de nuevo.', mailto: false, fields: Object.keys(body.fields) }
        : { kind: 'failed', message: 'No pudimos procesar tu solicitud. Tus datos siguen aquí: revísalos o escríbenos directamente.', mailto: true };
    }
    if (res.status === 429) return { kind: 'failed', message: 'Recibimos varios envíos desde tu conexión. Espera unos minutos o escríbenos directamente.', mailto: true };
    return { kind: 'failed', message: 'No pudimos registrar tu solicitud en este momento. Tus datos siguen aquí: inténtalo de nuevo o escríbenos.', mailto: true };
  } catch {
    return { kind: 'failed', message: 'Parece que no hay conexión. Tus datos siguen aquí: inténtalo de nuevo cuando vuelva.', mailto: true };
  }
}
