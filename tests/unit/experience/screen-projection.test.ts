import { describe, expect, it } from 'vitest';
import {
  type ScreenCorners,
  screenProjectionMatrix,
} from '@/components/experience/screen-projection';

function readMatrix(corners: ScreenCorners, width = 900, height = 630) {
  const css = screenProjectionMatrix(corners, width, height);
  expect(css).not.toBeNull();
  const values = css?.slice('matrix3d('.length, -1).split(',').map(Number);
  expect(values).toHaveLength(16);
  return values as number[];
}

function transform(matrix: number[], x: number, y: number) {
  const w = matrix[3] * x + matrix[7] * y + matrix[15];
  return {
    x: (matrix[0] * x + matrix[4] * y + matrix[12]) / w,
    y: (matrix[1] * x + matrix[5] * y + matrix[13]) / w,
  };
}

function expectCorners(corners: ScreenCorners, width = 900, height = 630) {
  const matrix = readMatrix(corners, width, height);
  const source = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  source.forEach(([x, y], index) => {
    const projected = transform(matrix, x, y);
    expect(Math.abs(projected.x - corners[index].x)).toBeLessThan(1e-6);
    expect(Math.abs(projected.y - corners[index].y)).toBeLessThan(1e-6);
  });
  return matrix;
}

describe('DOM screen projection', () => {
  it('maps a front-facing rectangle with affine scale and translation', () => {
    const matrix = expectCorners([
      { x: 120, y: 80 },
      { x: 570, y: 80 },
      { x: 570, y: 395 },
      { x: 120, y: 395 },
    ]);
    expect(matrix[0]).toBe(0.5);
    expect(matrix[5]).toBe(0.5);
    expect(matrix[3]).toBe(0);
    expect(matrix[7]).toBe(0);
    expect(transform(matrix, 450, 315)).toEqual({ x: 345, y: 237.5 });
  });

  it('maps a perspective trapezoid and its diagonal intersection', () => {
    const matrix = expectCorners(
      [
        { x: 100, y: 100 },
        { x: 500, y: 100 },
        { x: 600, y: 500 },
        { x: 0, y: 500 },
      ],
      450,
      630
    );
    const center = transform(matrix, 225, 315);
    expect(Math.abs(center.x - 300)).toBeLessThan(1e-6);
    expect(Math.abs(center.y - 260)).toBeLessThan(1e-6);
    expect(matrix[7]).not.toBe(0);
  });

  it('handles perspective in both axes at a translated viewport position', () => {
    const matrix = expectCorners([
      { x: 20120.25, y: -9970.5 },
      { x: 20760.5, y: -9850.75 },
      { x: 20690.125, y: -9390.25 },
      { x: 20080.375, y: -9560.5 },
    ]);
    expect(matrix[3]).not.toBe(0);
    expect(matrix[7]).not.toBe(0);
  });

  it('supports a valid mirrored winding without relabeling corners', () => {
    const matrix = expectCorners([
      { x: 500, y: 100 },
      { x: 100, y: 100 },
      { x: 0, y: 500 },
      { x: 600, y: 500 },
    ]);
    expect(matrix[0]).toBeLessThan(0);
  });

  it('rejects collapsed, collinear, crossing and concave projections', () => {
    const invalid: ScreenCorners[] = [
      [
        { x: 1, y: 1 },
        { x: 1, y: 1 },
        { x: 1, y: 1 },
        { x: 1, y: 1 },
      ],
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 3, y: 0 },
      ],
      [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
        { x: 1, y: 0 },
      ],
      [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 0.5, y: 0.5 },
        { x: 0, y: 2 },
      ],
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1e-12 },
        { x: 0, y: 1e-12 },
      ],
    ];
    for (const corners of invalid) {
      expect(screenProjectionMatrix(corners, 900, 630)).toBeNull();
    }
  });

  it('rejects non-finite coordinates and invalid source dimensions', () => {
    const corners: ScreenCorners = [
      { x: 0, y: 0 },
      { x: 900, y: 0 },
      { x: 900, y: 630 },
      { x: 0, y: 630 },
    ];
    for (const value of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(screenProjectionMatrix(corners, value, 630)).toBeNull();
      expect(screenProjectionMatrix(corners, 900, value)).toBeNull();
    }
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(
        screenProjectionMatrix(
          [{ x: value, y: 0 }, corners[1], corners[2], corners[3]],
          900,
          630
        )
      ).toBeNull();
      expect(
        screenProjectionMatrix(
          [corners[0], { x: 900, y: value }, corners[2], corners[3]],
          900,
          630
        )
      ).toBeNull();
    }
  });
});
