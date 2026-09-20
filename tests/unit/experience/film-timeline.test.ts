import { describe, expect, it } from 'vitest';
import {
  filmFrame,
  filmPoses,
  fittedMediaRect,
} from '@/components/experience/film-timeline';

describe('film choreography', () => {
  it('holds the cover, unfolds, and returns to a closed finale', () => {
    expect(filmFrame(0, 'tour').pose).toEqual(
      filmPoses[0] && { angle: 0, tilt: -0.09, turn: 0.22, roll: -0.05 }
    );
    expect(filmFrame(0.04, 'tour').pose.angle).toBe(0);
    expect(filmFrame(0.4, 'tour').pose.angle).toBe(180);
    expect(filmFrame(1, 'tour').shot).toBe(5);
    expect(filmFrame(1, 'tour').pose.angle).toBe(0);
  });
  it('keeps all templates within the mechanical range without camera jumps', () => {
    for (const template of ['tour', 'reveal', 'loop'] as const) {
      let previous = filmFrame(0, template).pose;
      for (let i = 0; i <= 1000; i++) {
        const { pose, shot } = filmFrame(i / 1000, template);
        expect(pose.angle).toBeGreaterThanOrEqual(0);
        expect(pose.angle).toBeLessThanOrEqual(180);
        expect(filmPoses[shot]).toBeDefined();
        for (const axis of ['tilt', 'turn', 'roll'] as const)
          expect(Math.abs(pose[axis] - previous[axis])).toBeLessThan(0.05);
        previous = pose;
      }
    }
  });
  it('clamps out of range playback and makes the loop join seamlessly', () => {
    expect(filmFrame(-2, 'loop')).toEqual(filmFrame(0, 'loop'));
    expect(filmFrame(4, 'loop')).toEqual(filmFrame(1, 'loop'));
    expect(filmFrame(1, 'loop').pose).toEqual(filmFrame(0, 'loop').pose);
  });
  it('rotates portrait media onto the landscape inner screen', () => {
    const crop = { fit: 'cover' as const, zoom: 1, x: 0, y: 0 };
    const inner = fittedMediaRect(1440, 1012, 1080, 1920, crop);
    expect(inner.rotate).toBe(true);
    expect(inner.height).toBeCloseTo(1012);
    expect(inner.width).toBeGreaterThan(1440);
    const landscape = fittedMediaRect(1440, 1012, 1920, 1080, crop);
    expect(landscape.rotate).toBe(false);
    const outer = fittedMediaRect(720, 1012, 1920, 1080, crop);
    expect(outer.rotate).toBe(false);
    const outerPortrait = fittedMediaRect(720, 1012, 1080, 1920, crop);
    expect(outerPortrait.rotate).toBe(false);
  });
});
