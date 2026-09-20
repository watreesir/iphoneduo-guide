import type { Language } from '@/lib/guide/site';
import { formatCny, formatGbp, formatHkd, formatUsd } from '@/lib/guide/format';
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
  const zh = locale === 'zh';
  return (
    <Table
      className="price-table"
      label={
        zh ? '各地区各容量官方价格' : 'Official prices by storage and region'
      }
    >
      <thead>
        <tr>
          <th>{zh ? '容量' : 'Storage'}</th>
          <th>
            <a href={sources.hk}>{zh ? '香港 · 港元' : 'Hong Kong · HKD'}</a>
          </th>
          <th>
            <a href={sources.cn}>{zh ? '中国大陆 · 人民币' : 'China · CNY'}</a>
          </th>
          <th>
            <a href={sources.us}>{zh ? '美国 · 美元' : 'US · USD'}</a>
          </th>
          <th>
            <a href={sources.uk}>{zh ? '英国 · 英镑' : 'UK · GBP'}</a>
          </th>
        </tr>
      </thead>
      <tbody>
        {product.prices.map((p) => (
          <tr key={p.storage}>
            <td>{p.storage}</td>
            <td>{formatHkd(p.hkd)}</td>
            <td>{formatCny(p.cny)}</td>
            <td>{formatUsd(p.usd)}</td>
            <td>{formatGbp(p.gbp)}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export function RegionPriceTable({
  locale,
  region,
}: {
  locale: Language;
  region: 'hk' | 'cn';
}) {
  const zh = locale === 'zh';
  const isHk = region === 'hk';
  return (
    <Table
      className="price-table"
      label={
        isHk
          ? zh
            ? '港版各容量售价'
            : 'Hong Kong prices by storage'
          : zh
            ? '国行各容量售价'
            : 'Mainland China prices by storage'
      }
    >
      <thead>
        <tr>
          <th>{zh ? '容量' : 'Storage'}</th>
          <th>
            <a href={isHk ? sources.hk : sources.cn}>
              {isHk
                ? zh
                  ? '香港 · 港元'
                  : 'Hong Kong · HKD'
                : zh
                  ? '中国大陆 · 人民币'
                  : 'China · CNY'}
            </a>
          </th>
        </tr>
      </thead>
      <tbody>
        {product.prices.map((p) => (
          <tr key={p.storage}>
            <td>{p.storage}</td>
            <td>{isHk ? formatHkd(p.hkd) : formatCny(p.cny)}</td>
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

export function SizeTable({ locale }: { locale: Language }) {
  const zh = locale === 'zh';
  const { closedMm, openMm, weightG, innerIn, outerIn } = product.dimensions;
  const rows = [
    [zh ? '内屏对角线' : 'Inner display', `${innerIn}″`],
    [zh ? '外屏对角线' : 'Outer display', `${outerIn}″`],
    [
      zh ? '折叠后 高 × 宽 × 厚' : 'Closed H × W × D',
      `${closedMm.h} × ${closedMm.w} × ${closedMm.d}mm`,
    ],
    [
      zh ? '展开后 高 × 宽 × 厚' : 'Open H × W × D',
      `${openMm.h} × ${openMm.w} × ${openMm.d}mm`,
    ],
    [zh ? '重量' : 'Weight', zh ? `${weightG} 克` : `${weightG}g`],
  ];
  return (
    <Table label={zh ? 'iPhone Duo 尺寸与屏幕' : 'iPhone Duo size and screen'}>
      <thead>
        <tr>
          <th>{zh ? '项目' : 'Measurement'}</th>
          <th>{zh ? '苹果公布的数据' : 'Apple’s published figure'}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td>{label}</td>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
