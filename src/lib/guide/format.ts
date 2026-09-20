import { product, startingPrice, type PriceRow } from './product';
import type { Language } from './site';

export function formatUsd(amount: number) {
  return `US$${amount.toLocaleString('en-US')}`;
}
export function formatGbp(amount: number) {
  return `£${amount.toLocaleString('en-GB')}`;
}
export function formatHkd(amount: number) {
  return `HK$${amount.toLocaleString('en-US')}`;
}
export function formatCny(amount: number) {
  return `RMB ${amount.toLocaleString('en-US')}`;
}

export function formatPrice(row: PriceRow, locale: Language) {
  if (locale === 'zh') {
    return {
      usd: `${row.usd.toLocaleString('zh-CN')} 美元`,
      gbp: `${row.gbp.toLocaleString('zh-CN')} 英镑`,
      hkd: `${row.hkd.toLocaleString('zh-CN')} 港元`,
      cny: `${row.cny.toLocaleString('zh-CN')} 元人民币`,
    };
  }
  return {
    usd: formatUsd(row.usd),
    gbp: formatGbp(row.gbp),
    hkd: formatHkd(row.hkd),
    cny: formatCny(row.cny),
  };
}

export function howMuchAnswer(locale: Language) {
  const row = startingPrice();
  const p = formatPrice(row, locale);
  if (locale === 'zh') {
    return `iPhone Duo ${row.storage} 港版起售价 ${p.hkd}，国行 ${p.cny}，美版 ${p.usd}，英版 ${p.gbp}。以上是各地苹果商店的设备标价，不是汇率换算，也不含以旧换新、税费或分期。`;
  }
  return `The ${row.storage} iPhone Duo starts at ${p.hkd} in Hong Kong, ${p.cny} in mainland China, ${p.usd} in the US and ${p.gbp} in the UK. These are local Apple store device prices before trade-in, tax or financing, not currency conversions.`;
}

export function regionalStartingAnswer(locale: Language) {
  const row = startingPrice();
  const p = formatPrice(row, locale);
  if (locale === 'zh') {
    return `${row.storage} 起售价：美国 ${p.usd}，英国 ${p.gbp}，香港 ${p.hkd}，中国大陆 ${p.cny}。完整容量表见本页，数字与价格表同源。`;
  }
  return `${row.storage} starting prices: US ${p.usd}, UK ${p.gbp}, Hong Kong ${p.hkd}, mainland China ${p.cny}. Full storage tiers are in the tables on this page and use the same source data.`;
}

export function dimensionLine(locale: Language) {
  const { closedMm, openMm, weightG, innerIn, outerIn } = product.dimensions;
  if (locale === 'zh') {
    return `折叠后 ${closedMm.h} × ${closedMm.w} × ${closedMm.d} 毫米，展开后 ${openMm.h} × ${openMm.w} × ${openMm.d} 毫米，重量 ${weightG} 克；内屏 ${innerIn} 英寸，外屏 ${outerIn} 英寸。`;
  }
  return `Closed ${closedMm.h} × ${closedMm.w} × ${closedMm.d}mm, open ${openMm.h} × ${openMm.w} × ${openMm.d}mm, ${weightG}g; ${innerIn}″ inner and ${outerIn}″ outer displays.`;
}
