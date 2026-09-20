'use client';

import { useState } from 'react';
import type { ArticleToolsCopy } from '@/lib/guide/article-tools-copy';
import { comparisonScreens, fitVideo } from '@/lib/guide/screen-size';
import '@/styles/guide-comparison.css';

export function SizeComparison({
  copy: c,
  numberLocale,
}: {
  copy: ArticleToolsCopy;
  numberLocale: string;
}) {
  const number = (value: number, digits: number) =>
    value.toLocaleString(numberLocale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const name = (value: string) =>
    value === 'Duo · inner'
      ? c.inner
      : value === 'Duo · outer'
        ? c.outer
        : value;
  const [ratio, setRatio] = useState('16:9');
  const [orientation, setOrientation] = useState('landscape');
  const ratios: Record<string, number> = {
    '16:9': 16 / 9,
    '4:3': 4 / 3,
    '2.39:1': 2.39,
    '9:16': 9 / 16,
  };
  const rows = comparisonScreens.map((screen) => ({
    ...screen,
    ...fitVideo(screen, ratios[ratio], orientation === 'portrait'),
  }));
  return (
    <section className="screen-comparison" aria-label={c.areaLabel}>
      <div className="comparison-controls">
        <label>
          {c.shape}
          <select
            value={ratio}
            onChange={(e) => setRatio(e.target.value)}
            data-testid="comparison-ratio"
          >
            {Object.keys(ratios).map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          {c.orientation}
          <select
            value={orientation}
            onChange={(e) => setOrientation(e.target.value)}
            data-testid="comparison-orientation"
          >
            <option value="landscape">{c.landscape}</option>
            <option value="portrait">{c.portrait}</option>
          </select>
        </label>
      </div>
      <p className="comparison-key">
        <span /> {c.image} <span /> {c.unused}
      </p>
      <div className="comparison-panels" aria-live="polite">
        {rows.map((screen) => (
          <figure key={screen.name}>
            <svg
              viewBox="0 0 8.5 8.5"
              role="img"
              aria-label={c.imageAria
                .replace('{name}', name(screen.name))
                .replace('{ratio}', ratio)
                .replace('{fill}', number(screen.fill * 100, 1))}
            >
              <rect
                x={(8.5 - screen.width) / 2}
                y={(8.5 - screen.height) / 2}
                width={screen.width}
                height={screen.height}
                fill="#222a2a"
              />
              <rect
                x={(8.5 - screen.videoWidth) / 2}
                y={(8.5 - screen.videoHeight) / 2}
                width={screen.videoWidth}
                height={screen.videoHeight}
                fill="#789d91"
              />
            </svg>
            <figcaption>
              <strong>{name(screen.name)}</strong>
              <span>
                {number(screen.area, 2)} {c.areaSuffix}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="table-scroll">
        <table data-testid="comparison-results">
          <caption>
            {c.caption
              .replace('{ratio}', ratio)
              .replace(
                '{orientation}',
                orientation === 'portrait' ? c.portraitShort : c.landscapeShort
              )}
          </caption>
          <thead>
            <tr>
              <th scope="col">{c.display}</th>
              <th scope="col">{c.area}</th>
              <th scope="col">{c.diagonal}</th>
              <th scope="col">{c.filled}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((screen) => (
              <tr key={screen.name}>
                <th scope="row">{name(screen.name)}</th>
                <td>{number(screen.area, 2)} in²</td>
                <td>{number(screen.diagonal, 2)} in</td>
                <td>{number(screen.fill * 100, 1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="comparison-note">{c.note}</p>
    </section>
  );
}
