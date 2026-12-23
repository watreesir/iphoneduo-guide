import type { ScreenCanvases } from './use-screen-capture';

const WALLPAPER = '/experience/own/wall-ridge.svg';
const FONT =
  '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

function draw(
  canvas: HTMLCanvasElement,
  wallpaper: HTMLImageElement,
  rolled: boolean
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = rolled ? canvas.height : canvas.width;
  const height = rolled ? canvas.width : canvas.height;
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  if (rolled) context.rotate(Math.PI / 2);
  const scale = Math.max(
    width / wallpaper.naturalWidth,
    height / wallpaper.naturalHeight
  );
  const w = wallpaper.naturalWidth * scale;
  const h = wallpaper.naturalHeight * scale;
  context.drawImage(wallpaper, -w / 2, -h / 2, w, h);
  context.fillStyle = '#26231f';
  context.textAlign = 'center';
  context.font = `600 ${Math.round(height * 0.17)}px ${FONT}`;
  context.fillText('9:41', 0, -height * 0.24);
  context.restore();
}

export function createDefaultScreens(): ScreenCanvases {
  const make = (width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
  return { inner: make(1440, 1012), outer: make(720, 1012) };
}

let wallpaper: Promise<HTMLImageElement> | undefined;

/** Draws the site's own wallpaper and a clock, turned with the device. */
export async function drawDefaultScreens(
  screens: ScreenCanvases,
  rolled: boolean
) {
  wallpaper ??= (async () => {
    const image = new Image();
    image.src = WALLPAPER;
    await image.decode();
    return image;
  })();
  try {
    const image = await wallpaper;
    draw(screens.inner, image, rolled);
    draw(screens.outer, image, rolled);
  } catch {
    // Let the next view retry; the phone still renders with blank screens.
    wallpaper = undefined;
  }
}
