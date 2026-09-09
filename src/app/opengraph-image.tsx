import { ImageResponse } from 'next/og';
export const alt =
  'iPhone Duo Guide — an independent guide to Apple’s foldable iPhone';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#edeee9',
        color: '#202a2b',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ fontSize: 28 }}>iPhone Duo Guide</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 100, letterSpacing: -6 }}>iPhone Duo.</div>
        <div style={{ fontSize: 34, marginTop: 22 }}>
          Everything you want to know.
        </div>
      </div>
      <div style={{ fontSize: 22 }}>
        An independent guide to Apple’s foldable iPhone.
      </div>
    </div>,
    size
  );
}
