import type { Language } from '@/lib/guide/site';
import { product, sources, specRows } from '@/lib/guide/product';
function Table({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <section
      className="table-scroll"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: Wide tables need keyboard scrolling.
      tabIndex={0}
    >
      <table className={className}>{children}</table>
    </section>
  );
}
export function PriceTable({ locale }: { locale: Language }) {
  return (
    <Table
      className="price-table"
      label={locale === 'zh' ? '各容量官方价格' : 'Official prices by storage'}
    >
      <thead>
        <tr>
          <th>{locale === 'zh' ? '容量' : 'Storage'}</th>
          <th>
            <a href={sources.us}>US · USD</a>
          </th>
          <th>
            <a href={sources.uk}>UK · GBP</a>
          </th>
          <th>
            <a href={sources.hk}>HK · HKD</a>
          </th>
        </tr>
      </thead>
      <tbody>
        {product.prices.map((p) => (
          <tr key={p.storage}>
            <td>{p.storage}</td>
            <td>${p.usd.toLocaleString('en-US')}</td>
            <td>£{p.gbp.toLocaleString('en-GB')}</td>
            <td>HK${p.hkd.toLocaleString('en-US')}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
export function SpecsTable({ locale }: { locale: Language }) {
  const zh = locale === 'zh';
  return (
    <Table
      label={zh ? 'iPhone Duo 官方规格' : 'Official iPhone Duo specifications'}
    >
      <thead>
        <tr>
          <th>{zh ? '项目' : 'Specification'}</th>
          <th>{zh ? '苹果公布的数据' : 'Apple’s published specifications'}</th>
        </tr>
      </thead>
      <tbody>
        {specRows.map(([en, cn, value, valueZh]) => (
          <tr key={en}>
            <td>{zh ? cn : en}</td>
            <td>{zh ? valueZh : value}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
