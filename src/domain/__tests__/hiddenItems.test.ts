import { afterEach, describe, expect, it } from 'vitest';
import { isHidden, parseHidden, setRemoteHidden } from '../hiddenItems';
import { canBuy, CATALOG } from '../shop';
import { SEASONS, visibleItems } from '../seasons';

afterEach(() => setRemoteHidden([]));

describe('artículos ocultos desde la tienda', () => {
  it('solo acepta { version: 1, ids: [...] } con identificadores válidos', () => {
    expect(parseHidden({ version: 1, ids: ['hat-cap', 'hat-cap', 'neck-tie', 'MAL id', 3] })).toEqual(['hat-cap', 'neck-tie']);
    expect(parseHidden({ ids: ['hat-cap'] })).toBeNull();
    expect(parseHidden('hat-cap')).toBeNull();
  });

  it('un artículo oculto no se puede comprar ni sale en su temporada', () => {
    const item = SEASONS[SEASONS.length - 1].items[0];
    const ctx = { coins: 9999, level: 99, owned: [], isPro: true, today: item.season ? SEASONS.find((s) => s.id === item.season)!.start : '2026-01-01' };
    expect(canBuy(item, ctx).ok).toBe(true);
    setRemoteHidden([item.id]);
    expect(isHidden(item)).toBe(true);
    expect(canBuy(item, ctx)).toEqual({ ok: false, reason: 'unknown' });
    expect(visibleItems(SEASONS[SEASONS.length - 1]).some((i) => i.id === item.id)).toBe(false);
  });

  it('no afecta a los demás', () => {
    setRemoteHidden(['hat-cap']);
    expect(CATALOG.filter(isHidden).every((i) => i.id === 'hat-cap' || i.hidden)).toBe(true);
  });
});
