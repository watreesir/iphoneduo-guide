import { describe, expect, it } from 'vitest';
import { pageFitTransform } from '@/components/experience/website-preview';

describe('website page fit', () => {
  it('scales a desktop column so it fills the inner screen width', () => {
    const fit = pageFitTransform(208, 1024, 1440);
    expect(fit).not.toBeNull();
    expect(fit?.scale).toBeCloseTo(1440 / 1024);
    expect(fit?.x).toBeCloseTo(-208 * (1440 / 1024));
    expect(fit?.y).toBe(0);
  });
  it('leaves full-bleed and tiny columns alone', () => {
    expect(pageFitTransform(0, 1440, 1440)).toBeNull();
    expect(pageFitTransform(80, 1280, 1440)).toBeNull();
    expect(pageFitTransform(0, 400, 1440)).toBeNull();
  });
});
