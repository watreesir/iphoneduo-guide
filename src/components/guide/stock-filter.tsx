'use client';
import { useEffect, useSyncExternalStore } from 'react';

const regionOptions = [
  ['all', 'All'],
  ['us', 'US'],
  ['uk', 'UK'],
  ['cn', 'CN'],
  ['hk', 'HK'],
] as const;
const capacityOptions = [
  ['all', 'All'],
  ['256GB', '256GB'],
  ['512GB', '512GB'],
  ['1TB', '1TB'],
  ['2TB', '2TB'],
] as const;

interface StockFilter {
  region: (typeof regionOptions)[number][0];
  capacity: (typeof capacityOptions)[number][0];
}

const initialFilter: StockFilter = { region: 'all', capacity: 'all' };
let filter = initialFilter;
const listeners = new Set<() => void>();

function setFilter(next: Partial<StockFilter>) {
  filter = { ...filter, ...next };
  for (const listener of listeners) listener();
}

function useStockFilter() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => filter,
    () => initialFilter
  );
}

// Filtering only hides server-rendered rows through data attributes on
// <main>, so the full tables stay in the HTML and without JavaScript.
export function StockFilterBar() {
  const { region, capacity } = useStockFilter();
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    main.dataset.stockRegion = region;
    main.dataset.stockCapacity = capacity;
  }, [region, capacity]);
  return (
    <div className="stock-filter">
      <noscript>
        <style>{'.stock-filter{display:none}'}</style>
      </noscript>
      <FilterGroup
        label="Region"
        options={regionOptions}
        value={region}
        onChange={(value) => setFilter({ region: value })}
      />
      <FilterGroup
        label="Storage"
        options={capacityOptions}
        value={capacity}
        onChange={(value) => setFilter({ capacity: value })}
      />
    </div>
  );
}

export function StockFilterNote({
  items,
  emptyText,
}: {
  items: readonly {
    regions: readonly string[];
    capacities: readonly string[];
  }[];
  emptyText: string;
}) {
  const { region, capacity } = useStockFilter();
  if (region === 'all' && capacity === 'all') return null;
  const shown = items.filter(
    (item) =>
      (region === 'all' || item.regions.includes(region)) &&
      (capacity === 'all' || item.capacities.includes(capacity))
  ).length;
  const regionName = regionOptions.find(([id]) => id === region)?.[1];
  return (
    <p className="stock-filter-note" aria-live="polite">
      {shown === 0 ? emptyText : `Showing ${shown} of ${items.length} entries`}{' '}
      (
      {[
        region === 'all' ? null : regionName,
        capacity === 'all' ? null : capacity,
      ]
        .filter(Boolean)
        .join(' · ')}
      ).{' '}
      <button type="button" onClick={() => setFilter(initialFilter)}>
        Show all
      </button>
    </p>
  );
}

function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="stock-filter-group">
      <legend>{label}</legend>
      {options.map(([id, name]) => (
        <button
          type="button"
          key={id}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          data-testid={`stock-filter-${label.toLowerCase()}-${id}`}
        >
          {name}
        </button>
      ))}
    </fieldset>
  );
}
