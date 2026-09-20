'use client';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { product } from '@/lib/guide/product';
import type { Language } from '@/lib/guide/site';

export function ExperienceStudio({ locale }: { locale: Language }) {
  const zh = locale === 'zh';
  const foldId = useId();
  const yawId = useId();
  const [fold, setFold] = useState(28);
  const [yaw, setYaw] = useState(-18);
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  const { innerIn, outerIn, closedMm, openMm } = product.dimensions;
  const openAmount = fold / 180;
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, yaw };
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const next = drag.current.yaw + (event.clientX - drag.current.x) * 0.4;
    setYaw(Math.min(70, Math.max(-70, next)));
  }
  function onPointerUp() {
    drag.current = null;
  }
  return (
    <section className="experience-studio" aria-labelledby="studio-title">
      <div className="studio-copy">
        <p className="eyebrow">{zh ? '3D 形态演示' : '3D form-factor demo'}</p>
        <p className="studio-heading" id="studio-title">
          {zh ? '开合、旋转，看清 Duo 的形状' : 'Fold and rotate the Duo shape'}
        </p>
        <p>
          {zh
            ? `面板比例依据苹果公布的尺寸：内屏 ${innerIn} 英寸、外屏 ${outerIn} 英寸；折叠后 ${closedMm.d} 毫米厚，展开后 ${openMm.d} 毫米厚。`
            : `Panel proportions follow Apple’s published size: ${innerIn}″ inner and ${outerIn}″ outer; ${closedMm.d}mm thick closed, ${openMm.d}mm open.`}
        </p>
      </div>
      <div className="studio-stage-wrap">
        <div
          className="studio-stage"
          style={{ ['--yaw' as string]: `${yaw}deg` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="img"
          aria-label={
            zh
              ? '可拖动旋转的 iPhone Duo 折叠形态演示'
              : 'Draggable iPhone Duo folding form-factor demo'
          }
        >
          <div
            className="studio-phone"
            style={{ ['--fold' as string]: `${fold}deg` }}
          >
            <div className="studio-leaf studio-leaf-left">
              <span>{zh ? '内屏' : 'Inner'}</span>
            </div>
            <div className="studio-leaf studio-leaf-right">
              <span>{zh ? '内屏' : 'Inner'}</span>
              <div className="studio-outer">
                <span>{zh ? '外屏' : 'Outer'}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="studio-pose">
          {openAmount < 0.2
            ? zh
              ? '接近合上'
              : 'Nearly closed'
            : openAmount > 0.85
              ? zh
                ? '完全展开'
                : 'Fully open'
              : zh
                ? '半开'
                : 'Half-open'}
        </p>
      </div>
      <div className="studio-controls">
        <label htmlFor={foldId}>
          {zh ? '开合' : 'Fold'}
          <input
            id={foldId}
            type="range"
            min={0}
            max={180}
            value={fold}
            onChange={(event) => setFold(Number(event.target.value))}
          />
        </label>
        <label htmlFor={yawId}>
          {zh ? '旋转' : 'Rotate'}
          <input
            id={yawId}
            type="range"
            min={-70}
            max={70}
            value={yaw}
            onChange={(event) => setYaw(Number(event.target.value))}
          />
        </label>
      </div>
      <p className="studio-note">
        {zh
          ? '独立形态演示，不是 iOS，也不能安装 App Store 应用。'
          : 'Independent form-factor demo — not iOS, and it cannot install App Store apps.'}
      </p>
    </section>
  );
}
