import { languageInfo, type Language } from './locales/config';
import type { Text } from './locales/text';
import { product } from './product';

export function formatAmount(value: number, locale: string) {
  const language = locale in languageInfo ? (locale as Language) : 'en';
  return value.toLocaleString(
    language === 'en' ? 'en-US' : languageInfo[language].format
  );
}

export function startingPriceLabels(locale: string) {
  const tier = product.prices[0];
  const amount = (value: number) => formatAmount(value, locale);
  return {
    storage: tier.storage,
    hkd: `HK$${amount(tier.hkd)}`,
    cny:
      locale === 'zh'
        ? `${amount(tier.cny)} 元人民币`
        : `RMB ${amount(tier.cny)}`,
    usd: `US$${amount(tier.usd)}`,
    gbp: `£${amount(tier.gbp)}`,
  };
}

export function priceSeoTitle(locale: string, t: Text) {
  const hkd = `HK$${formatAmount(product.prices[0].hkd, locale)}`;
  const cny = `RMB ${formatAmount(product.prices[0].cny, locale)}`;
  if (locale === 'zh') {
    return `iPhone Duo 价格：港版 ${hkd}、国行 ${cny} 起`;
  }
  return t('iPhone Duo Price: {0} / {1} | HK, China, US, UK', [hkd, cny]);
}

export function priceDirectAnswer(locale: string, t: Text) {
  const prices = startingPriceLabels(locale);
  if (locale === 'zh') {
    return `${prices.storage} 起售价：香港 ${prices.hkd}，中国大陆 ${prices.cny}（${prices.usd} / ${prices.gbp}）。以上为苹果商店当地设备标价，不是汇率换算，也未扣除以旧换新。`;
  }
  return t(
    'The {0} iPhone Duo starts at {1} in Hong Kong and {2} in mainland China ({3} / {4}). These are official local device prices, not currency conversions or trade-in discounts.',
    [prices.storage, prices.hkd, prices.cny, prices.usd, prices.gbp]
  );
}
