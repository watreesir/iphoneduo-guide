import {
  capacities,
  deliveryHistory,
  formatUtcDate,
  type MarketStock,
  markets,
  marketStatus,
  type PickupCount,
  type RestockEntry,
  restockLog,
  type StockSource,
  stockCheck,
  stockStatusInfo,
  stockSummary,
} from '@/lib/guide/stock';
import { Table } from './product-tables';
import { StockFilterNote } from './stock-filter';

export function StockStatusCard() {
  return (
    <>
      <section className="stock-summary" aria-label="Stock status">
        <ul>
          {stockSummary.map((item) => (
            <li key={item.id}>
              <p className="stock-summary-market">{item.market}</p>
              <p className="stock-summary-headline">{item.headline}</p>
              <p>{item.detail}</p>
              <p className="stock-summary-source">
                {item.origin === 'check' ? 'Our check' : 'News reports'},{' '}
                {item.asOf}:{' '}
                {item.sources.map((source, index) => (
                  <span key={source.href}>
                    {index > 0 && ', '}
                    <SourceLink source={source}>{source.label}</SourceLink>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <p className="stock-note">
        Stock changes between checks, so confirm your model and postcode at
        Apple before you travel or order. Our own last check of Apple’s store
        was {formatUtcDate(stockCheck.checkedAt)}. This site is independent and
        not affiliated with Apple.
      </p>
    </>
  );
}

export function DeliveryTimesTable() {
  return (
    <>
      <Table
        className="stock-table stock-markets"
        label="iPhone Duo delivery times and store pickup by country"
      >
        <thead>
          <tr>
            <th>Market</th>
            <th>Apple online delivery</th>
            <th>Apple Store pickup today</th>
            <th>Notes</th>
            <th>
              <span className="visually-hidden">Apple store link</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {markets.map((market) => {
            const status = marketStatus(market);
            return (
              <tr
                key={market.id}
                id={`stock-${market.id}`}
                data-region={market.id}
              >
                <th scope="row">
                  <span className="stock-market-name">{market.market}</span>
                  <span className={`stock-status-label is-${status}`}>
                    {stockStatusInfo[status].label}
                  </span>
                  <span className="stock-checked">
                    Checked {market.checked}
                  </span>
                </th>
                <td data-label="Apple online delivery">{market.delivery}</td>
                <td data-label="Apple Store pickup today">
                  <ul className="stock-pickup">
                    {capacities.map((capacity) => (
                      <li key={capacity} data-capacity={capacity}>
                        <strong>{capacity}:</strong>{' '}
                        {capacityPickupText(
                          market.pickup.filter(
                            (count) => count.capacity === capacity
                          )
                        )}
                      </li>
                    ))}
                  </ul>
                  <span className="stock-stores">{market.storesChecked}</span>
                </td>
                <td data-label="Notes">
                  <details>
                    <summary>Store-by-store notes</summary>
                    {market.notes}
                  </details>
                </td>
                <td className="stock-action">
                  <a
                    className="stock-apple-link"
                    href={market.source.href}
                    target="_blank"
                    rel="nofollow noopener"
                  >
                    Check at Apple
                    <span className="visually-hidden">
                      {' '}
                      ({market.market}, opens in a new tab)
                    </span>
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <ul className="stock-legend">
        {Object.entries(stockStatusInfo)
          .filter(
            ([status]) =>
              status !== 'unchecked' ||
              markets.some((market) => marketStatus(market) === 'unchecked')
          )
          .map(([status, info]) => (
            <li key={status}>
              <span className={`stock-dot is-${status}`} aria-hidden="true" />
              <strong>{info.label}:</strong> {info.meaning}.
            </li>
          ))}
      </ul>
    </>
  );
}

export function RestockTimeline() {
  return (
    <>
      <StockFilterNote
        items={restockLog}
        emptyText="No restock log entries match this filter yet"
      />
      <RestockEntries entries={restockLog.slice(0, 4)} />
      <details className="restock-older">
        <summary>Show {restockLog.length - 4} earlier entries</summary>
        <RestockEntries entries={restockLog.slice(4)} />
      </details>
    </>
  );
}

function RestockEntries({ entries }: { entries: readonly RestockEntry[] }) {
  return (
    <ol className="restock-timeline">
      {entries.map((entry) => (
        <li
          key={`${entry.date}-${entry.region}-${entry.timeSeen}`}
          data-region={entry.regions.join(' ')}
          data-capacity={entry.capacities.join(' ')}
          className={`is-${entry.origin}`}
        >
          <p className="restock-when">
            <time dateTime={entry.date}>{entry.date}</time>
            <span>
              {/^not /.test(entry.timeSeen)
                ? `time ${entry.timeSeen}`
                : entry.timeSeen}
            </span>
          </p>
          <p className="restock-where">{entry.region}</p>
          <p className="restock-config">{entry.configuration}</p>
          <p className="restock-status">{entry.status}</p>
          {entry.lasted !== '—' && (
            <p className="restock-lasted">
              <span>How long it lasted:</span> {entry.lasted}
            </p>
          )}
          <p className="restock-source">
            <span className="restock-origin">
              {entry.origin === 'check' ? 'Our check' : 'News report'}
            </span>{' '}
            <SourceLink source={entry.source}>{entry.source.label}</SourceLink>
          </p>
        </li>
      ))}
    </ol>
  );
}

export function DeliveryHistoryTable() {
  return (
    <Table
      className="stock-table"
      label="iPhone Duo Apple delivery estimate history"
    >
      <thead>
        <tr>
          <th>Checked (Beijing time)</th>
          <th>US · ZIP 10001</th>
          <th>UK · SW1A 1AA</th>
        </tr>
      </thead>
      <tbody>
        {deliveryHistory.map((row) => (
          <tr key={row.checked}>
            <th scope="row" data-label="Checked (Beijing time)">
              {row.checked}
            </th>
            <td data-label="US · ZIP 10001">{row.us}</td>
            <td data-label="UK · SW1A 1AA">{row.uk}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function capacityPickupText(counts: readonly PickupCount[]) {
  const texts = counts.map(pickupText);
  if (texts.every((text) => text === texts[0]))
    return texts[0] === 'none' || texts[0] === 'not checked'
      ? texts[0]
      : `both colors, ${texts[0]}`;
  return counts
    .map((count, index) => `${count.color} ${texts[index]}`)
    .join(' · ');
}

function pickupText(count: PickupCount) {
  if (count.available === null) return 'not checked';
  return count.available
    ? `${count.available} of ${count.checked} stores`
    : 'none';
}

function SourceLink({
  source,
  children,
}: {
  source: StockSource;
  children: React.ReactNode;
}) {
  return <a href={source.href}>{children}</a>;
}
