import Link from 'next/link';
import { EventVideo } from './event-video';
import { JsonLd } from './json-ld';
import { sources } from '@/lib/guide/product';
import { faqsFor } from '@/lib/guide/faqs';
import { faqPageJsonLd } from '@/lib/guide/schema';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { copy } from '@/lib/guide/copy';
import { localPath, type Language } from '@/lib/guide/site';
const topics = {
  en: [
    [
      'experience',
      'Try the 3D simulator.',
      'Fold and rotate the published shape. This demo is not real iOS.',
    ],
    [
      'price',
      'The price question.',
      'Hong Kong, China, US and UK prices, by storage capacity.',
    ],
    [
      'specs',
      'Inside the fold.',
      'Displays, cameras, battery ratings and the A20 Pro chip.',
    ],
    [
      'release-date',
      'When can you get one?',
      'Announcement, preorders and shipping are different dates.',
    ],
  ],
  zh: [
    [
      'experience',
      '打开 3D 模拟器。',
      '按官方尺寸开合、旋转。这不是真正的 iOS。',
    ],
    ['price', '价格，先说清楚。', '按容量查看港版、国行、美版和英版官方售价。'],
    [
      'specs',
      '展开之后，有什么？',
      '查看屏幕、相机、苹果标称续航与 A20 Pro 参数。',
    ],
    [
      'release-date',
      '什么时候能买到？',
      '发布时间、开启预购与实际发货，是不同的时间节点。',
    ],
  ],
};
const faqLinks = ['/name', '/price', '/release-date', '/buying-guide'];
export function Home({ locale }: { locale: Language }) {
  const c = copy[locale];
  const zh = locale === 'zh';
  const href = (p: string) => localPath(locale, p);
  const faqs = faqsFor('home', locale);
  return (
    <main id="main" className="home-main">
      <JsonLd data={faqPageJsonLd(faqs)} />
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p className="hero-subtitle">{c.subtitle}</p>
          <p className="hero-intro">{c.intro}</p>
          <div className="hero-links">
            <Link className="text-link hero-link" href={href('/experience')}>
              {zh ? '打开 3D 模拟器' : 'Open the 3D simulator'}
              <ArrowRight size={19} />
            </Link>
            <Link className="text-link hero-link" href={href('/price')}>
              {zh ? '查看地区售价' : 'See regional prices'}
              <ArrowRight size={19} />
            </Link>
          </div>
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
          {faqs.map((item, i) => (
            <details key={item.question}>
              <summary>
                {item.question}
                <Plus size={19} />
              </summary>
              <div className="faq-answer">
                <p>{item.answer}</p>
                <Link className="text-link" href={href(faqLinks[i])}>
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
