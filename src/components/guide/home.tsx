import Link from 'next/link';
import { EventVideo } from './event-video';
import { sources } from '@/lib/guide/product';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { copy } from '@/lib/guide/copy';
import { localPath, type Language } from '@/lib/guide/site';
const topics = {
  en: [
    [
      'price',
      'The price question.',
      'Official US, UK and Hong Kong prices, by storage capacity.',
    ],
    [
      'release-date',
      'When can you get one?',
      'Announcement, preorders and shipping are different dates.',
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
    ['price', '价格，先说清楚。', '按容量查看美国、英国和香港的官方售价。'],
    [
      'release-date',
      '什么时候能买到？',
      '发布时间、开启预购与实际发货，是不同的时间节点。',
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
export function Home({ locale }: { locale: Language }) {
  const c = copy[locale];
  const zh = locale === 'zh';
  const href = (p: string) => localPath(locale, p);
  const faqs = zh
    ? [
        [
          '苹果首款折叠屏叫什么？',
          '苹果在 9 月 9 日新闻稿中正式公布了 iPhone Duo，定位为首款折叠屏 iPhone。',
          '/name',
        ],
        [
          'iPhone Duo 的售价确定了吗？',
          '已经公布。美国 256GB 起售价为 1,999 美元；英国为 1,999 英镑，香港为 17,499 港元。国行价格仍待单独核实。',
          '/price',
        ],
        [
          '发布了就能立刻购买吗？',
          'iPhone Duo 于 10 月 16 日开启预购，10 月 23 日在首批市场开售。苹果新闻稿把中国列入首批市场；其他 28 个市场在 10 月 30 日开售。',
          '/release-date',
        ],
        [
          '它能替代手机和平板吗？',
          '支持 Split View 分屏，但仍运行 iOS。Apple Pencil（USB-C）支持要到今年稍后推出；不要默认首发即可替代现有 iPad 工作流。',
          '/buying-guide',
        ],
      ]
    : [
        [
          'What is Apple’s first foldable iPhone called?',
          'Apple’s September 9 press release confirms the name iPhone Duo for its first foldable iPhone.',
          '/name',
        ],
        [
          'Is the iPhone Duo price confirmed?',
          'Yes. The 256GB model starts at US$1,999, £1,999 in the UK and HK$17,499 in Hong Kong. Mainland China pricing still needs a separate local check.',
          '/price',
        ],
        [
          'Does announced mean available to buy?',
          'Preorders open October 16, with availability from October 23 in the first launch markets. Another 28 markets follow on October 30.',
          '/release-date',
        ],
        [
          'Can it replace a phone and a tablet?',
          'Split View is supported, but this is still iOS. Apple Pencil (USB-C) support arrives later this year, so do not assume your iPad workflow is available at launch.',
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
          <Link className="text-link hero-link" href={href('/name')}>
            {c.explore}
            <ArrowRight size={19} />
          </Link>
        </div>
        <figure className="hero-figure">
          <img
            src="/guide/iphone-duo-official.jpg"
            alt={
              zh
                ? '苹果官方图片：手持展开与折叠后的 iPhone Duo'
                : 'Apple press photo of iPhone Duo held open and closed'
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
              ['/price', '/release-date', '/release-date', '/specs'][i]
            )}
            key={label}
          >
            <span>{label}</span>
            <strong>{c.factValues[i]}</strong>
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
      <p className="fact-note">
        <a href={sources.announcement}>{c.note}</a>
      </p>
      <EventVideo locale={locale} />
      <section className="essentials-section" aria-labelledby="essentials">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{zh ? '从这里开始' : 'THE GUIDE'}</p>
            <h2 id="essentials">{c.essentials}</h2>
          </div>
          <p>{c.essentialsText}</p>
        </div>
        <div className="topic-grid">
          {topics[locale].map(([slug, title, desc], i) => (
            <Link
              className={`topic topic-${i}`}
              href={href(`/${slug}`)}
              key={slug}
            >
              <div className="topic-top">
                <span className="topic-number">0{i + 1}</span>
                <ArrowUpRight size={22} />
              </div>
              <div className="topic-content">
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
              {i === 2 && (
                <div className="screen-study" aria-hidden="true">
                  <i />
                  <i />
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>
      <section className="news-feature">
        <div className="news-art" aria-hidden="true">
          <span>iPhone</span>
          <em>Duo.</em>
          <div className="news-art-line" />
        </div>
        <div className="news-feature-copy">
          <p className="eyebrow">{c.article} · 09.09.2026</p>
          <h2>
            {zh
              ? '10 月 16 日预购。\n10 月 23 日开售。'
              : 'Preorders October 16.\nIn stores October 23.'}
          </h2>
          <p>
            {zh
              ? '官方定价、首批市场与发售安排已经公布。我们按苹果商店更新了容量价格表和预购时间。'
              : 'Apple has published the prices and launch schedule. Find the storage tiers and the correct preorder date in our updated coverage.'}
          </p>
          <Link className="text-link" href={href('/news/iphone-duo-announced')}>
            {c.latest}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="faq-section">
        <div>
          <p className="eyebrow">{zh ? '常见问题' : 'A FEW THINGS TO KNOW'}</p>
          <h2>{c.questions}</h2>
          <Link className="quiet-link" href={href('/buying-guide')}>
            {c.nav[4]}
            <ArrowUpRight size={16} />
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
                  <ArrowRight size={16} />
                </Link>
              </div>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
