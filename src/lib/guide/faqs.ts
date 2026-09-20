import { dimensionLine, howMuchAnswer, regionalStartingAnswer } from './format';
import { product } from './product';
import { howToJsonLd, webApplicationJsonLd } from './schema';
import { absoluteUrl, type Language } from './site';

export interface FaqItem {
  question: string;
  answer: string;
}

export const experienceHowToSteps = {
  en: [
    {
      name: 'Set the fold',
      text: 'Use the fold control to close the phone, hold it half-open, or open it flat. The two panels follow Apple’s published open and closed proportions.',
    },
    {
      name: 'Rotate the model',
      text: 'Drag the stage or use the rotate control to see the front, hinge edge and a desk-like view of the folded shape.',
    },
    {
      name: 'Read the limits',
      text: 'This is a form-factor demo in the browser. It is not real iOS and cannot install App Store apps. Grip, heat and real software still need a physical device.',
    },
  ],
  zh: [
    {
      name: '调整开合',
      text: '用开合控件把手机合上、停在半开位置，或完全展开。两块面板的比例依据苹果公布的折叠与展开尺寸。',
    },
    {
      name: '旋转模型',
      text: '拖动演示台或使用旋转控件，从正面、铰链侧面和接近桌面的视角查看折叠形态。',
    },
    {
      name: '看清能力边界',
      text: '这是浏览器里的形态演示，不是真正的 iOS，也不能安装 App Store 应用。握持、发热和真实软件表现仍需实物设备。',
    },
  ],
};

function enFaqs(): Record<string, FaqItem[]> {
  const howMuch = howMuchAnswer('en');
  const regional = regionalStartingAnswer('en');
  const dims = dimensionLine('en');
  const { innerIn, outerIn } = product.dimensions;
  return {
    home: [
      {
        question: 'What is Apple’s first foldable iPhone called?',
        answer:
          'Apple’s September 9 press release confirms the name iPhone Duo for its first foldable iPhone. Search terms such as iPhone 18 Duo refer to the same announced product, not a second model.',
      },
      {
        question: 'Is the iPhone Duo price confirmed?',
        answer: howMuch,
      },
      {
        question: 'Does announced mean available to buy?',
        answer:
          'Preorders open October 16, with availability from October 23 in the first launch markets. Another 28 markets follow on October 30. Mainland China is in the first wave; availability there is still subject to local store conditions.',
      },
      {
        question: 'Can it replace a phone and a tablet?',
        answer:
          'Split View is supported, but this is still iOS. Apple Pencil (USB-C) support arrives later this year, so do not assume your iPad workflow is available at launch.',
      },
    ],
    price: [
      {
        question: 'How much is the iPhone Duo?',
        answer: howMuch,
      },
      {
        question: 'Why is the iPhone Duo so expensive in India?',
        answer:
          'Apple lists India among first-wave iPhone Duo markets, with the same October 16 preorder and October 23 availability window as other launch countries. This guide does not publish an India rupee figure because we have not independently retrieved a stable Apple India store list in the same check as the US, UK, Hong Kong and mainland China tables. Listings that look expensive in India often mix unofficial imports, local taxes and duties, or carrier plans with Apple’s own local store price. Compare the official Apple India checkout for the same storage tier; do not treat a USD-to-INR conversion as the local price.',
      },
      {
        question: 'What is the US, UK, Hong Kong and China starting price?',
        answer: regional,
      },
    ],
    experience: [
      {
        question:
          'How do I use the iPhone Duo 3D simulator and demo on this site?',
        answer: experienceHowToSteps.en.map((s) => s.text).join(' '),
      },
      {
        question: 'Is this a real iOS simulator?',
        answer:
          'No. This is an independent form-factor demo. It cannot run actual iOS, open the App Store or install apps. Use it to understand folding, size and screen proportion; a physical device is still required for real software, cameras and grip.',
      },
    ],
    'release-date': [
      {
        question: 'When does the iPhone Duo come out?',
        answer:
          'Apple lists October 23, 2026 as first-market availability. Preorders open October 16, 2026 at 5 a.m. PDT (12:00 UTC). Another 28 markets follow on October 30. The first availability date is not a delivery guarantee for every order.',
      },
      {
        question: 'When can I pre-order the iPhone Duo?',
        answer:
          'Preorders open October 16, 2026 at 5 a.m. Pacific Daylight Time — 12:00 UTC, 1 p.m. in London and 8 p.m. in Hong Kong and Beijing. Use the local Apple store for the time that applies to you.',
      },
      {
        question: 'When will iPhone Duo be in stores?',
        answer:
          'Apple’s first launch markets list availability from October 23, 2026. In-store stock still depends on configuration and the seller. This site does not have a live inventory feed.',
      },
    ],
    specs: [
      {
        question: 'Does iPhone Duo have MagSafe?',
        answer:
          'Yes. Apple’s published specifications list MagSafe / Qi2 wireless charging up to 25W. That is a manufacturer rating, not a measurement made by this site.',
      },
      {
        question: 'Does iPhone Duo have Face ID?',
        answer:
          'No. Apple lists Touch ID in the side button. A front camera is not evidence of Face ID; the camera and authentication specifications must be read separately.',
      },
      {
        question: 'Does iPhone Duo have a crease?',
        answer:
          'Apple’s public specs do not include a crease measurement or a hinge-life rating. A foldable display typically has a visible crease at the fold; how noticeable it is in daily use is unconfirmed here because we have not tested a retail Duo.',
      },
      {
        question:
          'Does it have wireless charging, Camera Control or a physical SIM?',
        answer:
          'Wireless charging: yes — MagSafe / Qi2 up to 25W. Physical SIM: no — Apple lists eSIM only, with no physical SIM tray. Camera Control: Apple’s published Duo specification table used on this site does not mention Camera Control, so we do not claim that Duo has or lacks it.',
      },
    ],
    name: [
      {
        question: 'What is iPhone Duo?',
        answer: `iPhone Duo is the name Apple announced on September 9, 2026 for its first foldable iPhone. It folds shut onto a ${outerIn}″ outer display and opens to a ${innerIn}″ inner workspace. This site is an independent guide, not an Apple store.`,
      },
      {
        question: 'Is iPhone 18 Duo the same product? Why is it called Duo?',
        answer:
          'Yes — “iPhone 18 Duo” is a common search label for the same announced phone. Apple’s official name is iPhone Duo, not iPhone 18 Duo. Duo describes the two-display, folding form; the sources checked here show one named Duo model with storage options, not a separate Duo and 18 Duo lineup. Pre-launch Fold and Ultra names are historical search terms, not additional announced models.',
      },
    ],
    'buying-guide': [
      {
        question: 'Does iPhone Duo replace iPad and iPhone?',
        answer:
          'It can cover some phone-plus-tablet tasks because it opens into a wider iOS workspace with Split View, but it is still iPhone software. Apple Pencil (USB-C) support is scheduled for later in 2026, so handwriting and many iPad workflows are not a day-one substitute. Treat it as a foldable iPhone, not as an iPad replacement, until you have tried your own apps.',
      },
      {
        question: 'iPhone Duo vs Samsung Fold / vs iPhone 18 Pro Max',
        answer:
          'They are different products. Duo is Apple’s foldable iPhone running iOS, with a 7.6″ inner and 5.4″ outer display. Samsung Fold models run Android with a different app model and their own price lists. iPhone 18 Pro Max is a conventional non-folding iPhone announced alongside Duo, not another name for Duo. We do not publish a winner score or fabricated ratings. Compare the software you already use, closed-phone size, and official local prices.',
      },
    ],
    'size-comparison': [
      {
        question: 'How big is iPhone Duo? What are the dimensions?',
        answer: `Apple lists ${dims} These are body dimensions; a case adds bulk. A larger diagonal does not tell you how a given video or document will look, because unused screen remains when the content shape differs from the display.`,
      },
      {
        question: 'How thick is iPhone Duo?',
        answer:
          'Apple lists 11.3mm when closed and 5.2mm when open. Thickness is separate from screen size. We have not independently measured a retail unit.',
      },
    ],
  };
}

function zhFaqs(): Record<string, FaqItem[]> {
  const howMuch = howMuchAnswer('zh');
  const regional = regionalStartingAnswer('zh');
  const dims = dimensionLine('zh');
  const { innerIn, outerIn } = product.dimensions;
  return {
    home: [
      {
        question: '苹果首款折叠屏叫什么？',
        answer:
          '苹果在 9 月 9 日新闻稿中正式公布了 iPhone Duo，定位为首款折叠屏 iPhone。搜索里的 iPhone 18 Duo 指的是同一款已公布产品，不是第二个型号。',
      },
      {
        question: 'iPhone Duo 的售价确定了吗？',
        answer: howMuch,
      },
      {
        question: '发布了就能立刻购买吗？',
        answer:
          'iPhone Duo 于 10 月 16 日开启预购，10 月 23 日在首批市场开售。其他 28 个市场在 10 月 30 日开售。中国大陆属于首批市场，但仍以当地商店条件为准。',
      },
      {
        question: '它能替代手机和平板吗？',
        answer:
          '支持 Split View 分屏，但仍运行 iOS。Apple Pencil（USB-C）支持要到今年稍后推出；不要默认首发即可替代现有 iPad 工作流。',
      },
    ],
    price: [
      {
        question: 'iPhone Duo 卖多少钱？',
        answer: howMuch,
      },
      {
        question: '为什么印度的 iPhone Duo 看起来特别贵？',
        answer:
          '苹果把印度列入首批市场，预购与开售窗口与其他首发国家相同（10 月 16 日预购、10 月 23 日开售）。本站没有刊登印度卢比售价，因为本次未能像美、英、港、国行那样独立读取到稳定的苹果印度商店价目。搜索里偏高的印度报价，常常混入非官方进口、本地税负或运营商套餐，不能与苹果当地标价直接对比。请以苹果印度商店同一容量的结账页为准，不要把美元售价按汇率换算当成当地价格。',
      },
      {
        question: '美版、英版、港版和国行起售价分别是多少？',
        answer: regional,
      },
    ],
    experience: [
      {
        question: '本站的 iPhone Duo 3D 模拟器怎么用？',
        answer: experienceHowToSteps.zh.map((s) => s.text).join(' '),
      },
      {
        question: '这是真正的 iOS 模拟器吗？',
        answer:
          '不是。这是独立的形态演示，不能运行真正的 iOS，也不能打开 App Store 或安装应用。它只适合了解折叠、尺寸和屏幕比例；真实软件、相机和握持仍需实物设备。',
      },
    ],
    'release-date': [
      {
        question: 'iPhone Duo 什么时候上市？',
        answer:
          '苹果列出的首批开售日期是 2026 年 10 月 23 日。预购于 2026 年 10 月 16 日太平洋夏令时间上午 5 点（世界标准时间 12:00）开始。另有 28 个市场在 10 月 30 日开售。首发日不等于每一笔订单都能当天送达。',
      },
      {
        question: 'iPhone Duo 什么时候能预购？',
        answer:
          '预购于 2026 年 10 月 16 日太平洋夏令时间上午 5 点开始，对应世界标准时间 12:00、伦敦 13:00、香港与北京 20:00。请以当地苹果商店显示的时间为准。',
      },
      {
        question: '什么时候能在店里买到？',
        answer:
          '首批市场的开售日期是 2026 年 10 月 23 日。店内是否有货仍取决于配置和销售渠道。本站没有实时库存。',
      },
    ],
    specs: [
      {
        question: 'iPhone Duo 有 MagSafe 吗？',
        answer:
          '有。苹果公布的规格写明 MagSafe / Qi2 无线充电最高 25W。这是厂商标称值，不是本站实测。',
      },
      {
        question: 'iPhone Duo 有 Face ID 吗？',
        answer:
          '没有。苹果列出的是侧边按钮内的 Touch ID。前置摄像头不等于 Face ID，相机与生物识别参数需要分开阅读。',
      },
      {
        question: 'iPhone Duo 有折痕吗？',
        answer:
          '苹果公开规格没有给出折痕测量或铰链寿命数据。折叠屏通常会在折处看到折痕；日常有多明显，本站尚未实测零售设备，不能下结论。',
      },
      {
        question: '有无线充电、Camera Control 或实体 SIM 吗？',
        answer:
          '无线充电：有，MagSafe / Qi2 最高 25W。实体 SIM：无，苹果写明仅 eSIM、没有实体卡槽。Camera Control：本站使用的苹果 Duo 规格表没有提到 Camera Control，因此不声称它有或没有该功能。',
      },
    ],
    name: [
      {
        question: 'iPhone Duo 是什么？',
        answer: `iPhone Duo 是苹果在 2026 年 9 月 9 日公布的首款折叠屏 iPhone 名称。合上使用 ${outerIn} 英寸外屏，展开后是 ${innerIn} 英寸内部工作区。本站是独立指南，不是苹果商店。`,
      },
      {
        question: 'iPhone 18 Duo 是同一款产品吗？为什么叫 Duo？',
        answer:
          '是同一款已公布产品。“iPhone 18 Duo”是常见搜索叫法，苹果官方名称是 iPhone Duo，不是 iPhone 18 Duo。Duo 描述的是双屏折叠形态；本次核查资料只有一款名为 Duo 的产品及不同存储版本，没有单独的 Duo 与 18 Duo 两条产品线。发布前的 Fold、Ultra 称呼只适合查找历史报道，不是额外已公布型号。',
      },
    ],
    'buying-guide': [
      {
        question: 'iPhone Duo 能替代 iPhone 和 iPad 吗？',
        answer:
          '展开后有更大的 iOS 工作区，并支持 Split View，可以覆盖一部分“手机加平板”任务，但系统仍是 iPhone。Apple Pencil（USB-C）支持安排在 2026 年稍后，手写和许多 iPad 工作流不能当作首日替代。在试用自己的应用之前，应把它当作折叠 iPhone，而不是 iPad 替代品。',
      },
      {
        question: 'iPhone Duo 对比三星 Fold / iPhone 18 Pro Max',
        answer:
          '它们是不同产品。Duo 是运行 iOS 的苹果折叠屏，内屏 7.6 英寸、外屏 5.4 英寸。三星 Fold 运行 Android，应用模型和价格表都不同。iPhone 18 Pro Max 是同期发布的直板 iPhone，不是 Duo 的另一个名字。本站不编造评分或胜负结论。请比较你已在用的软件、合上后的尺寸，以及当地官方售价。',
      },
    ],
    'size-comparison': [
      {
        question: 'iPhone Duo 有多大？尺寸是多少？',
        answer: `苹果公布的机身尺寸为${dims}这些是机身数据，保护壳还会增加体积。屏幕对角线不能单独说明某段视频或文档会显示多大，因为画面比例与屏幕不同时会留下未使用区域。`,
      },
      {
        question: 'iPhone Duo 有多厚？',
        answer:
          '苹果列出折叠后 11.3 毫米、展开后 5.2 毫米。厚度与屏幕尺寸是两回事。本站尚未独立测量零售机。',
      },
    ],
  };
}

export function faqsFor(slug: string, locale: Language): FaqItem[] {
  const table = locale === 'zh' ? zhFaqs() : enFaqs();
  return table[slug] ?? [];
}

export function experienceHowToSchema(locale: Language) {
  const steps = experienceHowToSteps[locale];
  return howToJsonLd(
    locale === 'zh'
      ? '如何使用本站 iPhone Duo 3D 模拟器'
      : 'How to use the iPhone Duo 3D simulator on this site',
    locale === 'zh'
      ? '在浏览器中开合、旋转 iPhone Duo 形态演示，并了解它不是真正的 iOS。'
      : 'Fold and rotate the on-site iPhone Duo form-factor demo, and understand that it is not real iOS.',
    steps
  );
}

export function experienceAppSchema(locale: Language) {
  return webApplicationJsonLd(
    locale,
    absoluteUrl(locale, '/experience'),
    locale === 'zh'
      ? '独立的 iPhone Duo 3D 形态演示。可在浏览器中开合与旋转，但不能运行 iOS 或安装 App Store 应用。'
      : 'An independent iPhone Duo 3D form-factor demo. Fold and rotate it in the browser; it cannot run iOS or install App Store apps.'
  );
}
