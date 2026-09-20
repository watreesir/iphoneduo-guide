import type { ArticleToolsCopy } from '@/lib/guide/article-tools-copy';
import type { Language } from '@/lib/guide/locales/config';
export function AnimationExample({
  copy: c,
  locale,
}: {
  copy: ArticleToolsCopy;
  locale: Language;
}) {
  return (
    <figure className="animation-example">
      <img
        src="/guide/animation-input.png"
        width={1200}
        height={1200}
        alt={c.inputAlt}
        loading="lazy"
      />
      <img
        src="/guide/animation-editor.png"
        width={1440}
        height={1000}
        alt={c.editorAlt}
        loading="lazy"
      />
      <video
        controls
        playsInline
        preload="none"
        poster="/guide/animation-poster.jpg"
        width={1080}
        height={1080}
        aria-label={c.videoAria}
      >
        <source src="/guide/animation-example.mp4" type="video/mp4" />
        <track
          kind="captions"
          src={`/guide/animation-example${locale === 'en' ? '' : `.${locale}`}.vtt`}
          srcLang={locale === 'zh' ? 'zh-CN' : locale}
          label={c.trackLabel}
          default
        />
        <a href="/guide/animation-example.mp4">{c.downloadFilm}</a>
      </video>
      <figcaption>
        {c.exampleCaption}{' '}
        <a href="/guide/animation-input.png" download>
          {c.downloadImage}
        </a>{' '}
        {c.or}{' '}
        <a href="/guide/animation-example.mp4" download>
          {c.film}
        </a>
        . {c.noAudio}
      </figcaption>
    </figure>
  );
}
