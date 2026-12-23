import { describe, expect, it } from 'vitest';
import { CATALOG, PRICES_APPROVED, SHOW_PRICES, planOf, quote, type ProductId } from './pricing';

describe('quote', () => {
  it('adds setup to the first month and discounts only the subscription on yearly pay', () => {
    expect(quote('vendra', 'comercio', 'mensual', true).total).toBe(499_900);
    expect(quote('vendra', 'comercio', 'anual', true).total).toBe(1_418_980);
    expect(quote('vendra', 'conversa', 'anual', true).total).toBe(3_352_980);
  });

  it('never invents a number for a plan without a price', () => {
    expect(quote('vendra', 'puntos', 'mensual', true).total).toBeNull();
    expect(quote('software', 'saas', 'anual', true).total).toBeNull();
    for (const p of CATALOG.nexo.plans) expect(quote('nexo', p.id, 'mensual', true).total).toBeNull();
  });

  it('keeps amounts out of every build until the tariff is approved', () => {
    if (PRICES_APPROVED) return;
    expect(SHOW_PRICES).toBe(false);
    for (const [id, p] of Object.entries(CATALOG)) for (const plan of p.plans) {
      const q = quote(id as ProductId, plan.id, 'anual');
      expect(q.total).toBeNull();
      expect(q.lines).toEqual([]);
      expect(q.note).not.toMatch(/\$/);
    }
  });

  it('backs the price promise: every Vendra plan says what is paid elsewhere', () => {
    for (const p of CATALOG.vendra.plans) expect(p.apart).toBeTruthy();
    expect(planOf('vendra', 'conversa').apart).toMatch(/Meta/);
  });

  it('opens each product on a plan that exists', () => {
    for (const p of Object.values(CATALOG)) expect(p.plans.map(x => x.id)).toContain(p.preferred);
  });
});
