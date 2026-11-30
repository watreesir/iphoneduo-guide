import { languageInfo } from '@/lib/guide/locales/config';
import { localizeData } from '@/lib/guide/locales/text';

import { getText } from '@/lib/guide/locales/server';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { EventVideo } from './event-video';
import { product, sources } from '@/lib/guide/product';
import { Plus } from 'lucide-react';
import { copy } from '@/lib/guide/copy';
import { localPath, type Language } from '@/lib/guide/site';
const topics = {
  en: [
    [
      'price',
      'The price question.',
      'Hong Kong, China, US and UK prices, by storage capacity.',
    ],
    [
      'release-date',
      'When can you get one?',
      'Apple Store estimates checked November 30, 2026. US ZIP 10001: Dec 31, 2026 – Jan 11, 2027 for free standard delivery on unlocked Star White 256GB and 1TB. UK postcode SW1A 1AA: 5 Jan 2027 – 12 Jan 2027 for free express delivery on Star White 256GB. In the November 30 Shanghai-time snapshot for US ZIP 10001, only Apple Fifth Avenue showed “Available Today” for Star White 256GB (still the evening of November 29 in New York, EST). The 1TB model at the same ZIP code and Star White 256GB at UK postcode SW1A 1AA showed no pickup at their 12 nearest stores. Recheck your configuration and postcode on Apple’s store before ordering, as estimates can change.',
    ],
    [
      'specs',
      'Inside the fold.',
      'Displays, cameras, battery ratings and the A20 Pro chip.',
    ],
    [
      'buying-guide',
      'Is it your next iPhone?',
      'Think about your everyday use before making the leap.',
    ],
  ],
  zh: [
    [
      'price',
      '价格，先说清楚。',
      '按容量查看国行、香港、美国与英国的官方售价。',
    ],
    [
      'release-date',
      '什么时候能买到？',
      '2026 年 11 月 30 日 Apple 商店交期快照。美国邮编 10001 的星白色无锁版 256GB 和 1TB 免费标准配送预计为 2026 年 12 月 31 日至 2027 年 1 月 11 日。英国邮编 SW1A 1AA 的星白色 256GB 免费快递预计为 2027 年 1 月 5 日至 1 月 12 日。北京时间 11 月 30 日的快照中，美国邮编 10001 的星白色 256GB 只有 Apple Fifth Avenue 显示“Available Today”（当时纽约当地仍是 11 月 29 日晚间，EST）。同邮编的 1TB 与英国 SW1A 1AA 的星白色 256GB 各自附近 12 家门店均不可取。交期与取货可能变化，下单前请按所选配置和邮编在 Apple 商店重新确认。',
    ],
    [
      'specs',
      '展开之后，有什么？',
      '查看屏幕、相机、苹果标称续航与 A20 Pro 参数。',
    ],
    [
      'buying-guide',
      '它适合成为你的下一台吗？',
      '从日常使用出发，判断是否值得换一部折叠屏。',
    ],
  ],
};

// Delivery estimates live only on /stock (English). Other languages keep
// their own translated snapshot until /stock is translated.
const enReleaseTopic =
  'Preorders opened October 16 and iPhone Duo went on sale October 23. Regional dates and the launch timeline.';
const enAvailabilityAnswer = (
  <>
    Preorders opened October 16 and sold out quickly. iPhone Duo launched
    October 23, and first-wave preorders were delivered. Another 28 markets
    followed on October 30. Get Ready opened October 12 as store setup, not an
    earlier sale. Delivery estimates and store pickup change every few days; see{' '}
    <Link href="/stock">current delivery times</Link>.
  </>
);

const topicImages = [
  {
    src: '/guide/iphone-duo-colors.webp',
    width: 900,
    height: 506,
    en: 'iPhone Duo in star white and night sky, shown from front and back',
    zh: '星白色与夜空色 iPhone Duo 的正面和背面',
  },
  {
    src: '/guide/apple-delivery.webp',
    width: 520,
    height: 580,
    en: 'Apple shopping bag with its woven handles',
    zh: '带有编织提手的 Apple 购物袋',
  },
  {
    src: '/guide/iphone-duo-hinge.webp',
    width: 900,
    height: 610,
    en: 'Close-up of the iPhone Duo hinge, titanium frame and cameras',
    zh: 'iPhone Duo 铰链、钛金属边框与相机细节',
  },
  {
    src: '/guide/iphone-duo-in-hand.webp',
    width: 900,
    height: 596,
    en: 'Hands holding an unfolded iPhone Duo with apps and widgets on screen',
    zh: '双手握持展开的 iPhone Duo，屏幕显示应用和小组件',
  },
];

export function Home({ locale }: { locale: Language }) {
  const t = getText(locale);

  const c = localizeData(t, copy[locale === 'zh' ? 'zh' : 'en']);
  const zh = locale === 'zh';
  const startingPrice = product.prices[0];
  const href = (p: string) => localPath(locale, p);
  const en = locale === 'en';
  const faqs: [string, ReactNode, string][] = zh
    ? [
        [
          '苹果首款折叠屏叫什么？',
          '苹果在 9 月 9 日新闻稿中正式公布了 iPhone Duo，定位为首款折叠屏 iPhone。',
          '/name',
        ],
        [
          'iPhone Duo 的售价确定了吗？',
          `已经公布。256GB 国行起售价为 ${startingPrice.cny.toLocaleString('zh-CN')} 元人民币，香港为 ${startingPrice.hkd.toLocaleString('zh-CN')} 港元。价格页列出四个地区的各容量标价与官方入口。`,
          '/price',
        ],
        [
          '发布了就能立刻买到吗？',
          '预购已于 10 月 16 日开始，并很快售罄。iPhone Duo 已于 10 月 23 日上市，首批预购订单已经送达。另有 28 个市场已于 10 月 30 日开售。10 月 12 日开放的 Get Ready 是预购设置，不是提前开售。2026 年 11 月 30 日 Apple 商店交期快照。美国邮编 10001 的星白色无锁版 256GB 和 1TB 免费标准配送预计为 2026 年 12 月 31 日至 2027 年 1 月 11 日。英国邮编 SW1A 1AA 的星白色 256GB 免费快递预计为 2027 年 1 月 5 日至 1 月 12 日。北京时间 11 月 30 日的快照中，美国邮编 10001 的星白色 256GB 只有 Apple Fifth Avenue 显示“Available Today”（当时纽约当地仍是 11 月 29 日晚间，EST）。同邮编的 1TB 与英国 SW1A 1AA 的星白色 256GB 各自附近 12 家门店均不可取。交期与取货可能变化，下单前请按所选配置和邮编在 Apple 商店重新确认。',
          '/release-date',
        ],
        [
          '它能替代手机和平板吗？',
          '支持 Split View 分屏，但仍运行 iOS。Apple 已于 2026 年 10 月 26 日发布 iOS 27.2。MacRumors 引述的 iPhone Duo 发布说明原文是：“iPhone Duo gets support for Apple Pencil, as well as Edge Light to illuminate your face during video calls.”。Apple 只写了 “Apple Pencil”，没有写型号；Edge Light 用于在视频通话中照亮面部。分析师 Max Weinbach 在 10 月 19 日候选发布版上的上手测试发现，USB-C 款可以在内屏和外屏上使用；这不是苹果的正式宣布，也不能确认 Apple Pencil Pro。首发随附的 iOS 不包含这项支持。请在“设置 > 通用 > 软件更新”中安装 iOS 27.2，再判断它能否替代现有 iPad 工作流。现有 App 可以在 Duo 上运行。Apple 说明，用 iOS 26 SDK 或更早版本构建的应用，在展开后会显示在内屏中央，窗口周围留有空白；用 iOS 27 SDK 构建的会铺满内屏的大部分；用 iOS 27.1 SDK 或更新版本构建的才会延伸到整个内屏。某个日常 App 在开售时是否已为铺满内屏而重新构建，取决于各自的开发者。在 App Store 可以查看 “Made for iPhone Duo” 标签，Apple 说明该标签用于以 iOS 27.1 SDK 或更新版本构建、并为 Duo 优化的 App。Apple 的 Greg Joswiak 于 11 月 16 日表示，已有超过 20 万款 App 为 iPhone Duo 优化，较一周多前翻倍。统计包含已适配的现有 App，Microsoft Word 已完成优化。',
          '/buying-guide',
        ],
      ]
    : [
        [
          t('What is Apple’s first foldable iPhone called?'),
          t(
            'Apple’s September 9 press release confirms the name iPhone Duo for its first foldable iPhone.'
          ),
          '/name',
        ],
        [
          t('Is the iPhone Duo price confirmed?'),
          t(
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Dollar currency symbol followed by our numbered translation placeholder.
            'Yes. The 256GB model starts at HK${0} in Hong Kong and RMB {1} in mainland China. Compare all storage tiers across four regions on our price page.',
            [
              startingPrice.hkd.toLocaleString(
                locale === 'en' ? 'en-US' : languageInfo[locale].format
              ),
              startingPrice.cny.toLocaleString(
                locale === 'en' ? 'en-US' : languageInfo[locale].format
              ),
            ]
          ),
          '/price',
        ],
        [
          t('Does announced mean available to buy?'),
          en
            ? enAvailabilityAnswer
            : t(
                'Preorders opened October 16 and sold out quickly. iPhone Duo launched October 23, and first-wave preorders were delivered. Another 28 markets followed on October 30. Get Ready opened October 12 as store setup, not an earlier sale. Apple Store estimates checked November 30, 2026. US ZIP 10001: Dec 31, 2026 – Jan 11, 2027 for free standard delivery on unlocked Star White 256GB and 1TB. UK postcode SW1A 1AA: 5 Jan 2027 – 12 Jan 2027 for free express delivery on Star White 256GB. In the November 30 Shanghai-time snapshot for US ZIP 10001, only Apple Fifth Avenue showed “Available Today” for Star White 256GB (still the evening of November 29 in New York, EST). The 1TB model at the same ZIP code and Star White 256GB at UK postcode SW1A 1AA showed no pickup at their 12 nearest stores. Recheck your configuration and postcode on Apple’s store before ordering, as estimates can change.'
              ),
          '/release-date',
        ],
        [
          t('Can it replace a phone and a tablet?'),
          t(
            'Split View is supported, but this is still iOS. Apple released iOS 27.2 on October 26, 2026. MacRumors quotes Apple’s iPhone Duo release notes: “iPhone Duo gets support for Apple Pencil, as well as Edge Light to illuminate your face during video calls.” Apple writes “Apple Pencil” and does not name a model. Hands-on testing by analyst Max Weinbach on the October 19 release candidate found that the USB-C model works on both the inner and outer displays; that testing is not an Apple announcement and does not confirm Apple Pencil Pro. The launch version of iOS did not include Pencil support. Install iOS 27.2 in Settings > General > Software Update before treating an iPad handwriting workflow as available. Existing apps run on Duo. Apple says a build made with the iOS 26 SDK or earlier appears in the center of the open display with empty space around the window, a build with the iOS 27 SDK fills most of the inner display, and the iOS 27.1 SDK or later extends an app across the full display. Whether a given everyday app is rebuilt for that full display at launch depends on each developer. In the App Store, look for the “Made for iPhone Duo” label, which Apple says is for apps built with the iOS 27.1 SDK or later and optimized for Duo. On November 16, Apple’s Greg Joswiak said that more than 200,000 apps were optimized for iPhone Duo, roughly double the count just over a week earlier. The count includes adapted existing apps, and Microsoft Word is already optimized.'
          ),
          '/buying-guide',
        ],
      ];
  return (
    <main id="main" className="home-main">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p className="hero-subtitle">{c.subtitle}</p>
          <p className="hero-intro">{c.intro}</p>
          <div className="hero-actions">
            <Link
              className="hero-experience-link"
              href={href('/experience')}
              prefetch={false}
              data-testid="experience-enter"
            >
              {zh ? '亲手体验 iPhone Duo' : t('Try iPhone Duo')}
            </Link>
            <Link className="text-link hero-link" href={href('/name')}>
              {c.explore}
            </Link>
          </div>
          <p className="hero-experience-note">
            {zh ? '展开，换上你的照片。' : t('Open it. Make it yours.')}
          </p>
          {!zh && locale === 'en' && (
            <p className="hero-experience-note">
              Looking for an <Link href="/emulator">iPhone Duo emulator</Link>?
            </p>
          )}
        </div>
        <figure className="hero-figure">
          <img
            src="/guide/iphone-duo-official.jpg"
            alt={
              zh
                ? '苹果官方图片：手持展开与折叠后的 iPhone Duo'
                : t('Apple press photo of iPhone Duo held open and closed')
            }
            width="980"
            height="551"
            fetchPriority="high"
          />
          <figcaption>
            <a href={sources.announcement}>{c.illustration}</a>
          </figcaption>
        </figure>
      </section>
      <div className="fact-strip">
        {c.facts.map((label, i) => (
          <Link
            href={href(
              [
                '/price',
                '/release-date',
                en ? '/stock' : '/release-date',
                '/specs',
              ][i]
            )}
            key={label}
          >
            <span>{label}</span>
            <strong>{en && i === 2 ? 'Check stock' : c.factValues[i]}</strong>
          </Link>
        ))}
      </div>
      {en ? (
        <p className="fact-note">
          Delivery estimates change every few days. Ordering now?{' '}
          <Link href="/stock">Stock & delivery times</Link>
        </p>
      ) : (
        <p className="fact-note">
          <a href={href('/release-date')}>{c.note}</a>
        </p>
      )}
      <p className="fact-note">
        {zh ? '按地区查价格：' : t('Find your regional price: ')}
        <Link href={href('/price#hong-kong')}>
          {zh ? '香港价格' : t('Hong Kong prices')}
        </Link>
        {' · '}
        <Link href={href('/price#china')}>
          {zh ? '国行价格' : t('China prices')}
        </Link>
        {' · '}
        <Link href={href('/price#compare')}>
          {zh ? '各地对比' : t('Compare regions')}
        </Link>
      </p>
      {!zh && locale === 'en' && (
        <p className="fact-note">
          Price details:{' '}
          <Link href="/price/hong-kong">iPhone Duo Hong Kong price</Link>
          {' · '}
          <Link href="/price/china-price">iPhone Duo China price</Link>
        </p>
      )}
      <EventVideo locale={locale} />
      <section className="essentials-section" aria-labelledby="essentials">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{zh ? '从这里开始' : t('THE GUIDE')}</p>
            <h2 id="essentials">{c.essentials}</h2>
          </div>
          <p>{c.essentialsText}</p>
        </div>
        <div className="topic-grid">
          {localizeData(t, topics[zh ? 'zh' : 'en']).map(
            ([slug, title, desc], i) => (
              <Link
                className={`topic topic-${i}`}
                href={href(`/${slug}`)}
                key={slug}
              >
                <div className="topic-image">
                  <img
                    src={topicImages[i].src}
                    alt={zh ? topicImages[i].zh : t(topicImages[i].en)}
                    width={topicImages[i].width}
                    height={topicImages[i].height}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="topic-top">
                  <span className="topic-number">0{i + 1}</span>
                </div>
                <div className="topic-content">
                  <h3>{title}</h3>
                  <p>{en && slug === 'release-date' ? enReleaseTopic : desc}</p>
                </div>
              </Link>
            )
          )}
        </div>
        <p className="image-credit">
          {zh ? '图片：' : t('Images: ')}
          <a href="https://www.apple.com/iphone-duo/">Apple</a>
        </p>
      </section>
      <section className="news-feature">
        <figure className="news-photo">
          <Link href={href('/news/iphone-duo-preorders-sold-out')}>
            <img
              src="/guide/iphone-duo-launch.webp"
              alt={
                zh
                  ? 'iPhone Duo 展示展开、折叠和双面拍照的不同形态'
                  : t(
                      'iPhone Duo shown open, folded and using both sides for photos'
                    )
              }
              width="1200"
              height="654"
              loading="lazy"
              decoding="async"
            />
          </Link>
          <figcaption className="image-credit">
            <a href="https://www.apple.com/iphone-duo/">
              {zh ? 'iPhone Duo · 图片：Apple' : t('iPhone Duo · Image: Apple')}
            </a>
          </figcaption>
        </figure>
        <div className="news-feature-copy">
          <p className="eyebrow">{c.article} · 10.16.2026</p>
          <h2>
            {zh
              ? '10 月 16 日历史快照：预购售罄。\n当时美国新订单预计 1 月下旬送达。'
              : t(
                  'October 16 snapshot: preorders sold out.\nNew US orders showed late-January delivery.'
                )}
          </h2>
          <p>
            {zh
              ? '美国时间 10 月 16 日上午约 5:30，苹果美国商店的全部配置都显示 2027 年 1 月 25 日送达。iPhone Duo 已于 10 月 23 日上市，首批预购订单已经送达。'
              : t(
                  'By about 5:30 a.m. Pacific Time on October 16, every US configuration on Apple’s store showed January 25, 2027. iPhone Duo launched October 23, and first-wave preorders were delivered.'
                )}
          </p>
          {locale === 'en' && (
            <p className="body-links">
              Compare the <Link href="/specs">iPhone Duo specs</Link> and the{' '}
              <Link href="/storage">iPhone Duo storage options</Link>, then
              check the{' '}
              <Link href="/release-date">iPhone Duo release date</Link>.
            </p>
          )}
          <Link
            className="text-link"
            href={href('/news/iphone-duo-preorders-sold-out')}
          >
            {c.latest}
          </Link>
        </div>
      </section>
      <section className="faq-section">
        <div>
          <p className="eyebrow">
            {zh ? '常见问题' : t('A FEW THINGS TO KNOW')}
          </p>
          <h2>{c.questions}</h2>
          <Link className="quiet-link" href={href('/buying-guide')}>
            {c.nav[4]}
          </Link>
        </div>
        <div className="faq-list">
          {faqs.map(([q, a, link]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={19} />
              </summary>
              <div className="faq-answer">
                <p>{a}</p>
                <Link className="text-link" href={href(link)}>
                  {c.read}
                </Link>
              </div>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
