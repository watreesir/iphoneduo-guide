// Verified against Apple's linked pages on September 9, 2026, 18:40 UTC.
export const reviewedAt = '2026-09-09T18:40:00Z';
// Price-table check. Homepage lastmod is set in sitemap.ts.
export const pricesReviewedAt = '2026-09-13T07:09:00Z';
export const sources = {
  announcement:
    'https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/',
  specs: 'https://www.apple.com/iphone-duo/specs/',
  us: 'https://www.apple.com/shop/buy-iphone/iphone-duo',
  uk: 'https://www.apple.com/uk/shop/buy-iphone/iphone-duo',
  hk: 'https://www.apple.com/hk/shop/buy-iphone/iphone-duo',
  cn: 'https://www.apple.com.cn/shop/buy-iphone/iphone-duo',
  event: 'https://www.apple.com/apple-events/',
  coverage: 'https://9to5mac.com/2026/09/09/apple-unveils-foldable-iphone-duo/',
  euEnergyLabel:
    'https://regulatoryinfo.apple.com/cwt/api/ext/file?fileId=energyLabels/A3720_V1/A3720/A3720_PIS_LotX_GB_English.pdf',
};
export const product = {
  name: 'iPhone Duo',
  announced: '2026-09-09',
  preorder: '2026-10-16T12:00:00Z',
  available: '2026-10-23',
  laterMarkets: '2026-10-30',
  prices: [
    { storage: '256GB', usd: 1999, gbp: 1999, hkd: 17499, cny: 15999 },
    { storage: '512GB', usd: 2199, gbp: 2199, hkd: 19299, cny: 17999 },
    { storage: '1TB', usd: 2599, gbp: 2599, hkd: 22799, cny: 21499 },
    { storage: '2TB', usd: 3199, gbp: 3199, hkd: 27999, cny: 26499 },
  ],
};
// Re-checked 2026-10-26. Do not change `prices` or `pricesReviewedAt` here.
export const pricesCheckedAt = '2026-10-26';
type Sku = { starWhite: string; nightSky: string };
export const partNumbers: {
  // https://www.apple.com/hk/shop/buy-iphone/iphone-duo
  hkd: Record<string, Sku>;
  // https://www.apple.com.cn/shop/buy-iphone/iphone-duo
  cny: Record<string, Sku>;
} = {
  hkd: {
    '256GB': { starWhite: 'MK2D4ZA/A', nightSky: 'MK2E4ZA/A' },
    '512GB': { starWhite: 'MK2F4ZA/A', nightSky: 'MK2G4ZA/A' },
    '1TB': { starWhite: 'MK2H4ZA/A', nightSky: 'MK2J4ZA/A' },
    '2TB': { starWhite: 'MK2K4ZA/A', nightSky: 'MK2L4ZA/A' },
  },
  cny: {
    '256GB': { starWhite: 'MK2M4CH/A', nightSky: 'MK2N4CH/A' },
    '512GB': { starWhite: 'MK2P4CH/A', nightSky: 'MK2Q4CH/A' },
    '1TB': { starWhite: 'MK2T4CH/A', nightSky: 'MK2U4CH/A' },
    '2TB': { starWhite: 'MK2V4CH/A', nightSky: 'MK2W4CH/A' },
  },
};
// https://www.apple.com.cn/shop/buy-iphone/iphone-duo
export const cnyInstallment24: Record<string, number> = {
  '256GB': 667,
  '512GB': 750,
  '1TB': 896,
  '2TB': 1105,
};
// https://www.apple.com.cn/shop/buy-iphone/iphone-duo
export const cnyIncludedTax: Record<string, number> = {
  '256GB': 1847,
  '512GB': 2077,
  '1TB': 2480,
  '2TB': 3055,
};
export const appleCare = {
  // https://www.apple.com/hk/shop/buy-iphone/iphone-duo
  hkd: 2599,
  // https://www.apple.com.cn/shop/buy-iphone/iphone-duo
  cny: 2599,
  // https://www.apple.com.cn/shop/buy-iphone/iphone-duo
  cnyMonthly24: 109,
};
// https://www.apple.com/hk/shop/buy-iphone/iphone-duo
// https://www.apple.com.cn/shop/buy-iphone/iphone-duo
export const purchaseLimit = 2;
export const wirelessChargingMaxW = {
  // https://www.apple.com/hk/en/iphone-duo/specs/
  hkd: 25,
  // https://www.apple.com.cn/iphone-duo/specs/
  cny: 15,
};
export const eventVideo = {
  id: '39BalPDuTo0',
  url: 'https://www.youtube.com/watch?v=39BalPDuTo0',
  film: 'https://www.youtube.com/watch?v=FUfGcZ092b0',
};
export const specRows = [
  [
    'Displays',
    '屏幕',
    '7.6″ inner · 5.4″ outer',
    '7.6 英寸内屏 · 5.4 英寸外屏',
  ],
  [
    'Refresh rate',
    '刷新率',
    'Adaptive, up to 120Hz on both displays',
    '两块屏幕均支持最高 120Hz 自适应刷新率',
  ],
  [
    'Chip',
    '芯片',
    'A20 Pro · 6-core CPU · 7-core GPU',
    'A20 Pro · 6 核 CPU · 7 核 GPU',
  ],
  ['Storage', '容量', '256GB / 512GB / 1TB / 2TB', '256GB / 512GB / 1TB / 2TB'],
  [
    'Rear cameras',
    '后置相机',
    '48MP Main + 48MP Ultra Wide',
    '4800 万像素主摄 + 4800 万像素超广角',
  ],
  [
    'Front cameras',
    '前置相机',
    '12MP outer · under-display FaceTime inner',
    '外屏 1200 万像素 · 内屏屏下 FaceTime 相机',
  ],
  [
    'Authentication',
    '生物识别',
    'Touch ID in the side button',
    '侧边按钮内置 Touch ID',
  ],
  ['Weight', '重量', '254g', '254 克'],
  [
    'Closed: H × W × D',
    '折叠后：高 × 宽 × 厚',
    '117.8 × 84.1 × 11.3mm',
    '117.8 × 84.1 × 11.3 毫米',
  ],
  [
    'Open: H × W × D',
    '展开后：高 × 宽 × 厚',
    '117.8 × 164.6 × 5.2mm',
    '117.8 × 164.6 × 5.2 毫米',
  ],
  ['Rated battery capacity', '额定电池容量', '4,883 mAh', '4,883 毫安时'],
  [
    'Video playback¹',
    '视频播放¹',
    'Up to 31h inner / 44h outer',
    '内屏最长 31 小时 / 外屏最长 44 小时',
  ],
  [
    'Wired charging¹',
    '有线充电¹',
    '50% in about 20 min; 60W+ adapter',
    '约 20 分钟充至 50%；需 60W 或更高功率适配器',
  ],
  [
    'Wireless charging',
    '无线充电',
    'MagSafe / Qi2 up to 25W',
    'MagSafe / Qi2 最高 25W',
  ],
  [
    'SIM',
    'SIM',
    'eSIM only; no physical SIM tray',
    '仅支持 eSIM，无实体 SIM 卡槽',
  ],
  ['Colors', '配色', 'Star White · Night Sky', 'Star White · Night Sky'],
  [
    'Resistance²',
    '防护等级²',
    'IP68; up to 6m / 30 min in lab conditions',
    'IP68；实验室条件下最深 6 米、最长 30 分钟',
  ],
];
