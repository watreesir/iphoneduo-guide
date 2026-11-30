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

export interface DeliveryRow {
  market: string;
  configurations: string;
  delivery: string;
  pickup: string;
  notes: string;
  checked: string;
  source: StockSource;
}

export interface RestockEntry {
  date: string;
  region: string;
  configuration: string;
  status: string;
  lasted: string;
  timeSeen: string;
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

export const deliveryRows: readonly DeliveryRow[] = [
  {
    market: 'United States',
    configurations:
      'All 8: 256GB, 512GB, 1TB, 2TB in Star White and Night Sky, unlocked',
    delivery:
      'Dec 31, 2026 – Jan 11, 2027 · free standard delivery · no faster option listed',
    pickup:
      'None. 0 of 57 Apple Stores near New York (10001), Los Angeles (90001), ' +
      'Chicago (60601), San Francisco (94103) and Seattle (98101)',
    notes:
      'The 256GB and 2TB Star White windows were identical at ZIPs 90001, ' +
      '60601 and 99501',
    checked: '2026-11-30 11:58 a.m. ET',
    source: appleUs,
  },
  {
    market: 'United Kingdom',
    configurations: 'All 8: 256GB to 2TB in Star White and Night Sky',
    delivery:
      '5 Jan – 12 Jan 2027 · free Express Delivery · Sunday Delivery 10 Jan – 17 Jan',
    pickup:
      'None. 0 of 29 Apple Stores near London (SW1A 1AA), Manchester (M1 1AE) ' +
      'and Edinburgh (EH1 1YZ)',
    notes:
      '£7 Pre-Noon Delivery (5 Jan – 12 Jan) was offered for SW1A 1AA, ' +
      'not M1 1AE. Without a postcode, Apple shows “Dispatched: 4-5 weeks”',
    checked: '2026-11-30 16:59 GMT',
    source: appleUk,
  },
  {
    market: 'Mainland China',
    configurations: 'All 8: 256GB to 2TB in 星光白色 and 夜空色',
    delivery:
      'Ships in 4–5 weeks (“4-5 周”), then delivered within 4 business days · free · 3-hour delivery not offered',
    pickup:
      '256GB Star White only: “今天可取货” (pickup today) at 20 of 26 stores ' +
      'near Shanghai, Beijing and Shenzhen. Other 7 configurations: 0 of 26',
    notes:
      'Not available at four central Shanghai stores, including 南京东路 and ' +
      '香港广场. Apple’s China page lists iPhone Duo as online-only, with ' +
      'delivery or store pickup (checked 2026-10-26)',
    checked: '2026-12-01 01:01 Beijing',
    source: appleCn,
  },
  {
    market: 'Hong Kong',
    configurations: 'All 8: 256GB to 2TB in Star White and Night Sky',
    delivery: '31 Dec 2026 – 8 Jan 2027 · free standard shipping',
    pickup:
      '“Available Today” at all 6 Apple Stores for 256GB Star White, 256GB ' +
      'Night Sky and 512GB Star White. 512GB Night Sky, 1TB and 2TB: 0 of 6',
    notes:
      'Hong Kong models use eSIM and cannot install a mainland Chinese ' +
      'carrier eSIM; see Hong Kong vs China before buying for use there',
    checked: '2026-12-01 01:03 HKT',
    source: appleHk,
  },
];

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
    configuration: '256GB Star White, 256GB Night Sky, 512GB Star White',
    status: 'Available Today at every store',
    lasted: 'First Hong Kong pickup check by this site; duration not yet known',
    timeSeen: '01:03 HKT',
    source: appleHk,
  },
  {
    date: '2026-12-01',
    region: 'Mainland China · Shanghai, Beijing, Shenzhen areas',
    configuration: '256GB Star White',
    status: 'Pickup today at 20 of 26 stores; other configurations at none',
    lasted: 'First mainland pickup check by this site; duration not yet known',
    timeSeen: '01:01 Beijing',
    source: appleCn,
  },
  {
    date: '2026-11-30',
    region: 'United Kingdom · London, Manchester, Edinburgh',
    configuration: 'All 8',
    status: 'No pickup at any of 29 stores',
    lasted: '—',
    timeSeen: '16:59 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-30',
    region: 'United States · five metro areas',
    configuration: 'All 8',
    status:
      'No pickup at any of 57 stores, including Fifth Avenue the evening before',
    lasted: '—',
    timeSeen: '11:58 a.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-29',
    region: 'United States · ZIP 10001',
    configuration: '256GB Star White, unlocked',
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
    configuration: '256GB Star White, unlocked',
    status:
      'Fifth Avenue: Available Today; Bay Plaza and Downtown Brooklyn: Available Tomorrow. 1TB: none at 12 stores',
    lasted: 'Not seen at the previous check, 24 hours earlier',
    timeSeen: '9:12 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-28',
    region: 'United Kingdom · SW1A 1AA',
    configuration: '256GB Star White',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '02:09 GMT',
    source: appleUk,
  },
  {
    date: '2026-11-27',
    region: 'United States · ZIP 10001',
    configuration: '256GB and 1TB Star White, unlocked',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '9:09 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-26',
    region: 'United Kingdom · SW1A 1AA',
    configuration: '256GB Star White',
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
    configuration: '256GB and 1TB Star White, unlocked',
    status: 'No pickup at the 12 nearest stores',
    lasted: '—',
    timeSeen: '9:00 p.m. ET',
    source: appleUs,
  },
  {
    date: '2026-11-21',
    region: 'United Kingdom · Brompton Road',
    configuration: '256GB Star White',
    status: 'Same-day pickup shown',
    lasted: 'Gone by the next check on Nov 22',
    timeSeen: 'not recorded',
    source: appleUk,
  },
  {
    date: '2026-10-24',
    region: 'United States and Canada',
    configuration: 'All',
    status:
      'Pickup reservations opened; most stores had no slots that day. UK, Germany, Spain, Italy, the Netherlands, Singapore, Japan, Australia and mainland China were also open',
    lasted: 'not reported',
    timeSeen: '5:10–5:15 a.m. PT',
    source: macRumors1024,
  },
  {
    date: '2026-10-23',
    region: 'Australia, mainland China, Japan, South Korea',
    configuration: 'All',
    status: 'Pickup reservations reopened with few or no slots',
    lasted: 'not reported',
    timeSeen: 'not reported',
    source: macRumors1023,
  },
  {
    date: '2026-10-16',
    region: 'United States',
    configuration: 'All 8',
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
