import { afterEach, describe, expect, it, vi } from 'vitest';
import { observeSectionOnce } from './TrackSectionView';

describe('observeSectionOnce (TrackSectionView)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not fire before entering viewport, fires once on intersection, ignores subsequent intersections, and disconnects', () => {
    const holder: { cb?: (entries: Partial<IntersectionObserverEntry>[]) => void } = {};
    const observe = vi.fn();
    const disconnect = vi.fn();

    class MockIntersectionObserver {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        holder.cb = cb;
      }
      observe = observe;
      disconnect = disconnect;
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    const onEnter = vi.fn();
    const fakeEl = {} as Element;

    const cleanup = observeSectionOnce(fakeEl, onEnter, 0.25);
    expect(observe).toHaveBeenCalledWith(fakeEl);

    // 1. Not intersecting yet -> must not fire
    holder.cb?.([{ isIntersecting: false }]);
    expect(onEnter).not.toHaveBeenCalled();
    expect(disconnect).not.toHaveBeenCalled();

    // 2. Enters viewport -> fires once and disconnects immediately
    holder.cb?.([{ isIntersecting: true }]);
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);

    // 3. Subsequent intersections -> must NOT duplicate
    holder.cb?.([{ isIntersecting: true }, { isIntersecting: true }]);
    expect(onEnter).toHaveBeenCalledTimes(1);

    cleanup();
    expect(disconnect).toHaveBeenCalledTimes(2);
  });

  it('returns a safe no-op when IntersectionObserver is unavailable or element is null', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const onEnter = vi.fn();
    expect(() => observeSectionOnce({} as Element, onEnter)()).not.toThrow();
    expect(() => observeSectionOnce(null, onEnter)()).not.toThrow();
    expect(onEnter).not.toHaveBeenCalled();
  });
});
