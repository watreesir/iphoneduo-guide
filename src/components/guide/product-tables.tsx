import { languageInfo } from '@/lib/guide/locales/config';
import { getText } from '@/lib/guide/locales/server';
import type { Language } from '@/lib/guide/site';
import {
  cnyIncludedTax,
  cnyInstallment24,
  partNumbers,
  pricesCheckedAt,
  product,
  sources,
  specRows,
} from '@/lib/guide/product';
export function Table({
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
const priceRegions = [
  { key: 'hkd', source: sources.hk, en: 'Hong Kong', zh: '香港', unit: 'HK$' },
  { key: 'cny', source: sources.cn, en: 'China', zh: '中国大陆', unit: 'RMB ' },
  { key: 'usd', source: sources.us, en: 'US', zh: '美国', unit: 'US$' },
  { key: 'gbp', source: sources.uk, en: 'UK', zh: '英国', unit: '£' },
] as const;

export function PriceTable({
  locale,
  region,
}: {
  locale: Language;
  region?: 'hkd' | 'cny';
}) {
  const t = getText(locale);

  const regions = priceRegions.filter((item) => !region || item.key === region);
  return (
    <Table
      className="price-table"
      label={
        locale === 'zh' ? '各容量官方价格' : t('Official prices by storage')
      }
    >
      <thead>
        <tr>
          <th>{locale === 'zh' ? '容量' : t('Storage')}</th>
          {regions.map((item) => (
            <th key={item.key}>
              <a href={item.source}>
                {locale === 'zh' ? item.zh : t(item.en)} ·{' '}
                {item.key.toUpperCase()}
              </a>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {product.prices.map((p) => (
          <tr key={p.storage}>
            <td>{t(p.storage)}</td>
            {regions.map((item) => (
              <td key={item.key}>
                {item.unit}
                {p[item.key].toLocaleString(
                  locale === 'en' || locale === 'zh'
                    ? 'en-US'
                    : languageInfo[locale].format
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
export function SpecsTable({ locale }: { locale: Language }) {
  const t = getText(locale);

  const zh = locale === 'zh';
  return (
    <Table
      label={
        zh ? 'iPhone Duo 官方规格' : t('Official iPhone Duo specifications')
      }
    >
      <thead>
        <tr>
          <th>{zh ? '项目' : t('Specification')}</th>
          <th>
            {zh ? '苹果公布的数据' : t('Apple’s published specifications')}
          </th>
        </tr>
      </thead>
      <tbody>
        {specRows.map(([en, cn, value, valueZh]) => (
          <tr key={en}>
            <td>{zh ? cn : t(en)}</td>
            <td>
              {zh ? valueZh : t(value)}
              {en === 'Rated battery capacity' ? (
                <>
                  {' '}
                  (
                  <a href={sources.euEnergyLabel}>
                    {zh
                      ? '苹果欧盟能源标签（A3720）'
                      : t('Apple’s EU energy label (A3720)')}
                  </a>
                  )
                </>
              ) : null}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function hkdAmount(amount: number) {
  return `HK$${amount.toLocaleString('en-US')}`;
}
function rmbAmount(amount: number) {
  return `RMB ${amount.toLocaleString('en-US')}`;
}
function SourceLine({ href }: { href: string }) {
  return (
    <p className="table-source">
      <a href={href}>{href}</a>
      {' · '}
      Checked {pricesCheckedAt}
    </p>
  );
}

export function HongKongPriceDetail() {
  return (
    <>
      <Table className="price-table" label="Hong Kong price by storage">
        <thead>
          <tr>
            <th>Capacity</th>
            <th>Price</th>
            <th>Part number, Star White</th>
            <th>Part number, Night Sky</th>
          </tr>
        </thead>
        <tbody>
          {product.prices.map((row) => {
            const sku = partNumbers.hkd[row.storage];
            return (
              <tr key={row.storage}>
                <td>{row.storage}</td>
                <td>{hkdAmount(row.hkd)}</td>
                <td>{sku?.starWhite}</td>
                <td>{sku?.nightSky}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <SourceLine href={sources.hk} />
    </>
  );
}

export function ChinaPriceDetail() {
  return (
    <>
      <Table className="price-table" label="China price by storage">
        <thead>
          <tr>
            <th>Capacity</th>
            <th>Price</th>
            <th>Star White</th>
            <th>Night Sky</th>
            <th>24-month 0% (about, per month)</th>
            <th>Included VAT and other statutory taxes (about)</th>
          </tr>
        </thead>
        <tbody>
          {product.prices.map((row) => {
            const sku = partNumbers.cny[row.storage];
            return (
              <tr key={row.storage}>
                <td>{row.storage}</td>
                <td>{rmbAmount(row.cny)}</td>
                <td>{sku?.starWhite}</td>
                <td>{sku?.nightSky}</td>
                <td>{rmbAmount(cnyInstallment24[row.storage] ?? 0)}</td>
                <td>{rmbAmount(cnyIncludedTax[row.storage] ?? 0)}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <SourceLine href={sources.cn} />
    </>
  );
}
