import type { Text } from './locales/text';
import { startingPriceLabels } from './money';
import { specRows } from './product';

export interface FaqItem {
  q: string;
  a: string;
}

const faqPages = [
  'price',
  'release-date',
  'specs',
  'size-comparison',
  'name',
  'buying-guide',
] as const;

export type FaqPage = (typeof faqPages)[number];

export function isFaqPage(slug: string): slug is FaqPage {
  return (faqPages as readonly string[]).includes(slug);
}

function items(
  locale: string,
  t: Text,
  zh: FaqItem[],
  en: FaqItem[]
): FaqItem[] {
  if (locale === 'zh') return zh;
  return en.map((item) => ({ q: t(item.q), a: t(item.a) }));
}

export function getPageFaqs(slug: string, locale: string, t: Text): FaqItem[] {
  if (!isFaqPage(slug)) return [];
  if (slug === 'price') return priceFaqs(locale, t);
  if (slug === 'release-date') return releaseFaqs(locale, t);
  if (slug === 'specs') return specsFaqs(locale, t);
  if (slug === 'size-comparison') return sizeFaqs(locale, t);
  if (slug === 'name') return nameFaqs(locale, t);
  return buyingFaqs(locale, t);
}

function priceFaqs(locale: string, t: Text): FaqItem[] {
  const prices = startingPriceLabels(locale);
  const howMuch = t(
    'The {0} iPhone Duo starts at {1} in Hong Kong, {2} in mainland China, {3} in the US and {4} in the UK. These are official local device prices, not currency conversions or trade-in discounts.',
    [prices.storage, prices.hkd, prices.cny, prices.usd, prices.gbp]
  );
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 多少钱？',
        a: `${prices.storage} 起售价为香港 ${prices.hkd}、中国大陆 ${prices.cny}、美国 ${prices.usd}、英国 ${prices.gbp}。以上为苹果商店当地设备标价，不是汇率换算，也未扣除以旧换新。`,
      },
      {
        q: '港版起步价是多少？',
        a: `256GB 港版起步价为 ${prices.hkd}。预购时间为 10 月 16 日，首批开售为 10 月 23 日。本页香港价格表列出各容量售价。`,
      },
      {
        q: '国行起步价是多少？',
        a: `256GB 国行起步价为 ${prices.cny}。苹果中国大陆商店列出 10 月 16 日北京时间 20:00 预购、10 月 23 日发售，并注明须获得批准。`,
      },
      {
        q: '美国和英国起步价是多少？',
        a: `256GB 美版 ${prices.usd}、英版 ${prices.gbp}（未扣除以旧换新）。各容量对照见本页价格表。`,
      },
      {
        q: '为什么印度的 iPhone Duo 看起来特别贵？',
        a: '本站不编造印度卢比起售价，因为我们核对过的苹果资料里没有官方 INR 标价。印度属于首批市场。搜索结果里偏高的数字，常常混入了美元换算、非官方进口或运营商报价。请以苹果印度商店结账金额为准；本页只发布已核对的港/中/美/英当地价。',
      },
    ],
    [
      { q: 'How much is the iPhone Duo?', a: howMuch },
      { q: 'How much does the iPhone Duo cost?', a: howMuch },
      {
        q: 'What is the Hong Kong starting price?',
        a: t(
          'The 256GB Hong Kong model starts at {0}. Preorders open October 16, with availability from October 23. See the Hong Kong price table on this page.',
          [prices.hkd]
        ),
      },
      {
        q: 'What is the China starting price?',
        a: t(
          'The 256GB mainland China model starts at {0}. Preorders are listed for October 16 at 8 p.m. Beijing time, with October 23 availability subject to approval.',
          [prices.cny]
        ),
      },
      {
        q: 'What is the US and UK starting price?',
        a: t(
          'The 256GB model starts at {0} in the US and {1} in the UK before trade-in. Compare every storage tier in the table on this page.',
          [prices.usd, prices.gbp]
        ),
      },
      {
        q: 'Why is the iPhone Duo so expensive in India?',
        a: t(
          'This guide does not invent an INR sticker price, because Apple’s India list price is not in the sources we checked. India is a first-wave market. Figures that look unusually high often mix converted US dollars, unofficial imports or carrier quotes. Check Apple’s India store for the local checkout total; this page publishes verified Hong Kong, China, US and UK prices.'
        ),
      },
    ]
  );
}

function releaseFaqs(locale: string, t: Text): FaqItem[] {
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 什么时候上市？',
        a: '苹果列出首批市场开售日期为 2026 年 10 月 23 日，另外 28 个市场为 10 月 30 日。中国大陆商店同时注明须获得批准后发售。',
      },
      {
        q: '什么时候可以预购 iPhone Duo？',
        a: '预购于 2026 年 10 月 16 日开启，太平洋夏令时间早上 5 点，即香港与北京时间当天 20:00。下单前请再核对当地苹果商店。',
      },
      {
        q: '什么时候能在店里买到？',
        a: '苹果列出的首批开售日期是 2026 年 10 月 23 日。开售日不等于每一笔订单、每一种配置都能当天送达。',
      },
    ],
    [
      {
        q: 'When does the iPhone Duo come out?',
        a: t(
          'Apple lists October 23, 2026 for first-market availability, with another 28 markets on October 30. Mainland China availability is subject to approval.'
        ),
      },
      {
        q: 'When will the iPhone Duo be available?',
        a: t(
          'Apple lists October 23, 2026 for first-market availability, with another 28 markets on October 30. Mainland China availability is subject to approval.'
        ),
      },
      {
        q: 'When can I pre-order the iPhone Duo?',
        a: t(
          'Preorders open October 16, 2026 at 5 a.m. Pacific (8 p.m. in Hong Kong and Beijing). Check your local Apple store for the exact time.'
        ),
      },
      {
        q: 'When will iPhone Duo be in stores?',
        a: t(
          'Apple lists October 23, 2026 as the first availability date. That is not a delivery guarantee for every order or configuration.'
        ),
      },
    ]
  );
}

function specValue(enLabel: string) {
  const row = specRows.find((item) => item[0] === enLabel);
  return row ? { en: row[2], zh: row[3] } : { en: '', zh: '' };
}

function specsFaqs(locale: string, t: Text): FaqItem[] {
  const wireless = specValue('Wireless charging');
  const sim = specValue('SIM');
  const auth = specValue('Authentication');
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 有 MagSafe 吗？',
        a: `有。苹果列出的无线充电为${wireless.zh}。`,
      },
      {
        q: 'iPhone Duo 有 Face ID 吗？',
        a: `没有。苹果列出的是${auth.zh}。前置相机不能当成 Face ID 的证据。`,
      },
      {
        q: 'iPhone Duo 有折痕吗？',
        a: '书本式折叠屏内屏通常能看到折痕。我们核对过的苹果公开规格没有给出折痕测量值；购买前应到店查看真机。',
      },
      {
        q: 'iPhone Duo 支持无线充电吗？',
        a: `支持。苹果规格列出${wireless.zh}。`,
      },
      {
        q: 'iPhone Duo 有实体 SIM 卡槽吗？',
        a: `没有。苹果列出${sim.zh}。`,
      },
      {
        q: 'iPhone Duo 有 Camera Control 吗？',
        a: '我们核对过的苹果 Duo 公开规格没有列出 Camera Control，本站不拿传闻补这一栏。',
      },
    ],
    [
      {
        q: 'Does iPhone Duo have MagSafe?',
        a: t('Yes. Apple lists {0}.', [wireless.en]),
      },
      {
        q: 'Does iPhone Duo have Face ID?',
        a: t(
          'No. Apple lists Touch ID in the side button. A front camera is not evidence of Face ID.'
        ),
      },
      {
        q: 'Does iPhone Duo have a crease?',
        a: t(
          'Book-style foldables have a visible inner-display crease. Apple’s published specs we checked do not give a crease measurement; inspect a device in person.'
        ),
      },
      {
        q: 'Does iPhone Duo have wireless charging?',
        a: t('Yes. Apple lists {0}.', [wireless.en]),
      },
      {
        q: 'Does iPhone Duo have a physical SIM tray?',
        a: t('No. Apple lists {0}.', [sim.en]),
      },
      {
        q: 'Does iPhone Duo have Camera Control?',
        a: t(
          'Apple’s published Duo specifications we checked do not list Camera Control. We do not fill that gap with rumors.'
        ),
      },
    ]
  );
}

function sizeFaqs(locale: string, t: Text): FaqItem[] {
  const closed = specValue('Closed: H × W × D');
  const open = specValue('Open: H × W × D');
  const weight = specValue('Weight');
  const displays = specValue('Displays');
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 有多大？',
        a: `苹果列出折叠后 ${closed.zh}，展开后 ${open.zh}，重量 ${weight.zh}。屏幕为${displays.zh}。`,
      },
      {
        q: 'iPhone Duo 有多厚？',
        a: `苹果列出折叠后 11.3 毫米、展开后 5.2 毫米。保护壳还会增加厚度。`,
      },
      {
        q: 'iPhone Duo 屏幕多大？',
        a: `苹果列出内屏 7.6 英寸、外屏 5.4 英寸。实际视频画面面积还取决于片源比例，可用本页对比工具查看。`,
      },
    ],
    [
      {
        q: 'How big is the iPhone Duo?',
        a: t('Apple lists {0} closed and {1} open, at {2}. Displays are {3}.', [
          closed.en,
          open.en,
          weight.en,
          displays.en,
        ]),
      },
      {
        q: 'How thick is the iPhone Duo?',
        a: t(
          'Apple lists 11.3mm closed and 5.2mm open. A case adds its own bulk.'
        ),
      },
      {
        q: 'What is the iPhone Duo screen size?',
        a: t(
          'Apple lists a 7.6-inch inner display and a 5.4-inch outer display. Video area depends on aspect ratio; use the comparison tool on this page.'
        ),
      },
    ]
  );
}

function nameFaqs(locale: string, t: Text): FaqItem[] {
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 是什么？',
        a: 'iPhone Duo 是苹果在 2026 年 9 月 9 日新闻稿中公布的首款折叠屏 iPhone 名称。',
      },
      {
        q: 'iPhone 18 Duo 是同一款产品吗？',
        a: '是的。搜索里的 iPhone 18 Duo 通常指同一款已公布产品。苹果官方名称是 iPhone Duo，不是 iPhone 18 Duo。',
      },
      {
        q: '为什么叫 Duo？',
        a: '这个名字对应双屏折叠形态，本身不能说明它是入门款还是 Pro 系列。目前公布的是一个 Duo 机型加不同容量，没有已宣布的 Duo Pro 或 Duo Ultra。',
      },
    ],
    [
      {
        q: 'What is iPhone Duo?',
        a: t(
          'iPhone Duo is the name Apple announced on September 9, 2026 for its first foldable iPhone.'
        ),
      },
      {
        q: 'Is iPhone 18 Duo the same product?',
        a: t(
          'Yes — search terms like iPhone 18 Duo refer to the same announced product, iPhone Duo. Apple’s official name is iPhone Duo, not iPhone 18 Duo.'
        ),
      },
      {
        q: 'Why is it called Duo?',
        a: t(
          'The name describes the two-display, folding design. It does not by itself prove an entry-level or Pro lineup. Apple has announced one Duo model with storage options.'
        ),
      },
    ]
  );
}

function buyingFaqs(locale: string, t: Text): FaqItem[] {
  return items(
    locale,
    t,
    [
      {
        q: 'iPhone Duo 能同时替代 iPhone 和 iPad 吗？',
        a: '对许多人来说它可以当主力手机，也支持分屏同时使用两个 App，但系统仍是 iOS。Apple Pencil（USB-C）要到 2026 年晚些时候才支持，不要默认首发就能接替全部 iPad 工作流。',
      },
      {
        q: 'iPhone Duo 和三星 Fold 怎么选？',
        a: '两者是不同平台。Duo 是苹果首款折叠屏 iPhone，使用 iOS、仅 eSIM，生物识别为侧边 Touch ID。和 Galaxy Fold 比什么更合适，取决于你用的应用和服务，也需要真机上手。本站是独立指南，不评选胜负。',
      },
      {
        q: 'iPhone Duo 和 iPhone 18 Pro Max 怎么比？',
        a: 'Duo 是折叠屏，内屏 7.6 英寸、外屏 5.4 英寸；iPhone 18 Pro Max 是常规旗舰直屏。屏幕面积和机身尺寸请看尺寸对比页，不要只用一个“更好”的结论。',
      },
      {
        q: 'iPhone Duo 的保护壳怎么用？',
        a: '保护壳需要让开铰链和两块屏幕。兼容壳在发布后仍在陆续公布；请确认 MagSafe 开孔，并记住折叠后厚度在装壳前是 11.3 毫米。本站不销售保护壳，也不列出未经确认的产品。',
      },
    ],
    [
      {
        q: 'Does iPhone Duo replace iPad and iPhone?',
        a: t(
          'It can replace a phone for many people, and Split View helps with two apps at once, but it still runs iOS. Apple Pencil (USB-C) support arrives later in 2026, so do not assume a full iPad workflow at launch.'
        ),
      },
      {
        q: 'iPhone Duo vs Samsung Fold',
        a: t(
          'They are different platforms. Duo is Apple’s first foldable iPhone with iOS, eSIM-only connectivity and Touch ID. A Galaxy Fold comparison depends on apps, services and hands-on use; this independent guide does not publish a winner.'
        ),
      },
      {
        q: 'iPhone Duo vs iPhone 18 Pro Max',
        a: t(
          'Duo is a foldable with 7.6″ inner and 5.4″ outer displays; iPhone 18 Pro Max is a conventional flagship. Compare video area and body size on our size-comparison page rather than ranking a single “better” phone.'
        ),
      },
      {
        q: 'How do cases work for iPhone Duo?',
        a: t(
          'A Duo case has to clear the hinge and both displays. Compatible cases were still being announced after launch coverage; check MagSafe cutouts and closed thickness (11.3mm before a case). This site does not sell cases and does not list unconfirmed products.'
        ),
      },
    ]
  );
}

export function getExperienceFaqs(locale: string, t: Text): FaqItem[] {
  return items(
    locale,
    t,
    [
      {
        q: '如何使用本站的 iPhone Duo 3D 模拟器？',
        a: '先在 3D 导览里拖动折叠、选择姿态并旋转机身。上传照片或视频可以制作影片，也可以打开手机模拟器试用示例应用。无需注册。',
      },
      {
        q: '这是真实的 iOS 模拟器吗？',
        a: '不是。Duo Studio 是独立的浏览器演示，不能运行真实 iOS，不能登录 Apple ID，也不能安装 App Store 应用。',
      },
      {
        q: '能在这个 3D 演示里安装 App Store 应用吗？',
        a: '不能。相册、备忘录、计算器等是本站重建的示例应用，不是 App Store，也不会在你的真机上安装软件。',
      },
    ],
    [
      {
        q: 'How do I use the iPhone Duo 3D simulator on this site?',
        a: t(
          'Explore the 3D tour by folding, choosing a pose and rotating the phone. Upload a photo or video to make a film, or open the phone simulator to try sample apps. No account is required.'
        ),
      },
      {
        q: 'Is this a real iOS simulator?',
        a: t(
          'No. Duo Studio is an independent browser demo. It cannot run real iOS, cannot sign in to Apple ID, and cannot install App Store apps.'
        ),
      },
      {
        q: 'Can I install App Store apps in this 3D simulator?',
        a: t(
          'No. Sample apps such as Photos, Notes and Calculator are reconstructions on this site. They are not the App Store and they do not install software on your phone.'
        ),
      },
    ]
  );
}

export function getExperienceHowTo(locale: string, t: Text) {
  if (locale === 'zh') {
    return {
      name: '如何使用 iPhone Duo 3D 模拟器与互动演示',
      description:
        '在 Duo Studio 中查看 3D 姿态、制作影片，并试用本站重建的手机模拟器。',
      steps: [
        {
          name: '浏览 3D 导览',
          text: '调整折叠、选择姿态并旋转机身，查看七种视图。',
        },
        {
          name: '制作 3D 影片',
          text: '添加自己的照片或视频，调整屏幕裁切，预览后导出。',
        },
        {
          name: '试用手机模拟器',
          text: '打开手机模拟器，使用相册、备忘录、计算器等重建应用。这不是真实 iOS。',
        },
      ],
    };
  }
  return {
    name: t('How to use the iPhone Duo 3D simulator and demo'),
    description: t(
      'Explore iPhone Duo in Duo Studio: seven 3D views, a film tool, and a reconstructed phone simulator.'
    ),
    steps: [
      {
        name: t('Explore the 3D tour'),
        text: t(
          'Adjust the fold, choose a pose and rotate the phone to inspect seven views.'
        ),
      },
      {
        name: t('Make a 3D film'),
        text: t(
          'Add your photo or video, adjust the screen crop, preview and export.'
        ),
      },
      {
        name: t('Try the phone simulator'),
        text: t(
          'Switch to the phone simulator to use reconstructed apps such as Photos, Notes and Calculator. This is not real iOS.'
        ),
      },
    ],
  };
}
