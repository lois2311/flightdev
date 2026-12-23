import { describe, expect, it, vi } from 'vitest';
import { handleLeadRequest } from './intake';
import { quoteRecord, validateLead } from './schema';
import { notifyNewLead } from './notify';

const ENV = { supabaseUrl: 'https://db.example.co', serviceRoleKey: 'service-key', ipSalt: 'salt' };
const VALID = {
  firstName: 'Ana', company: 'Tienda Ana', email: 'ana@tienda.co', phone: '3001234567', product: 'vendra', businessType: 'Ferretería',
  pointsOfSale: '2-3', consent: true, elapsedMs: 9000, website: '', attribution: { source: 'google', landingPage: '/productos/vendra' },
};

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://flightdev.dev/api/leads', {
    method: 'POST',
    headers: { host: 'flightdev.dev', origin: 'https://flightdev.dev', 'x-forwarded-for': '190.0.0.1, 10.0.0.1', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const rpc = (status: number, body: object) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('handleLeadRequest', () => {
  it('stores a valid lead through the RPC with a hashed IP and returns 201 without echoing data', async () => {
    const fetchImpl = rpc(200, { status: 'created' });
    const res = await handleLeadRequest(post(VALID), ENV, fetchImpl);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://db.example.co/rest/v1/rpc/create_lead');
    const { payload } = JSON.parse(init.body as string);
    expect(payload).toMatchObject({ email: 'ana@tienda.co', product_interest: 'vendra', details: { points_of_sale: '2-3' }, source: 'google', consent: true });
    expect(payload.ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(payload)).not.toContain('190.0.0.1');
  });

  it('answers a duplicate exactly like a new lead', async () => {
    const res = await handleLeadRequest(post(VALID), ENV, rpc(200, { status: 'duplicate' }));
    expect(res.status).toBe(201);
  });

  it('returns 429 when the database rate-limits the IP', async () => {
    const res = await handleLeadRequest(post(VALID), ENV, rpc(200, { status: 'rate_limited' }));
    expect(res.status).toBe(429);
  });

  it('silently accepts but never stores honeypot or instant submissions', async () => {
    const fetchImpl = rpc(200, { status: 'created' });
    expect((await handleLeadRequest(post({ ...VALID, website: 'http://spam' }), ENV, fetchImpl)).status).toBe(201);
    expect((await handleLeadRequest(post({ ...VALID, elapsedMs: 300 }), ENV, fetchImpl)).status).toBe(201);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects cross-origin posts', async () => {
    const res = await handleLeadRequest(post(VALID, { origin: 'https://evil.example' }), ENV, rpc(200, {}));
    expect(res.status).toBe(403);
  });

  it('returns field errors for invalid input', async () => {
    const res = await handleLeadRequest(post({ ...VALID, email: 'x', phone: '', consent: false }), ENV, rpc(200, {}));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(Object.keys(body.fields).sort()).toEqual(['consent', 'email', 'phone']);
  });

  it('rejects malformed and oversized bodies', async () => {
    expect((await handleLeadRequest(post('{nope'), ENV, rpc(200, {}))).status).toBe(400);
    expect((await handleLeadRequest(post('[]'), ENV, rpc(200, {}))).status).toBe(400);
    expect((await handleLeadRequest(post({ ...VALID, message: 'x'.repeat(20_000) }), ENV, rpc(200, {}))).status).toBe(413);
    // 4,000 two-byte characters: under the limit in characters, over it in bytes.
    expect((await handleLeadRequest(post({ ...VALID, company: 'ñ'.repeat(4_000), message: 'ñ'.repeat(1_400) }), ENV, rpc(200, {}))).status).toBe(413);
  });

  it('strips control characters that Postgres jsonb would reject', () => {
    const r = validateLead({ ...VALID, company: 'Tienda\u0000 Ana', message: 'línea 1\nlínea 2\u0007' });
    expect(r.ok && [r.value.company, r.value.message]).toEqual(['Tienda Ana', 'línea 1\nlínea 2']);
  });

  it('strips unpaired surrogates but keeps emoji', () => {
    const r = validateLead({ ...VALID, company: 'a\ud800b', message: 'Hola 👋 equipo\udfff' });
    expect(r.ok && [r.value.company, r.value.message]).toEqual(['ab', 'Hola 👋 equipo']);
  });

  it('returns 503 when storage is not configured', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await handleLeadRequest(post(VALID), {}, rpc(200, {}))).status).toBe(503);
    err.mockRestore();
  });

  it('returns 502 and logs no PII when the database fails', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await handleLeadRequest(post(VALID), ENV, rpc(500, { code: 'XX000', message: 'boom' }));
    expect(res.status).toBe(502);
    expect(err.mock.calls.flat().join(' ')).not.toContain('ana@tienda.co');
    err.mockRestore();
  });
});

describe('a quote from the home', () => {
  const QUOTE = { firstName: 'Ana', phone: '3001234567', consent: true, elapsedMs: 9000, website: '', quote: { product: 'vendra', plan: 'comercio', pay: 'mensual', total: 1 } };

  it('is stored with the server price, never the one the browser sent, and answers with its number', async () => {
    const fetchImpl = rpc(200, { status: 'created' });
    const res = await handleLeadRequest(post(QUOTE), ENV, fetchImpl);
    const { quote } = await res.json();
    expect(quote).toMatch(/^COT-[2-9A-Z]{5}$/);
    const { payload } = JSON.parse((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(payload).toMatchObject({ product_interest: 'vendra', first_name: 'Ana', details: { quote: { number: quote, plan: 'comercio', pay: 'mensual', total: 499_900 } } });
    expect(payload.details.quote.lines).toHaveLength(2);
  });

  it('needs no company or message, and files Nexo under its own pipeline without a price', async () => {
    const fetchImpl = rpc(200, { status: 'created' });
    for (const [product, plan] of [['nexo', 'profesional'], ['software', 'saas']]) {
      expect((await handleLeadRequest(post({ ...QUOTE, quote: { product, plan } }), ENV, fetchImpl)).status).toBe(201);
    }
    const sent = (fetchImpl.mock.calls as unknown as [string, RequestInit][]).map(c => JSON.parse(c[1].body as string).payload);
    expect(sent.map(p => [p.product_interest, p.details.quote.total, p.details.quote.valid_until])).toEqual([['fleettrack', null, null], ['software', null, null]]);
  });

  it('rejects a plan that does not exist and still asks for name, WhatsApp and consent', () => {
    for (const quote of [{ product: 'vendra', plan: 'gratis' }, { product: 'constructor', plan: 'x' }, {}]) {
      const r = validateLead({ ...QUOTE, quote });
      expect(r.ok ? {} : r.errors).toHaveProperty('quote');
    }
    const r = validateLead({ quote: QUOTE.quote });
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['consent', 'firstName', 'phone']);
  });

  it('gives dropped spam a number too, so a bot cannot tell', async () => {
    const fetchImpl = rpc(200, { status: 'created' });
    const res = await handleLeadRequest(post({ ...QUOTE, website: 'http://spam' }), ENV, fetchImpl);
    expect((await res.json()).quote).toMatch(/^COT-/);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('reaches the sales inbox with number, plan and price', async () => {
    const r = validateLead(QUOTE);
    if (!r.ok) throw new Error('fixture must be valid');
    const send = vi.fn(async () => new Response('{}', { status: 200 }));
    await notifyNewLead(r.value, { resendKey: 're_test', to: 'ventas@x.co' }, send, quoteRecord(r.value.quote!, 'COT-AB3CD', Date.parse('2026-12-22T15:00:00Z')));
    const body = JSON.parse((send.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.subject).toContain('COT-AB3CD');
    expect(body.text).toContain('$499.900 (pago mensual), válida hasta 2027-01-06');
    expect(body.text).not.toContain('Negocio');
  });
});

describe('validateLead', () => {
  it('asks again for a phone the database would refuse', () => {
    for (const phone of ['-------', '(300) 12', '   ']) expect(validateLead({ ...VALID, phone }).ok).toBe(false);
  });

  it('requires a message only for open-ended products', () => {
    const r = validateLead({ ...VALID, product: 'software', businessType: '' });
    expect(r.ok ? {} : r.errors).toHaveProperty('message');
    expect(validateLead(VALID).ok).toBe(true);
  });

  it('rejects options that do not belong to the selected product', () => {
    const r = validateLead({ ...VALID, product: 'fleettrack', businessType: 'Ferretería' });
    expect(r.ok ? {} : r.errors).toHaveProperty('businessType');
  });

  it('requires WhatsApp and leaves email optional', () => {
    expect(validateLead({ ...VALID, email: '' }).ok).toBe(true);
    const r = validateLead({ ...VALID, phone: '' });
    expect(!r.ok && Object.keys(r.errors)).toEqual(['phone']);
  });

  it('normalizes email case and drops unknown attribution keys', () => {
    const r = validateLead({ ...VALID, email: ' Ana@Tienda.CO ', attribution: { source: 'x', evil: 'y' } });
    expect(r.ok && r.value.email).toBe('ana@tienda.co');
    expect(r.ok && r.value.attribution).toEqual({ source: 'x' });
  });
});

describe('notifyNewLead', () => {
  const lead = validateLead({ ...VALID, phone: '315 550 8627', message: 'Quiero agilizar la caja' });
  if (!lead.ok) throw new Error('fixture must be valid');

  it('emails the sales inbox in plain text with a one-tap WhatsApp reply link', async () => {
    const send = vi.fn(async () => new Response('{}', { status: 200 }));
    expect(await notifyNewLead(lead.value, { resendKey: 're_test', to: 'ventas@x.co' }, send)).toBe(true);
    const body = JSON.parse((send.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.to).toEqual(['ventas@x.co']);
    expect(body.reply_to).toBe('ana@tienda.co');
    expect(body.text).toContain('https://wa.me/573155508627?text=');
    expect(body.text).toContain('Quiero agilizar la caja');
    expect(body.html).toBeUndefined();
  });

  it('does nothing without a key and never throws when the provider is down', async () => {
    expect(await notifyNewLead(lead.value, { to: 'ventas@x.co' })).toBe(false);
    const down = vi.fn(async () => { throw new TypeError('fetch failed'); });
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await notifyNewLead(lead.value, { resendKey: 're_test', to: 'ventas@x.co' }, down)).toBe(false);
    err.mockRestore();
  });
});
