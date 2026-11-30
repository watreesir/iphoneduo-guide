import {
  deliveryHistory,
  deliveryRows,
  formatUtcDate,
  restockLog,
  stockCheck,
  type StockSource,
} from '@/lib/guide/stock';
import { Table } from './product-tables';

export function StockStamp() {
  return (
    <div className="stock-stamp">
      <p>
        <strong>
          Stock data last checked: {formatUtcDate(stockCheck.checkedAt)} (UTC)
        </strong>{' '}
        · {stockCheck.updateCadence}
      </p>
      <p>{stockCheck.detail}</p>
    </div>
  );
}

export function DeliveryTimesTable() {
  return (
    <Table
      className="stock-table"
      label="iPhone Duo delivery times and store pickup by country"
    >
      <thead>
        <tr>
          <th>Country</th>
          <th>Configurations</th>
          <th>Apple online delivery estimate</th>
          <th>Apple Store pickup</th>
          <th>Notes</th>
          <th>Checked</th>
        </tr>
      </thead>
      <tbody>
        {deliveryRows.map((row) => (
          <tr key={row.market}>
            <th scope="row">
              <SourceLink source={row.source}>{row.market}</SourceLink>
            </th>
            <td data-label="Configurations">{row.configurations}</td>
            <td data-label="Apple online delivery estimate">{row.delivery}</td>
            <td data-label="Apple Store pickup">{row.pickup}</td>
            <td data-label="Notes">{row.notes}</td>
            <td data-label="Checked">{row.checked}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export function RestockLogTable() {
  return (
    <Table className="stock-table" label="iPhone Duo restock log">
      <thead>
        <tr>
          <th>Date (local)</th>
          <th>Region</th>
          <th>Configuration</th>
          <th>What Apple showed</th>
          <th>How long it lasted</th>
          <th>Time seen</th>
          <th>Source</th>
        </tr>
      </thead>
      <tbody>
        {restockLog.map((entry) => (
          <tr key={`${entry.date}-${entry.region}`}>
            <th scope="row" data-label="Date (local)">
              {entry.date}
            </th>
            <td data-label="Region">{entry.region}</td>
            <td data-label="Configuration">{entry.configuration}</td>
            <td data-label="What Apple showed">{entry.status}</td>
            <td data-label="How long it lasted">{entry.lasted}</td>
            <td data-label="Time seen">{entry.timeSeen}</td>
            <td data-label="Source">
              <SourceLink source={entry.source}>
                {entry.source.label}
              </SourceLink>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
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
          <th>Checked (Beijing date)</th>
          <th>US · ZIP 10001</th>
          <th>UK · SW1A 1AA</th>
        </tr>
      </thead>
      <tbody>
        {deliveryHistory.map((row) => (
          <tr key={row.checked}>
            <th scope="row" data-label="Checked (Beijing date)">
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

function SourceLink({
  source,
  children,
}: {
  source: StockSource;
  children: React.ReactNode;
}) {
  return <a href={source.href}>{children}</a>;
}
