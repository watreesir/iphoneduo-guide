// Every value below was read on Apple's store pages at the stated time.
// Write "not checked" instead of estimating. Evidence and the update routine:
// docs/evidence/stock-*/ and docs/STOCK-PAGE-SOP.md.

export interface StockSource {
  label: string;
  href: string;
}

export interface StockCheck {
  // End of the latest check, ISO 8601 in UTC. The page stamp shows its UTC
  // calendar date. stock.mdx reviewedAt is when the page text was last revised.
  checkedAt: string;
  // Exact window, with local times for the markets checked.
  detail: string;
}

export const marketIds = ['us', 'uk', 'cn', 'hk'] as const;
export type MarketId = (typeof marketIds)[number];
export const capacities = ['256GB', '512GB', '1TB', '2TB'] as const;
export type Capacity = (typeof capacities)[number];
const colors = ['Star White', 'Night Sky'] as const;

export interface PickupCount {
  capacity: Capacity;
  color: (typeof colors)[number];
  // null when this configuration was not checked.
  available: number | null;
  checked: number;
}

export interface MarketStock {
  id: MarketId;
  market: string;
  // Local calendar date of the check, YYYY-MM-DD.
  checkedDate: string;
  checked: string;
  deliveryWindow: string;
  delivery: string;
  // YYYY-MM-DD; null when Apple quotes a number of weeks instead of dates.
  earliestDelivery: string | null;
  pickup: readonly PickupCount[];
  storesChecked: string;
  notes: string;
  source: StockSource;
}

export interface RestockEntry {
  date: string;
  region: string;
  regions: readonly MarketId[];
  configuration: string;
  capacities: readonly Capacity[];
  status: string;
  lasted: string;
  timeSeen: string;
  // 'check': read on Apple's store by this site. 'report': news report.
  origin: 'check' | 'report';
  source: StockSource;
}

export interface DeliveryHistoryRow {
  checked: string;
  us: string;
  uk: string;
}

const appleUs: StockSource = {
  label: 'Apple US store',
  href: 'https://www.apple.com/shop/buy-iphone/iphone-duo',
};
const appleUk: StockSource = {
  label: 'Apple UK store',
  href: 'https://www.apple.com/uk/shop/buy-iphone/iphone-duo',
};
const appleCn: StockSource = {
  label: 'Apple China store',
  href: 'https://www.apple.com.cn/shop/buy-iphone/iphone-duo',
};
const appleHk: StockSource = {
  label: 'Apple Hong Kong store',
  href: 'https://www.apple.com/hk/shop/buy-iphone/iphone-duo',
};
const appleHk256: StockSource = {
  label: 'Apple Hong Kong store',
  href: 'https://www.apple.com/hk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white',
};
const appleCn256: StockSource = {
  label: 'Apple China store',
  href: 'https://www.apple.com.cn/shop/buy-iphone/iphone-duo/mk2m4ch/a',
};
export const stockCheck: StockCheck = {
  checkedAt: '2026-12-06T02:22:21Z',
  detail:
    'Checked Dec 6, 2026, 02:09–02:22 UTC: Dec 6, 10:09–10:22 in Beijing ' +
    'and Hong Kong; Dec 6, 02:09–02:22 GMT in London; Dec 5, 9:09–9:22 p.m. EST in New York.',
};

export interface StockSummary {
  id: MarketId;
  market: string;
  headline: string;
  detail: string;
  // When the cited report or our own check was made, as shown to readers.
  asOf: string;
  origin: 'check' | 'report';
  sources: readonly StockSource[];
}

// The short answer at the top of /stock. News reports are newer than our own
// checks for the US and UK, so each row names its date and origin.
export const stockSummary: readonly StockSummary[] = [
  {
    id: 'us',
    market: 'United States',
    headline: 'In stock at most Apple Stores',
    detail:
      'At least 266 of 269 stores had one or more models for pickup. Star White was far easier to find than Night Sky. Delivery was quoted for December 22–28.',
    asOf: 'pickup Dec 9–12, delivery Dec 18',
    origin: 'report',
    sources: [
      {
        label: 'Android Headlines',
        href: 'https://www.androidheadlines.com/2026/12/iphone-duo-is-now-in-stock-at-almost-every-us-apple-store.html',
      },
      {
        label: 'TUAW',
        href: 'https://www.tuaw.com/2026/12/18/apple-announces-christmas-2026-order-deadlines-for-holiday-delivery',
      },
    ],
  },
  {
    id: 'uk',
    market: 'United Kingdom',
    headline: 'About a week, or next-day pickup in places',
    detail:
      'For 256GB Star White: delivery in 3–7 days to a Chelmsford postcode, and next-day pickup at Apple Lakeside.',
    asOf: 'Dec 15',
    origin: 'report',
    sources: [
      {
        label: 'Macworld',
        href: 'https://www.macworld.com/article/2629813/iphone-duo-folding-design-guide-problems-price-specs.html',
      },
    ],
  },
  {
    id: 'hk',
    market: 'Hong Kong',
    headline: 'Same-day pickup at all 6 stores',
    detail: 'For 256GB Star White, the only model we checked.',
    asOf: 'Dec 6',
    origin: 'check',
    sources: [appleHk256],
  },
  {
    id: 'cn',
    market: 'Mainland China',
    headline: 'Same-day pickup at 5 of 9 stores',
    detail:
      'For 256GB Star White at stores in Beijing and Tianjin, the only model and area we checked.',
    asOf: 'Dec 6',
    origin: 'check',
    sources: [appleCn256],
  },
];

export function formatUtcDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

type ConfigAvailability = Partial<
  Record<`${Capacity} ${(typeof colors)[number]}`, number | null>
>;

// Configurations missing from `available` default to `missing` (0 when all
// 8 configurations were checked, or null when only selected configs were checked).
function pickupCounts(
  checked: number,
  available: ConfigAvailability,
  missing: number | null = 0
): PickupCount[] {
  return capacities.flatMap((capacity) =>
    colors.map((color) => {
      const key = `${capacity} ${color}` as const;
      return {
        capacity,
        color,
        checked,
        available: key in available ? (available[key] ?? null) : missing,
      };
    })
  );
}

export const markets: readonly MarketStock[] = [
  {
    id: 'us',
    market: 'United States',
    checkedDate: '2026-12-06',
    checked: '2026-12-06 Beijing (Dec 5, 9:09–9:22 p.m. EST)',
    deliveryWindow: 'Tue, Dec 22',
    delivery:
      'Tue, Dec 22, 2026 (year inferred; unchanged from Dec 5) · free Express Delivery only (Star White 256GB and 1TB, unlocked) · no Standard range · 2-hr delivery unavailable',
    earliestDelivery: '2026-12-22',
    pickup: pickupCounts(
      12,
      { '256GB Star White': 1, '1TB Star White': 1 },
      null
    ),
    storesChecked:
      '12 nearest Apple Stores to ZIP 10001 (New York area; NY local date Dec 5)',
    notes:
      'New York local date was Dec 5, 2026 (“Available Today” = Dec 5 local, not Dec 6 Beijing; “Available Tomorrow” = Dec 6 local). Overlay trusted over sticky (256GB sticky said West 14th Street Tomorrow; 1TB sticky said SoHo Tomorrow): 256GB Star White Available Today only at Apple Fifth Avenue (1 of 12), Available Tomorrow at 9 stores (West 14th Street, Grand Central, SoHo, Upper West Side, Upper East Side, Williamsburg, Downtown Brooklyn, Queens Center, The Mall at Bay Plaza), Available Mon Dec 7 (year unprinted, inferred 2026-12-07) at American Dream, Currently unavailable only at World Trade Center; 1TB Star White independently showed Available Today at Apple Fifth Avenue (1 of 12), Available Tomorrow at 6 stores (Grand Central, SoHo, Upper West Side, Downtown Brooklyn, Queens Center, The Mall at Bay Plaza), Currently unavailable at 5 (West 14th Street, Upper East Side, World Trade Center, Williamsburg, American Dream). Default ZIP 10014 on 256GB also showed Express Delivery Tue, Dec 22',
    source: appleUs,
  },
  {
    id: 'uk',
    market: 'United Kingdom',
    checkedDate: '2026-12-06',
    checked: '2026-12-06 02:09–02:22 GMT',
    deliveryWindow: 'Tue 22 Dec',
    delivery:
      'Tue 22 Dec 2026 (year inferred; unchanged from Dec 5) · free Express Delivery (Star White 256GB) · Pre-Noon £7.00 (Tue 22 Dec) · Saturday Delivery free (Tue 22 Dec) · Sunday Delivery free (Tue 22 Dec)',
    earliestDelivery: '2026-12-22',
    pickup: pickupCounts(12, { '256GB Star White': 0 }, null),
    storesChecked:
      '12 nearest Apple Stores to SW1A 1AA (London area; London local date Dec 6)',
    notes:
      'Default postcode SW1X 9LF showed the same four Delivery Options rows (all printed Tue 22 Dec; Saturday and Sunday rows quoted exactly as printed). All 12 stores nearest SW1A 1AA (Brompton Road, Regent Street, Covent Garden, Battersea, White City, Brent Cross, Stratford City, Bentall Centre, Bromley, Watford, Bluewater, Lakeside) were Currently unavailable for Star White 256GB (London local Dec 6). A “Similar models” note (“No iPhone Duo models are available for pickup today at nearby Apple Store locations”) is not treated as a SKU-specific conclusion',
    source: appleUk,
  },
  {
    id: 'cn',
    market: 'Mainland China',
    checkedDate: '2026-12-06',
    checked: '2026-12-06 10:09–10:22 Beijing',
    deliveryWindow: '周二 2026/12/22',
    delivery:
      '周二 2026/12/22 (year printed, 北京/东城区; unchanged from Dec 5) · free Standard Delivery (“标准送货 周二 2026/12/22 免费”, 256GB 星光白色) · 3-hour delivery not offered (“不提供 3 小时快送服务”)',
    earliestDelivery: '2026-12-22',
    pickup: pickupCounts(9, { '256GB Star White': 5 }, null),
    storesChecked:
      '9 nearby Apple Stores (6 Beijing + 3 Tianjin; Beijing overlay, local date Dec 6)',
    notes:
      'Overlay trusted over sticky (sticky named only Apple 王府井): 今天可取货 at 5 of 9 stores (王府井, 西单大悦城, 北京荟聚, 天津恒隆广场, 天津万象城) and 暂无供应 at 4 (三里屯, 华贸购物中心, 朝阳大悦城, 天津大悦城). Not a nationwide or 26-store scan (Shanghai and Shenzhen were not searched; the Dec 1 01:01 20-of-26 scan stays in the dated restock log). “4–5 周” was not shown on this visit (not treated as an official withdrawal). Online-only on Apple China (checked 2026-10-26); eSIM with in-person carrier ID check; limit 2 per customer',
    source: appleCn256,
  },
  {
    id: 'hk',
    market: 'Hong Kong',
    checkedDate: '2026-12-06',
    checked: '2026-12-06 10:09–10:22 HKT',
    deliveryWindow: 'Tue 22/12/2026',
    delivery:
      'Tue 22/12/2026 (year printed; unchanged from Dec 5) · free shipping (256GB Star White checked)',
    earliestDelivery: '2026-12-22',
    pickup: pickupCounts(6, { '256GB Star White': 6 }, null),
    storesChecked:
      'All 6 Apple Stores in Hong Kong (Central search; local date Dec 6)',
    notes:
      'Overlay trusted over sticky (sticky showed “Pick up from Store” / “Check availability” without naming a store). 256GB Star White only checked: Available Today (Dec 6 local) at all 6 stores (ifc mall, Canton Road, Causeway Bay, Festival Walk, apm Hong Kong, New Town Plaza); other 7 configs not rechecked. Page notes “eSIM Only.” and “Limit of two iPhone Duo per customer.”; Hong Kong models cannot install a mainland Chinese carrier eSIM',
    source: appleHk256,
  },
];

export const stockStatusInfo = {
  easy: {
    label: 'Pickup today',
    meaning:
      'Same-day Apple Store pickup for at least one configuration at a store we checked',
  },
  wait: {
    label: 'Order and wait',
    meaning: 'No pickup at the stores we checked; Apple quotes online delivery',
  },
  hard: {
    label: 'Hard to get',
    meaning: 'No pickup and no online delivery estimate on Apple’s store',
  },
  unchecked: {
    label: 'Not checked',
    meaning: 'We could not check enough of Apple’s store to say',
  },
} as const;
export type StockStatus = keyof typeof stockStatusInfo;

export function marketStatus(market: MarketStock): StockStatus {
  if (pickupConfigurations(market).length > 0) return 'easy';
  if (market.delivery === 'not checked') return 'unchecked';
  if (market.delivery) return 'wait';
  return market.pickup.some((count) => count.available === null)
    ? 'unchecked'
    : 'hard';
}

export function daysToEarliestDelivery(market: MarketStock) {
  if (!market.earliestDelivery) return null;
  const day = 24 * 60 * 60 * 1000;
  return Math.round(
    (Date.parse(market.earliestDelivery) - Date.parse(market.checkedDate)) / day
  );
}

export function pickupConfigurations(market: MarketStock) {
  return market.pickup.filter((count) => (count.available ?? 0) > 0);
}

const macRumors1016: StockSource = {
  label: 'MacRumors',
  href: 'https://www.macrumors.com/2026/10/16/iphone-duo-sold-out-for-christmas/',
};
const macRumors1023: StockSource = {
  label: 'MacRumors',
  href: 'https://www.macrumors.com/2026/10/23/iphone-duo-apple-store-pickup-resuming/',
};
const macRumors1024: StockSource = {
  label: 'MacRumors',
  href: 'https://www.macrumors.com/2026/10/24/apple-store-pickup-iphone-duo-us/',
};

// Newest first. Each row is one observation; "lasted" only states what the
// checks before and after it can prove.
export const restockLog: readonly RestockEntry[] = [
  {
    date: '2026-12-06',
    region: 'Mainland China · Beijing area (9 nearby stores)',
    regions: ['cn'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      '今天可取货 at 5 of 9 stores (王府井, 西单大悦城, 北京荟聚, 天津恒隆广场, 天津万象城); 暂无供应 at 4 (三里屯, 华贸购物中心, 朝阳大悦城, 天津大悦城). Other 7 configs not checked',
    lasted:
      'Same 5-of-9 Beijing/Tianjin stores as the Dec 5 10:13–10:23 Beijing check; not a nationwide or 26-store scan (Shanghai and Shenzhen not searched; Dec 1 01:01 20-of-26 scan stays historical)',
    timeSeen: '10:09–10:22 Beijing',
    source: appleCn256,
  },
  {
    date: '2026-12-06',
    region: 'Hong Kong · all 6 stores',
    regions: ['hk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Available Today at all 6 stores (ifc mall, Canton Road, Causeway Bay, Festival Walk, apm Hong Kong, New Town Plaza); other 7 configs not checked',
    lasted: 'Still 6 of 6 about 24 hours after the Dec 5 10:13–10:23 HKT check',
    timeSeen: '10:09–10:22 HKT',
    source: appleHk256,
  },
  {
    date: '2026-12-06',
    region: 'United Kingdom · SW1A 1AA',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'No pickup at the 12 nearest stores (Brompton Road, Regent Street, Covent Garden, Battersea, White City, Brent Cross, Stratford City, Bentall Centre, Bromley, Watford, Bluewater, Lakeside). “Similar models” line printed no iPhone Duo models available today nearby',
    lasted: '—',
    timeSeen: '02:09–02:22 GMT',
    source: appleUk,
  },
  {
    date: '2026-12-06',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB and 1TB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status:
      '256GB: Fifth Avenue Available Today (Dec 5 NY local); 9 stores Available Tomorrow (West 14th Street, Grand Central, SoHo, Upper West Side, Upper East Side, Williamsburg, Downtown Brooklyn, Queens Center, The Mall at Bay Plaza); American Dream Available Mon Dec 7 (inferred 2026-12-07); World Trade Center Currently unavailable. 1TB: Fifth Avenue Available Today (Dec 5 NY local, independently seen on this visit); 6 stores Available Tomorrow (Grand Central, SoHo, Upper West Side, Downtown Brooklyn, Queens Center, The Mall at Bay Plaza); 5 Currently unavailable (West 14th Street, Upper East Side, World Trade Center, Williamsburg, American Dream)',
    lasted:
      '256GB Fifth Avenue Available Today still seen about 24 hours after the Dec 5 Beijing check (Dec 4 evening EST); first site check showing 1TB Available Today at Fifth Avenue (after 0 Available Today on Dec 5 Beijing / Dec 4 EST)',
    timeSeen:
      'Dec 6, 10:09–10:22 Beijing (Dec 5, 9:09–9:22 p.m. EST in New York)',
    source: appleUs,
  },
  {
    date: '2026-12-05',
    region: 'Mainland China · Beijing area (9 nearby stores)',
    regions: ['cn'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      '今天可取货 at 5 of 9 stores (王府井, 西单大悦城, 北京荟聚, 天津恒隆广场, 天津万象城); 暂无供应 at 4 (三里屯, 华贸购物中心, 朝阳大悦城, 天津大悦城). Other 7 configs not checked',
    lasted:
      'Not a nationwide or 26-store scan (Shanghai and Shenzhen not searched; Dec 1 01:01 20-of-26 scan was not redone)',
    timeSeen: '10:13–10:23 Beijing',
    source: appleCn256,
  },
  {
    date: '2026-12-05',
    region: 'Hong Kong · all 6 stores',
    regions: ['hk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Available Today at all 6 stores (ifc mall, Canton Road, Causeway Bay, Festival Walk, apm Hong Kong, New Town Plaza); other 7 configs not checked',
    lasted:
      'Still 6 of 6 four days after the Dec 1 10:20 HKT check (intermediate days not published)',
    timeSeen: '10:13–10:23 HKT',
    source: appleHk256,
  },
  {
    date: '2026-12-05',
    region: 'United Kingdom · SW1A 1AA',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'No pickup at the 12 nearest stores (Brompton Road, Regent Street, Covent Garden, Battersea, White City, Brent Cross, Stratford City, Bentall Centre, Bromley, Watford, Bluewater, Lakeside). Night Sky “Available at 1 store” line is not this SKU',
    lasted: '—',
    timeSeen: '02:13–02:23 GMT',
    source: appleUk,
  },
  {
    date: '2026-12-05',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB and 1TB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status:
      '256GB: Fifth Avenue Available Today (Dec 4 NY local); 10 stores Available Tomorrow (Grand Central, SoHo, Upper West Side, Upper East Side, World Trade Center, Williamsburg, Downtown Brooklyn, American Dream, Queens Center, The Mall at Bay Plaza); West 14th Street Currently unavailable. 1TB: 0 Available Today; 7 stores Available Tomorrow (Grand Central, SoHo, Upper West Side, World Trade Center, Downtown Brooklyn, American Dream, The Mall at Bay Plaza); 5 Currently unavailable (West 14th Street, Fifth Avenue, Upper East Side, Williamsburg, Queens Center)',
    lasted:
      'Fifth Avenue 256GB Available Today returned after showing 0 of 12 on Nov 30 evening ET (Dec 1 Beijing)',
    timeSeen: '9:13–9:23 p.m. EST (Dec 5, 10:13–10:23 Beijing)',
    source: appleUs,
  },
  {
    date: '2026-12-01',
    region: 'Mainland China · Beijing area (supplement)',
    regions: ['cn'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Pickup today (“今天可取货”) at all 9 listed stores (6 Beijing, 3 Tianjin); other configurations not rechecked',
    lasted:
      'Beijing-area supplement to the 01:01 scan of 26 Shanghai/Beijing/Shenzhen stores (20 of 26); does not replace that count',
    timeSeen: '10:21 Beijing',
    source: appleCn256,
  },
  {
    date: '2026-12-01',
    region: 'Hong Kong · all 6 stores',
    regions: ['hk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Available Today at all 6 stores; other configurations not rechecked',
    lasted: 'Still shown about 9 hours after the 01:03 HKT check',
    timeSeen: '10:20 HKT',
    source: appleHk256,
  },
  {
    date: '2026-12-01',
    region: 'United Kingdom · SW1A 1AA',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '02:17–02:18 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-30',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB and 1TB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status: 'No pickup at the 12 nearest stores, including Fifth Avenue',
    lasted: '—',
    timeSeen: '9:11–9:16 p.m. ET (Dec 1, 10:11–10:16 Beijing)',
    source: appleUs,
  },
  {
    date: '2026-12-01',
    region: 'Hong Kong · all 6 stores',
    regions: ['hk'],
    configuration: '256GB Star White, 256GB Night Sky, 512GB Star White',
    capacities: ['256GB', '512GB'],
    origin: 'check',
    status: 'Available Today at every store',
    lasted: 'First Hong Kong pickup check by this site; duration not yet known',
    timeSeen: '01:03 HKT',
    source: appleHk,
  },
  {
    date: '2026-12-01',
    region: 'Mainland China · Shanghai, Beijing, Shenzhen areas',
    regions: ['cn'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status: 'Pickup today at 20 of 26 stores; other configurations at none',
    lasted: 'First mainland pickup check by this site; duration not yet known',
    timeSeen: '01:01 Beijing',
    source: appleCn,
  },
  {
    date: '2026-11-30',
    region: 'United Kingdom · London, Manchester, Edinburgh',
    regions: ['uk'],
    configuration: 'All 8',
    capacities: capacities,
    origin: 'check',
    status: 'No pickup at any of 29 stores',
    lasted: '—',
    timeSeen: '16:59 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-30',
    region: 'United States · five metro areas',
    regions: ['us'],
    configuration: 'All 8',
    capacities: capacities,
    origin: 'check',
    status:
      'No pickup at any of 57 stores, including Fifth Avenue the evening before',
    lasted: '—',
    timeSeen: '11:58 a.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-29',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB Star White, unlocked',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Fifth Avenue: Available Today; Bay Plaza and Downtown Brooklyn no longer shown',
    lasted:
      'Seen at two checks 24 hours apart; gone at the next check, about 15 hours later',
    timeSeen: '9:13 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-28',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status:
      'Fifth Avenue: Available Today; Bay Plaza and Downtown Brooklyn: Available Tomorrow. 1TB: none at 12 stores',
    lasted: 'Not seen at the previous check, 24 hours earlier',
    timeSeen: '9:12 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-28',
    region: 'United Kingdom · SW1A 1AA',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '02:09 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-27',
    region: 'United States · ZIP 10001',
    regions: ['us'],
    configuration: '256GB and 1TB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '9:09 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-26',
    region: 'United Kingdom · SW1A 1AA',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status:
      'Available Today at Covent Garden, Battersea, Brent Cross and Bluewater',
    lasted:
      'Seen at one check; all four unavailable at the next published check, 48 hours later',
    timeSeen: '02:00 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-25',
    region: 'United States · ZIP 10001 and 10014',
    regions: ['us'],
    configuration: '256GB and 1TB Star White, unlocked',
    capacities: ['256GB', '1TB'],
    origin: 'check',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '9:00 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-21',
    region: 'United Kingdom · Brompton Road',
    regions: ['uk'],
    configuration: '256GB Star White',
    capacities: ['256GB'],
    origin: 'check',
    status: 'Same-day pickup shown',
    lasted: 'Gone by the next check on Nov 22',
    timeSeen: 'not recorded',
    source: appleUk,
  },
  {
    date: '2026-10-24',
    region: 'United States and Canada',
    regions: ['us', 'uk', 'cn'],
    configuration: 'All',
    capacities: capacities,
    origin: 'report',
    status:
      'Pickup reservations opened; most stores had no slots that day. UK, Germany, Spain, Italy, the Netherlands, Singapore, Japan, Australia and mainland China were also open',
    lasted: 'not reported',
    timeSeen: '5:10–5:15 a.m. PT',
    source: macRumors1024,
  },
  {
    date: '2026-10-23',
    region: 'Australia, mainland China, Japan, South Korea',
    regions: ['cn'],
    configuration: 'All',
    capacities: capacities,
    origin: 'report',
    status: 'Pickup reservations reopened with few or no slots',
    lasted: 'not reported',
    timeSeen: 'not reported',
    source: macRumors1023,
  },
  {
    date: '2026-10-16',
    region: 'United States',
    regions: ['us'],
    configuration: 'All 8',
    capacities: capacities,
    origin: 'report',
    status:
      'Preorders sold out of launch-day delivery; new orders moved to Jan 25, 2027 and pickup was turned off',
    lasted: 'October 23 delivery slipped within minutes of opening',
    timeSeen: '5:00–5:30 a.m. PT',
    source: macRumors1016,
  },
];

// US: ZIP 10001, Star White 256GB and 1TB (all 8 checked only in the Dec 1 00:58–01:04 Beijing scan).
// UK: SW1A 1AA, Star White 256GB (all 8 checked only in the Dec 1 00:58–01:04 Beijing scan). First free option.
export const deliveryHistory: readonly DeliveryHistoryRow[] = [
  {
    checked: '2026-12-06 10:09–10:22',
    us: 'Tue, Dec 22',
    uk: 'Tue 22 Dec',
  },
  {
    checked: '2026-12-05 10:13–10:23',
    us: 'Tue, Dec 22',
    uk: 'Tue 22 Dec',
  },
  {
    checked: '2026-12-01 10:11–10:23',
    us: 'Dec 15 – Dec 22',
    uk: '6 Jan – 13 Jan',
  },
  {
    checked: '2026-12-01 00:58–01:04',
    us: 'Dec 31 – Jan 11',
    uk: '5 Jan – 12 Jan',
  },
  { checked: '2026-11-30', us: 'Dec 31 – Jan 11', uk: '5 Jan – 12 Jan' },
  { checked: '2026-11-29', us: 'Dec 31 – Jan 11', uk: '5 Jan – 12 Jan' },
  { checked: '2026-11-28', us: 'Dec 30 – Jan 8', uk: '5 Jan – 12 Jan' },
  { checked: '2026-11-26', us: 'Dec 29 – Jan 7', uk: '30 Dec – 8 Jan' },
  { checked: '2026-11-24', us: 'Dec 23 – Jan 5', uk: '23 Dec – 6 Jan' },
  { checked: '2026-11-22', us: 'Dec 23 – Jan 5', uk: '22 Dec – 5 Jan' },
  {
    checked: '2026-10-16',
    us: 'Jan 25, 2027 (all 8, about 5:30 a.m. PT)',
    uk: 'not checked',
  },
];
