import {
  capacities,
  daysToEarliestDelivery,
  deliveryHistory,
  formatUtcDate,
  type MarketStock,
  markets,
  marketStatus,
  type PickupCount,
  pickupConfigurations,
  restockLog,
  type StockSource,
  type StockStatus,
  stockCheck,
  stockStatusInfo,
} from '@/lib/guide/stock';
import { Table } from './product-tables';
import { StockFilterNote } from './stock-filter';

export function StockStatusCard() {
  const [primary, ...others] = markets;
  const status = marketStatus(primary);
  const days = daysToEarliestDelivery(primary);
  return (
    <>
      <section className="stock-status" aria-label="Stock status">
        <div className="stock-status-main">
          <div className="stock-status-answer">
            <p className="stock-status-market">{primary.market}</p>
            <p className="stock-status-sentence">{statusSentence(primary)}</p>
          </div>
          <div className="stock-status-number">
            {status === 'easy' ? (
              <strong>Today</strong>
            ) : (
              <strong>
                {days ?? '—'}
                {days !== null && <span> days</span>}
              </strong>
            )}
            <span>{numberCaption(primary, status, days)}</span>
          </div>
          <p className={`stock-status-block is-${status}`}>
            {stockStatusInfo[status].label}
          </p>
        </div>
        <ul className="stock-status-others" aria-label="Other markets">
          {others.map((market) => (
            <li key={market.id}>
              <a href={`#stock-${market.id}`}>
                <span
                  className={`stock-dot is-${marketStatus(market)}`}
                  aria-hidden="true"
                />
                <strong>{market.market}</strong>{' '}
                {stockStatusInfo[marketStatus(market)].label} ·{' '}
                {marketShortStatus(market)}
              </a>
            </li>
          ))}
        </ul>
        <p className="stock-status-stamp">
          <strong>
            Stock data last checked: {formatUtcDate(stockCheck.checkedAt)} (UTC)
          </strong>{' '}
          · {stockCheck.updateCadence}
        </p>
      </section>
      <p className="stock-note">
        We check Apple’s store pages by hand every 2–3 days, so this page is not
        real-time: stock can change between checks. This site is independent and
        not affiliated with Apple. {stockCheck.detail}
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
                <td data-label="Notes">{market.notes}</td>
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
      <ol className="restock-timeline">
        {restockLog.map((entry) => (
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
              <SourceLink source={entry.source}>
                {entry.source.label}
              </SourceLink>
            </p>
          </li>
        ))}
      </ol>
    </>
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

function statusSentence(market: MarketStock) {
  const pickup = pickupConfigurations(market);
  const stores = market.pickup[0].checked;
  const order =
    market.delivery === 'not checked'
      ? 'Online delivery not checked.'
      : market.delivery
        ? `Available to order — Apple quotes delivery ${market.deliveryWindow}.`
        : 'Apple shows no online delivery estimate.';
  const hasUnchecked = market.pickup.some((count) => count.available === null);
  if (pickup.length === 0)
    return hasUnchecked
      ? `${order} No same-day pickup found at the ${stores} Apple Stores we checked; some configurations not checked.`
      : `${order} No same-day pickup at any of the ${stores} Apple Stores we checked.`;
  if (pickup.length === 1) {
    const only = pickup[0];
    return `${order} Store-local “Available Today” pickup for ${only.capacity} ${only.color} at ${only.available} of ${stores} stores.`;
  }
  const counts = pickup.map((count) => count.available ?? 0);
  const maxAvailable = Math.max(...counts);
  const minAvailable = Math.min(...counts);
  const range =
    maxAvailable === minAvailable
      ? `${maxAvailable} of ${stores}`
      : `up to ${maxAvailable} of ${stores}`;
  return `${order} Store-local “Available Today” pickup for ${pickup.map((count) => `${count.capacity} ${count.color}`).join(', ')} at ${range} stores.`;
}

function numberCaption(
  market: MarketStock,
  status: StockStatus,
  days: number | null
) {
  if (status === 'easy') return 'store pickup';
  if (days !== null)
    return `from our check to Apple’s earliest delivery date (${market.deliveryWindow.split(' – ')[0]})`;
  if (market.delivery === 'not checked') return 'delivery not checked';
  return market.delivery ? `Apple quotes: ${market.deliveryWindow}` : '';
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

function marketShortStatus(market: MarketStock) {
  const pickup = pickupConfigurations(market);
  if (pickup.length === 1) return `${pickup[0].capacity} ${pickup[0].color}`;
  if (pickup.length > 1) return `${pickup.length} configurations`;
  const days = daysToEarliestDelivery(market);
  return days === null ? market.deliveryWindow : `${days} days`;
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
