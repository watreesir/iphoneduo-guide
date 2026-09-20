import { product } from '@/lib/guide/product';
import type { Language } from '@/lib/guide/site';

export function SizeFigure({ locale }: { locale: Language }) {
  const zh = locale === 'zh';
  const { closedMm, openMm } = product.dimensions;
  const scale = 1.35;
  const closed = {
    w: closedMm.w * scale,
    h: closedMm.h * scale,
  };
  const open = {
    w: openMm.w * scale,
    h: openMm.h * scale,
  };
  return (
    <figure className="size-figure">
      <div className="size-figure-row">
        <div className="size-card">
          <span className="eyebrow">{zh ? '折叠后' : 'Closed'}</span>
          <div
            className="size-rect size-rect-closed"
            style={{ width: closed.w, height: closed.h }}
            aria-hidden="true"
          />
          <p>
            {closedMm.h} × {closedMm.w} × {closedMm.d}mm
          </p>
        </div>
        <div className="size-card">
          <span className="eyebrow">{zh ? '展开后' : 'Open'}</span>
          <div
            className="size-rect size-rect-open"
            style={{ width: open.w, height: open.h }}
            aria-hidden="true"
          />
          <p>
            {openMm.h} × {openMm.w} × {openMm.d}mm
          </p>
        </div>
      </div>
      <figcaption>
        {zh
          ? '同一比例的高度×宽度示意，不是实物大小，也不表示厚度、重量或折痕。数据来自苹果公布的机身尺寸。'
          : 'Same-scale height × width outlines, not life-size. They do not show thickness, weight or the crease. Figures come from Apple’s published body dimensions.'}
      </figcaption>
    </figure>
  );
}
