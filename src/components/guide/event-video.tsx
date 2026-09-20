'use client';
import { useState } from 'react';
import { Play, ArrowUpRight } from 'lucide-react';
import type { Language } from '@/lib/guide/site';
import { eventVideo, sources } from '@/lib/guide/product';
export function EventVideo({ locale }: { locale: Language }) {
  const [playing, setPlaying] = useState(false);
  const zh = locale === 'zh';
  return (
    <section
      className="event-video-section"
      aria-labelledby="event-video-title"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">APPLE EVENT · 09.09.2026</p>
          <h2 id="event-video-title">
            {zh ? '观看苹果发布会' : 'Watch the Apple Event'}
          </h2>
        </div>
        <a
          className="quiet-link"
          href={eventVideo.film}
          target="_blank"
          rel="noopener noreferrer"
        >
          {zh ? 'iPhone Duo 官方介绍短片' : 'Watch the iPhone Duo film'}
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="event-player" data-testid="event-player">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${eventVideo.id}?autoplay=1&rel=0&hl=${zh ? 'zh' : 'en'}`}
            title={
              zh
                ? '苹果 2026 年 9 月 9 日发布会视频'
                : 'Apple Event — September 9, 2026'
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
                : 'Play Apple’s official event video'
            }
            data-testid="event-play"
          >
            <img
              src="/guide/apple-event-2026.jpg"
              alt={
                zh
                  ? '苹果 2026 年 9 月 9 日发布会画面：介绍 iPhone Duo'
                  : 'Apple Event September 9, 2026, introducing iPhone Duo'
              }
              width={1280}
              height={720}
              loading="lazy"
            />
            <span className="play-circle">
              <Play size={26} fill="currentColor" />
            </span>
            <span className="event-play-label">
              {zh ? '播放发布会' : 'Play the event'}
            </span>
          </button>
        )}
      </div>
      <div className="video-caption">
        <p>
          {zh
            ? '视频：Apple。点击播放后加载 YouTube 播放器。'
            : 'Video by Apple. The YouTube player loads when you press play.'}
        </p>
        <a href={eventVideo.url} target="_blank" rel="noopener noreferrer">
          {zh ? '在 YouTube 观看' : 'Open on YouTube'} ↗
        </a>
        <a href={sources.event} target="_blank" rel="noopener noreferrer">
          {zh ? '苹果官网' : 'Apple Events'} ↗
        </a>
      </div>
    </section>
  );
}
