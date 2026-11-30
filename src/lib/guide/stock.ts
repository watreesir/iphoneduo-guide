// Every value below was read on Apple's store pages at the stated time.
// Write "not checked" instead of estimating. Evidence and the update routine:
// docs/evidence/stock-*/ and docs/STOCK-PAGE-SOP.md.

export interface StockSource {
  label: string;
  href: string;
}

export interface StockCheck {
  // End of the latest check, ISO 8601 in UTC. The page stamp shows its UTC
  // calendar date; keep stock.mdx reviewedAt equal to it.
  checkedAt: string;
  // Exact window, with local times for the markets checked.
  detail: string;
  updateCadence: string;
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
export const stockCheck: StockCheck = {
  checkedAt: '2026-11-30T17:04:00Z',
  detail:
    'Checked Nov 30, 2026, 16:58–17:04 UTC: Dec 1, 00:58–01:04 in Beijing ' +
    'and Hong Kong; Nov 30, 16:59 in London; Nov 30, 11:58 a.m. in New York.',
  updateCadence: 'Updates every 2–3 days',
};

export function formatUtcDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

// Every one of the 8 configurations was checked at every listed store.
// Configurations missing from `available` showed no pickup at any of them.
function pickupCounts(
  checked: number,
  available: Partial<Record<`${Capacity} ${(typeof colors)[number]}`, number>>
): PickupCount[] {
  return capacities.flatMap((capacity) =>
    colors.map((color) => ({
      capacity,
      color,
      checked,
      available: available[`${capacity} ${color}`] ?? 0,
    }))
  );
}

export const markets: readonly MarketStock[] = [
  {
    id: 'us',
    market: 'United States',
    checkedDate: '2026-11-30',
    checked: '2026-11-30 11:58 a.m. ET',
    deliveryWindow: 'Dec 31 – Jan 11',
    delivery:
      'Dec 31, 2026 – Jan 11, 2027 · free standard delivery · no faster option listed',
    earliestDelivery: '2026-12-31',
    pickup: pickupCounts(57, {}),
    storesChecked:
      '57 Apple Stores near New York (10001), Los Angeles (90001), ' +
      'Chicago (60601), San Francisco (94103) and Seattle (98101)',
    notes:
      'The 256GB and 2TB Star White windows were identical at ZIPs 90001, ' +
      '60601 and 99501',
    source: appleUs,
  },
  {
    id: 'uk',
    market: 'United Kingdom',
    checkedDate: '2026-11-30',
    checked: '2026-11-30 16:59 GMT',
    deliveryWindow: '5 Jan – 12 Jan',
    delivery:
      '5 Jan – 12 Jan 2027 · free Express Delivery · Sunday Delivery 10 Jan – 17 Jan',
    earliestDelivery: '2027-01-05',
    pickup: pickupCounts(29, {}),
    storesChecked:
      '29 Apple Stores near London (SW1A 1AA), Manchester (M1 1AE) ' +
      'and Edinburgh (EH1 1YZ)',
    notes:
      '£7 Pre-Noon Delivery (5 Jan – 12 Jan) was offered for SW1A 1AA, ' +
      'not M1 1AE. Without a postcode, Apple shows “Dispatched: 4-5 weeks”',
    source: appleUk,
  },
  {
    id: 'cn',
    market: 'Mainland China',
    checkedDate: '2026-12-01',
    checked: '2026-12-01 01:01 Beijing',
    deliveryWindow: 'Ships in 4–5 weeks',
    delivery:
      'Ships in 4–5 weeks (“4-5 周”), then delivered within 4 business days · free · 3-hour delivery not offered',
    earliestDelivery: null,
    pickup: pickupCounts(26, { '256GB Star White': 20 }),
    storesChecked:
      '26 Apple Stores near Shanghai (黄浦区), Beijing (朝阳区) and Shenzhen (福田区)',
    notes:
      'Apple shows pickup as “今天可取货”. Not available at four central ' +
      'Shanghai stores, including 南京东路 and 香港广场. Apple’s China page ' +
      'lists iPhone Duo as online-only, with delivery or store pickup ' +
      '(checked 2026-10-26)',
    source: appleCn,
  },
  {
    id: 'hk',
    market: 'Hong Kong',
    checkedDate: '2026-12-01',
    checked: '2026-12-01 01:03 HKT',
    deliveryWindow: '31 Dec – 8 Jan',
    delivery: '31 Dec 2026 – 8 Jan 2027 · free standard shipping',
    earliestDelivery: '2026-12-31',
    pickup: pickupCounts(6, {
      '256GB Star White': 6,
      '256GB Night Sky': 6,
      '512GB Star White': 6,
    }),
    storesChecked: 'All 6 Apple Stores in Hong Kong',
    notes:
      'Hong Kong models use eSIM and cannot install a mainland Chinese ' +
      'carrier eSIM; see Hong Kong vs China before buying for use there',
    source: appleHk,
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

// US: ZIP 10001, Star White 256GB and 1TB (all 8 from Dec 1).
// UK: SW1A 1AA, Star White 256GB (all 8 from Dec 1). First free option.
export const deliveryHistory: readonly DeliveryHistoryRow[] = [
  { checked: '2026-12-01', us: 'Dec 31 – Jan 11', uk: '5 Jan – 12 Jan' },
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
