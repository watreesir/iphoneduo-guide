import type { ArticleToolsCopy } from '@/lib/guide/article-tools-copy';
import { product } from '@/lib/guide/product';

export function StoragePriceSteps({
  copy: c,
  numberLocale,
}: {
  copy: ArticleToolsCopy;
  numberLocale: string;
}) {
  const regions = ['usd', 'gbp', 'hkd', 'cny'] as const;
  return (
    <div className="table-scroll">
      <table>
        <caption>{c.upgradeCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{c.upgrade}</th>
            {regions.map((region) => (
              <th scope="col" key={region}>
                {region.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {product.prices.slice(1).map((price, index) => (
            <tr key={price.storage}>
              <th scope="row">
                {product.prices[index].storage} → {price.storage}
              </th>
              {regions.map((region) => (
                <td key={region}>
                  +
                  {(
                    price[region] - product.prices[index][region]
                  ).toLocaleString(numberLocale)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
