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
  it('fills the screen when the media and the screen share an orientation', () => {
    const crop = { fit: 'cover' as const, zoom: 1, x: 0, y: 0 };
    const landscape = fittedMediaRect(1440, 1012, 1920, 1080, crop);
    expect(landscape.angle).toBe(0);
    expect(landscape.height).toBeCloseTo(1012);
    expect(landscape.width).toBeGreaterThanOrEqual(1440);
    const outer = fittedMediaRect(720, 1012, 1080, 1920, crop);
    expect(outer.angle).toBe(0);
    expect(outer.width).toBeGreaterThanOrEqual(720);
  });
  it('turns media upright and adds bars when the device rolls to portrait', () => {
    const crop = { fit: 'cover' as const, zoom: 1, x: 0, y: 0 };
    const rolled = fittedMediaRect(1440, 1012, 1920, 1080, crop, true);
    // Upright for the viewer means a quarter turn back on the panel.
    expect(rolled.angle).toBeCloseTo(Math.PI / 2);
    // Landscape media spans the rolled screen width and leaves bars.
    expect(rolled.width).toBeCloseTo(1012);
    expect(rolled.height).toBeCloseTo(1012 * (1080 / 1920));
    expect(rolled.height).toBeLessThan(1440);
    expect(rolled.centerX).toBeCloseTo(720);
    expect(rolled.centerY).toBeCloseTo(506);
    // Portrait media matches the rolled screen again and fills it.
    const portrait = fittedMediaRect(1440, 1012, 1080, 1920, crop, true);
    expect(portrait.angle).toBeCloseTo(Math.PI / 2);
    expect(portrait.width).toBeCloseTo(1012);
    expect(portrait.height).toBeGreaterThanOrEqual(1440);
  });
  it('bars mismatched media even when the crop asks to fill', () => {
    const fill = { fit: 'cover' as const, zoom: 1, x: 0, y: 0 };
    const portraitOnLandscape = fittedMediaRect(1440, 1012, 1080, 1920, fill);
    expect(portraitOnLandscape.height).toBeCloseTo(1012);
    expect(portraitOnLandscape.width).toBeLessThan(1440);
    const zoomed = fittedMediaRect(
      1440,
      1012,
      1080,
      1920,
      { ...fill, zoom: 2 },
      false
    );
    expect(zoomed.height).toBeCloseTo(2024);
  });
  it('pans along the screen axes after the device rolls', () => {
    const crop = { fit: 'cover' as const, zoom: 1, x: 0.5, y: 0 };
    const flat = fittedMediaRect(1440, 1012, 1920, 1080, crop);
    expect(flat.centerX).toBeCloseTo(720 + 360);
    expect(flat.centerY).toBeCloseTo(506);
    // Horizontal panning on a rolled screen travels along the panel height.
    const rolled = fittedMediaRect(1440, 1012, 1920, 1080, crop, true);
    expect(rolled.centerX).toBeCloseTo(720);
    expect(rolled.centerY).toBeCloseTo(506 + 253);
  });
});
