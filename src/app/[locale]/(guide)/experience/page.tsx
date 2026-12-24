import { getText } from '@/lib/guide/locales/server';
import Link from 'next/link';
import { Fragment } from 'react';
import { Experience } from '@/components/experience/experience';
import { OpenSourceLinks } from '@/components/experience/open-source-links';
import { sources } from '@/lib/guide/product';
import { localPath, pageMetadata, type Language } from '@/lib/guide/site';
import '@/styles/experience.css';

interface ContextualGuide {
  before: string;
  parts: readonly { href: string; label: string }[];
  join: readonly string[];
  after: string;
}

const contextualGuides: Partial<Record<Language, ContextualGuide>> = {
  en: {
    before:
      'The phone on this page is a browser simulation. For the announced device, read the ',
    parts: [
      {
        href: '/size-comparison',
        label: 'iPhone Duo screen size comparison',
      },
      { href: '/storage', label: 'iPhone Duo storage options' },
      { href: '/release-date', label: 'iPhone Duo release date' },
    ],
    join: [', the ', ', and the '],
    after: '.',
  },
  ja: {
    before:
      'このページの端末はブラウザ上のシミュレーションです。発表された製品は',
    parts: [
      { href: '/size-comparison', label: 'iPhone Duoの画面サイズ比較' },
      { href: '/storage', label: 'iPhone Duoのストレージ' },
      { href: '/specs', label: 'iPhone Duoの仕様' },
    ],
    join: ['、', '、'],
    after: 'で確認できます。',
  },
  es: {
    before:
      'El teléfono de esta página es una simulación en el navegador. Para el dispositivo anunciado, consulta las ',
    parts: [
      { href: '/specs', label: 'especificaciones del iPhone Duo' },
      {
        href: '/release-date',
        label: 'fecha de lanzamiento del iPhone Duo',
      },
      {
        href: '/size-comparison',
        label: 'comparación del tamaño de pantalla del iPhone Duo',
      },
    ],
    join: [', la ', ' y la '],
    after: '.',
  },
  zh: {
    before: '页面里的手机是浏览器模拟。要看已发布的产品，请阅读',
    parts: [
      { href: '/specs', label: 'iPhone Duo 规格参数' },
      { href: '/storage', label: 'iPhone Duo 存储容量' },
      { href: '/release-date', label: 'iPhone Duo 上市时间' },
    ],
    join: ['、', '和'],
    after: '。',
  },
  ko: {
    before: '이 페이지의 휴대폰은 브라우저 시뮬레이션입니다. 발표된 제품은 ',
    parts: [
      { href: '/specs', label: 'iPhone Duo 사양' },
      { href: '/release-date', label: 'iPhone Duo 출시일' },
      { href: '/size-comparison', label: 'iPhone Duo 화면 크기 비교' },
    ],
    join: [', ', ', '],
    after: '에서 확인하세요.',
  },
};

const guideLinks = {
  zh: [
    '制作步骤见',
    '折叠动画教程',
    '；构图前也可比较',
    '视频面积与屏幕比例',
    '。',
  ],
  es: [
    'Sigue el',
    'tutorial de animación de plegado',
    'para importar, encuadrar y exportar, o compara el',
    'área de vídeo y las proporciones de pantalla',
    'antes de componer tus imágenes.',
  ],
  ru: [
    'Шаги импорта, кадрирования и экспорта есть в',
    'уроке по анимации складывания',
    '; перед композицией также сравните',
    'площадь видео и пропорции экранов',
    '.',
  ],
  ko: [
    '가져오기·자르기·내보내기는',
    '폴딩 애니메이션 가이드',
    '를 확인하고, 구도를 잡기 전에는',
    '동영상 면적과 화면 비율',
    '을 비교해 보세요.',
  ],
  ja: [
    '読み込みから書き出しまでの手順は',
    '折りたたみアニメーションの作り方',
    'へ。構図を決める前に',
    '動画の面積と画面比率',
    'も比較できます。',
  ],
};

type Props = { params: Promise<{ locale: Language }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getText(locale);

  return pageMetadata(
    locale,
    '/experience',
    locale === 'zh'
      ? 'iPhone Duo 3D 模拟器与在线互动体验 | Duo Studio'
      : t('iPhone Duo 3D Simulator & Interactive Demo | Duo Studio'),
    locale === 'zh'
      ? '近距离探索 iPhone Duo 的七种 3D 姿态，拖动折叠与旋转，上传照片或视频制作自己的影片，再打开可操作的手机模拟器。'
      : t(
          'Explore seven iPhone Duo 3D views, drag to fold and rotate, and turn your photos or videos into a film. Try the interactive phone simulator too.'
        )
  );
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const t = getText(locale);

  const zh = locale === 'zh';
  const contextual = contextualGuides[locale];
  return (
    <main id="main" className="experience-page">
      <Experience locale={locale} />
      <OpenSourceLinks locale={locale} />
      <section
        className="experience-about"
        id="experience-about"
        aria-labelledby="experience-about-title"
      >
        <p className="eyebrow">DUO STUDIO</p>
        <h2 id="experience-about-title">
          {zh
            ? '如何使用 iPhone Duo 3D 在线体验'
            : t('How to use the iPhone Duo 3D simulator and demo')}
        </h2>
        <p>
          {zh
            ? '这是 iPhone Duo Guide 的独立在线体验。从折叠、横屏、竖屏到桌面姿态，拖动查看机身与屏幕的变化。上传自己的照片或视频，制作并导出一部 3D 影片。也可以打开手机模拟器，使用相册、备忘录、计算器等应用，无需注册。'
            : t(
                'An independent experience by iPhone Duo Guide. Explore folding, landscape, portrait and desk views, then upload your photos or videos to create a 3D film. Open the phone simulator to try Photos, Notes, Calculator and more, with no account required.'
              )}
        </p>
        <p>
          {zh
            ? '先拖动折叠控件、选择姿态并旋转机身，查看不同角度。想制作演示素材时，添加自己的照片或视频，调整屏幕裁切，预览后再导出。也可以切换到手机模拟器，尝试备忘录和计算器等示例应用。'
            : t(
                'Start by adjusting the fold, choosing a pose and rotating the phone. To make a demo, add your own photo or video, adjust the screen crop, preview and export. Switch to the phone simulator to try sample apps such as Notes and Calculator.'
              )}
        </p>
        <p>
          {zh
            ? '例如，用一张自己的照片比较横屏与竖屏的画面裁切，再制作一段折叠演示。这个工具适合探索外形、尝试屏幕构图和制作展示素材；握感、真实 App 适配和性能仍需真机验证。'
            : t(
                'For example, compare how your photo crops in landscape and portrait, then make a folding demo. Use the tool to explore the shape, compose screen content and create presentation material. Grip comfort, real app compatibility and performance still require a physical device.'
              )}
        </p>
        {contextual && (
          <p>
            {contextual.before}
            {contextual.parts.map((part, index) => (
              <Fragment key={part.href}>
                {index > 0 ? contextual.join[index - 1] : null}
                <Link href={localPath(locale, part.href)}>{part.label}</Link>
              </Fragment>
            ))}
            {contextual.after}
          </p>
        )}
        <p>
          {zh
            ? '3D 导览与影片使用 Apple 公开产品展示中的模型、材质、壁纸及动画资源，相关权利归原权利人所有。本站制作了导览控件与创作工具。另设的可操作手机模拟器使用本站重建的模型和应用界面，不能运行真实 iOS 或安装 App Store 应用。'
            : t(
                'The 3D tour and films use model, material, wallpaper and animation assets from Apple’s public product presentation. Rights remain with their respective owners. The tour controls and creative tools are built by this site. The separate usable phone simulator uses our reconstructed model and app interfaces; it cannot run actual iOS or install App Store apps.'
              )}
        </p>
        {locale === 'en' && (
          <p>
            Follow the{' '}
            <Link href="/make-iphone-duo-animation">
              folding animation tutorial
            </Link>{' '}
            for import, crop and export steps, or compare{' '}
            <Link href="/size-comparison">
              video area and screen proportions
            </Link>{' '}
            before composing your media.
          </p>
        )}
        {locale !== 'en' && (
          <p>
            {guideLinks[locale][0]}{' '}
            <Link href={localPath(locale, '/make-iphone-duo-animation')}>
              {guideLinks[locale][1]}
            </Link>{' '}
            {guideLinks[locale][2]}{' '}
            <Link href={localPath(locale, '/size-comparison')}>
              {guideLinks[locale][3]}
            </Link>{' '}
            {guideLinks[locale][4]}
          </p>
        )}
        <p>
          {zh ? '产品资料参考：' : t('Product references: ')}
          <a href={sources.announcement}>
            {zh ? 'Apple 发布公告' : t('Apple announcement')}
          </a>
          {zh ? '与' : t(' and ')}
          <a href={sources.specs}>
            {zh ? 'Apple 技术规格' : t('Apple technical specifications')}
          </a>
          {zh
            ? '。本站与 Apple Inc. 无关联，也未经其认可。'
            : t('. This site is not affiliated with or endorsed by Apple Inc.')}
        </p>
        <nav
          aria-label={
            zh ? '继续了解 iPhone Duo' : t('Keep exploring iPhone Duo')
          }
        >
          <Link href={localPath(locale, '/specs')}>
            {zh ? '查看规格参数' : t('Explore the specifications')}
          </Link>
          <Link href={localPath(locale, '/buying-guide')}>
            {zh ? '阅读购买指南' : t('Read the buying guide')}
          </Link>
          <Link href={localPath(locale)}>
            {zh ? '返回首页' : t('Back to the guide')}
          </Link>
        </nav>
        {locale === 'en' && (
          <p>
            <Link href="/emulator">
              Developers: run the iPhone Duo simulator in Xcode
            </Link>
          </p>
        )}
        {locale === 'en' && (
          <p>
            <Link href="/stock">iPhone Duo stock tracker</Link>
          </p>
        )}
      </section>
    </main>
  );
}
