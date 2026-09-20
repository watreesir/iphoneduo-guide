'use client';
import { useText } from '@/lib/guide/locales/provider';

import { useState } from 'react';
import { Play } from 'lucide-react';
import type { Language } from '@/lib/guide/site';
import { eventVideo, sources } from '@/lib/guide/product';
export function EventVideo({ locale }: { locale: Language }) {
  const t = useText();

  const [playing, setPlaying] = useState(false);
  const zh = locale === 'zh';
  return (
    <section
      className="event-video-section"
      aria-labelledby="event-video-title"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            {locale === 'en' || locale === 'zh'
              ? 'APPLE EVENT · 09.09.2026'
              : t('Apple Event — September 9, 2026')}
          </p>
          <h2 id="event-video-title">
            {zh ? '观看苹果发布会' : t('Watch the Apple Event')}
          </h2>
        </div>
        <a
          className="quiet-link"
          href={eventVideo.film}
          target="_blank"
          rel="noopener noreferrer"
        >
          {zh ? 'iPhone Duo 官方介绍短片' : t('Watch the iPhone Duo film')}
        </a>
      </div>
      <div className="event-player" data-testid="event-player">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${eventVideo.id}?autoplay=1&rel=0&hl=${locale}`}
            title={
              zh
                ? '苹果 2026 年 9 月 9 日发布会视频'
                : t('Apple Event — September 9, 2026')
            }
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            data-testid="event-iframe"
          />
        ) : (
          <button
            type="button"
            className="event-play"
            onClick={() => setPlaying(true)}
            aria-label={
              zh
                ? '播放苹果官方发布会视频'
                : t('Play Apple’s official event video')
            }
            data-testid="event-play"
          >
            <img
              src="/guide/apple-event-2026.jpg"
              alt=""
              width={1280}
              height={720}
              loading="lazy"
            />
            <span className="play-circle">
              <Play size={26} fill="currentColor" />
            </span>
            <span className="event-play-label">
              {zh ? '播放发布会' : t('Play the event')}
            </span>
          </button>
        )}
      </div>
      <div className="video-caption">
        <p>
          {zh
            ? '视频：Apple。点击播放后加载 YouTube 播放器。'
            : t(
                'Video by Apple. The YouTube player loads when you press play.'
              )}
        </p>
        <a href={eventVideo.url} target="_blank" rel="noopener noreferrer">
          {zh ? '在 YouTube 观看' : t('Open on YouTube')}
        </a>
        <a href={sources.event} target="_blank" rel="noopener noreferrer">
          {zh ? '苹果官网' : t('Apple Events')}
        </a>
      </div>
    </section>
  );
}
