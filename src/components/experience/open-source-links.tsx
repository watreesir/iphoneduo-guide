'use client';

import type { Language } from '@/lib/guide/site';

const copy = {
  en: [
    'Build with the open-source viewer',
    'An independent seven-pose recreation with an original model and screen artwork, available under MIT. The existing tour above uses separate Apple presentation assets.',
    'Try the open-source demo (English)',
    'View source on GitHub',
  ],
  zh: [
    '用开源导览构建自己的作品',
    '独立重建的七姿态导览，采用原创模型和屏幕图案，以 MIT 许可开放。上方现有导览使用的 Apple 展示资源不在开源范围内。',
    '试用开源演示（英文）',
    '查看 GitHub 源码',
  ],
  es: [
    'Crea con el visor de código abierto',
    'Una recreación independiente de siete poses, con modelo y gráficos de pantalla originales, bajo licencia MIT. El recorrido de arriba utiliza recursos de presentación de Apple que no se incluyen en este proyecto.',
    'Probar la demo de código abierto (inglés)',
    'Ver el código en GitHub',
  ],
  ru: [
    'Создавайте с открытым 3D-просмотрщиком',
    'Независимая версия с семью позами, оригинальной моделью и графикой экранов под лицензией MIT. Ресурсы презентации Apple из демонстрации выше не входят в открытый проект.',
    'Открыть демо с открытым кодом (английский)',
    'Исходный код на GitHub',
  ],
  ko: [
    '오픈 소스 뷰어로 직접 만들어 보세요',
    '독자적으로 제작한 모델과 화면 그래픽으로 일곱 가지 자세를 재현한 MIT 라이선스 프로젝트입니다. 위의 기존 투어에 사용된 Apple 프레젠테이션 리소스는 포함하지 않습니다.',
    '오픈 소스 데모 체험하기(영어)',
    'GitHub 소스 코드 보기',
  ],
  ja: [
    'オープンソースのビューアで制作する',
    '独自のモデルと画面グラフィックで7つの姿勢を再現した、MITライセンスの独立プロジェクトです。上の既存ツアーで使われているAppleのプレゼンテーション素材は含まれません。',
    'オープンソースのデモを試す（英語）',
    'GitHubでソースを見る',
  ],
} satisfies Record<Language, readonly string[]>;

function track(destination: 'demo' | 'github') {
  const analytics = window as Window & {
    plausible?: (
      event: string,
      options: { props: Record<string, string> }
    ) => void;
  };
  try {
    analytics.plausible?.('Open Source Click', { props: { destination } });
  } catch {
    // Navigation must continue when analytics is blocked or unavailable.
  }
}

export function OpenSourceLinks({ locale }: { locale: Language }) {
  const text = copy[locale];
  return (
    <aside
      className="experience-open-source"
      aria-labelledby="open-source-title"
    >
      <div>
        <p className="eyebrow">OPEN SOURCE · MIT</p>
        <h2 id="open-source-title">{text[0]}</h2>
        <p>{text[1]}</p>
      </div>
      <nav aria-labelledby="open-source-title">
        <a
          href="/open-source/duo-viewer/index.html"
          data-testid="open-source-demo"
          onClick={() => track('demo')}
        >
          {text[2]} <span aria-hidden="true">↗</span>
        </a>
        <a
          href="https://github.com/watreesir/duo-web-simulator"
          data-testid="open-source-github"
          onClick={() => track('github')}
        >
          {text[3]} <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </aside>
  );
}
