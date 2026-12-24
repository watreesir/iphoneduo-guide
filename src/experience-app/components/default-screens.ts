import type { Language } from '@/lib/guide/site';
import type { ScreenCanvases } from './use-screen-capture';

const FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", "PingFang SC", "Hiragino Sans", "Apple SD Gothic Neo", Arial, sans-serif';
const INK = '#1d1c1a';
const SOFT = '#6b675f';
const PAPER = '#fbfaf7';

const COPY: Record<Language, { title: string; body: string[] }> = {
  en: {
    title: 'A morning above the clouds',
    body: [
      'We left before sunrise and climbed through wet pines, with only a torch and the sound of the river below.',
      'At the ridge the fog opened. One valley after another came into view, each a little paler than the last.',
      'Take a warm layer, a flask of tea and more time than you think you need.',
    ],
  },
  zh: {
    title: '在云海之上醒来',
    body: [
      '天还没亮我们就出发了，打着手电穿过潮湿的松林，只听得见山下的河水声。',
      '走到山脊时，雾忽然散开。山谷一层接一层露出来，越远颜色越淡。',
      '记得带一件厚外套、一壶热茶，时间也要留得宽裕些。',
    ],
  },
  es: {
    title: 'Una mañana sobre las nubes',
    body: [
      'Salimos antes del amanecer y subimos entre pinos mojados, con una linterna y el rumor del río a lo lejos.',
      'En la cresta se abrió la niebla. Fueron apareciendo los valles, cada uno más pálido que el anterior.',
      'Lleva algo de abrigo, un termo de té y más tiempo del que crees necesitar.',
    ],
  },
  ru: {
    title: 'Утро над облаками',
    body: [
      'Мы вышли до рассвета и поднимались через мокрый сосновый лес. Был слышен только шум реки внизу.',
      'На гребне туман разошёлся. Одна за другой открывались долины, каждая чуть бледнее предыдущей.',
      'Возьмите тёплую куртку, термос с чаем и запас времени.',
    ],
  },
  ko: {
    title: '구름 위에서 맞은 아침',
    body: [
      '해가 뜨기 전에 출발해 젖은 소나무 숲을 올랐습니다. 들리는 건 아래쪽 강물 소리뿐이었습니다.',
      '능선에 오르자 안개가 걷혔습니다. 골짜기가 하나씩 모습을 드러냈고, 멀어질수록 색이 옅어졌습니다.',
      '따뜻한 겉옷과 차 한 병, 그리고 넉넉한 시간을 챙기세요.',
    ],
  },
  ja: {
    title: '雲の上で迎える朝',
    body: [
      '夜明け前に出発し、濡れた松林を登りました。聞こえるのは、下を流れる川の音だけです。',
      '尾根に着くと霧が晴れ、谷が次々に現れました。遠くなるほど、色は淡くなっていきます。',
      '暖かい上着と水筒のお茶、そして時間の余裕を忘れずに。',
    ],
  },
};

type Context = CanvasRenderingContext2D;
type Box = readonly [x: number, y: number, width: number, height: number];

function cover(
  context: Context,
  image: HTMLImageElement,
  [x, y, width, height]: Box,
  focus = 0.5
) {
  const scale = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight
  );
  const w = width / scale;
  const h = height / scale;
  context.drawImage(
    image,
    (image.naturalWidth - w) * focus,
    (image.naturalHeight - h) / 2,
    w,
    h,
    x,
    y,
    width,
    height
  );
}

function fillRounded(context: Context, box: Box, radius: number) {
  context.beginPath();
  context.roundRect(...box, radius);
  context.fill();
}

function text(
  context: Context,
  value: string,
  x: number,
  y: number,
  size: number,
  weight = 400,
  color = INK
) {
  context.font = `${weight} ${size}px ${FONT}`;
  context.fillStyle = color;
  context.fillText(value, x, y);
}

/** Writes wrapped lines and returns the y position below the last one. */
function paragraph(
  context: Context,
  value: string,
  x: number,
  y: number,
  width: number,
  size: number,
  weight = 400,
  color = INK
) {
  context.font = `${weight} ${size}px ${FONT}`;
  const leading = size * (weight > 500 ? 1.18 : 1.5);
  // Chinese and Japanese have no spaces, so they may break after any letter.
  const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(value);
  const parts = cjk ? [...value] : value.split(/(?<= )/);
  let line = '';
  let bottom = y;
  for (const part of parts) {
    const closing = /^[，。、；：！？）」]$/.test(part);
    if (line && !closing && context.measureText(line + part).width > width) {
      text(context, line.trimEnd(), x, bottom, size, weight, color);
      bottom += leading;
      line = '';
    }
    line += part;
  }
  text(context, line, x, bottom, size, weight, color);
  return bottom + leading;
}

function status(context: Context, x: number, right: number, color: string) {
  text(context, '9:41', x, 74, 34, 600, color);
  context.fillStyle = color;
  for (let bar = 0; bar < 4; bar += 1)
    fillRounded(
      context,
      [right - 142 + bar * 11, 64 - bar * 6, 7, 11 + bar * 6],
      2
    );
  context.strokeStyle = color;
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(right - 78, 48, 52, 26, 8);
  context.stroke();
  fillRounded(context, [right - 73, 53, 36, 16], 4);
  fillRounded(context, [right - 22, 56, 5, 10], 2);
}

function lockScreen(
  context: Context,
  image: HTMLImageElement,
  width: number,
  height: number,
  locale: Language,
  focus = 0.5
) {
  cover(context, image, [0, 0, width, height], focus);
  const shade = context.createLinearGradient(0, 0, 0, height * 0.5);
  shade.addColorStop(0, '#0b161f66');
  shade.addColorStop(1, '#0b161f00');
  context.fillStyle = shade;
  context.fillRect(0, 0, width, height);
  context.textAlign = 'center';
  const unit = Math.min(width, height);
  const date = new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(2026, 9, 23));
  text(context, date, width / 2, unit * 0.17, unit * 0.042, 600, '#ffffffeb');
  text(context, '9:41', width / 2, unit * 0.36, unit * 0.215, 600, '#fffffff2');
  context.fillStyle = '#ffffffe0';
  fillRounded(context, [width / 2 - 130, height - 30, 260, 9], 5);
  context.textAlign = 'left';
}

function article(
  context: Context,
  image: HTMLImageElement,
  [x, y, width, height]: Box,
  locale: Language
) {
  const copy = COPY[locale];
  const pad = width * 0.075;
  const photo = height * 0.4;
  const unit = width / 900;
  context.fillStyle = PAPER;
  context.fillRect(x, y, width, height);
  cover(context, image, [x, y, width, photo]);
  let line = paragraph(
    context,
    copy.title,
    x + pad,
    y + photo + 104 * unit,
    width - pad * 2,
    62 * unit,
    700
  );
  line += 8 * unit;
  for (const [index, value] of copy.body.entries()) {
    line =
      paragraph(
        context,
        value,
        x + pad,
        line,
        width - pad * 2,
        37 * unit,
        400,
        index ? SOFT : INK
      ) +
      22 * unit;
  }
}

function photoApp(
  context: Context,
  image: HTMLImageElement,
  [x, y, width, height]: Box
) {
  cover(context, image, [x, y, width, height], 0.1);
  const shade = context.createLinearGradient(0, height - 330, 0, height);
  shade.addColorStop(0, '#00000000');
  shade.addColorStop(1, '#000000a6');
  context.fillStyle = shade;
  context.fillRect(x, height - 330, width, 330);
}

function glyph(
  context: Context,
  kind: 'pause' | 'back' | 'next',
  x: number,
  y: number,
  size: number,
  color: string
) {
  context.fillStyle = color;
  if (kind === 'pause') {
    fillRounded(context, [x - size * 0.42, y - size / 2, size * 0.3, size], 6);
    fillRounded(context, [x + size * 0.12, y - size / 2, size * 0.3, size], 6);
    return;
  }
  const way = kind === 'next' ? 1 : -1;
  for (const shift of [-0.45, 0.35]) {
    context.beginPath();
    context.moveTo(x + way * size * (shift + 0.45), y);
    context.lineTo(x + way * size * (shift - 0.4), y - size * 0.44);
    context.lineTo(x + way * size * (shift - 0.4), y + size * 0.44);
    context.closePath();
    context.fill();
  }
}

function transport(
  context: Context,
  x: number,
  y: number,
  width: number,
  color: string
) {
  context.fillStyle = `${color}40`;
  fillRounded(context, [x, y, width, 10], 5);
  context.fillStyle = color;
  fillRounded(context, [x, y, width * 0.38, 10], 5);
  text(context, '1:24', x, y + 56, 28, 500, `${color}b3`);
  context.textAlign = 'right';
  text(context, '−2:17', x + width, y + 56, 28, 500, `${color}b3`);
  context.textAlign = 'left';
  const middle = x + width / 2;
  glyph(context, 'back', middle - width * 0.27, y + 150, 58, color);
  glyph(context, 'pause', middle, y + 150, 84, color);
  glyph(context, 'next', middle + width * 0.27, y + 150, 58, color);
}

function music(
  context: Context,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  context.fillStyle = '#2a1f33';
  context.fillRect(0, 0, width, height);
  context.save();
  context.filter = 'blur(90px) saturate(1.3) brightness(0.55)';
  cover(context, image, [-120, -120, width + 240, height + 240], 0.2);
  context.restore();
  status(context, 64, width - 150, '#ffffff');
  const side = width - 200;
  context.save();
  context.shadowColor = '#00000066';
  context.shadowBlur = 60;
  context.shadowOffsetY = 24;
  context.fillStyle = '#fff';
  fillRounded(context, [100, 140, side, side], 28);
  context.restore();
  context.save();
  context.beginPath();
  context.roundRect(100, 140, side, side, 28);
  context.clip();
  cover(context, image, [100, 140, side, side], 0.05);
  context.restore();
  text(context, 'Slow Water', 100, side + 222, 52, 700, '#ffffff');
  text(context, 'Paper Rivers', 100, side + 272, 36, 400, '#ffffffb8');
  transport(context, 100, side + 316, side, '#ffffff');
}

function player(
  context: Context,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  context.fillStyle = '#0d0f10';
  context.fillRect(0, 0, width, height);
  // The hinge crosses the middle, so the film ends where the desk half starts.
  cover(context, image, [0, 0, width, height / 2]);
  text(context, 'Black Sand', 90, height / 2 + 150, 64, 700, '#ffffff');
  text(context, '4K · HDR', 90, height / 2 + 206, 36, 400, '#ffffffa6');
  transport(context, 90, height / 2 + 310, width - 180, '#ffffff');
}

const PHOTOS = [
  'autumn-river',
  'leaf-veins',
  'misty-forest',
  'ink-water',
  'black-sand',
  'star-lake',
  'ink-water',
] as const;

const loaded = new Map<string, Promise<HTMLImageElement>>();

function load(name: string) {
  let photo = loaded.get(name);
  if (!photo) {
    photo = (async () => {
      const image = new Image();
      // The page may be on another host, and film export reads the canvas.
      image.crossOrigin = 'anonymous';
      image.src = new URL(`./media/${name}.webp`, import.meta.url).href;
      await image.decode();
      return image;
    })();
    // Let the next visit to this view retry.
    photo.catch(() => loaded.delete(name));
    loaded.set(name, photo);
  }
  return photo;
}

const photosFor = (view: number) =>
  view === 1 ? [PHOTOS[1], PHOTOS[2]] : [PHOTOS[view] ?? PHOTOS[0]];

/** Loads the photographs of these views, so a recording never waits for one. */
export async function preloadDefaultScreens(views: readonly number[]) {
  await Promise.all(views.flatMap(photosFor).map(load));
}

function onScreen(
  canvas: HTMLCanvasElement,
  rolled: boolean,
  paint: (context: Context, width: number, height: number) => void
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = rolled ? canvas.height : canvas.width;
  const height = rolled ? canvas.width : canvas.height;
  context.save();
  if (rolled) {
    context.translate(canvas.width, 0);
    context.rotate(Math.PI / 2);
  }
  paint(context, width, height);
  context.restore();
}

export function createDefaultScreens(): ScreenCanvases {
  const make = (width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
  return { inner: make(1800, 1265), outer: make(900, 1265) };
}

/** Draws what the phone shows in each view, turned with the device. */
export async function drawDefaultScreens(
  screens: ScreenCanvases,
  view: number,
  rolled: boolean,
  locale: Language,
  isCurrent: () => boolean
) {
  let image: HTMLImageElement;
  let second: HTMLImageElement | undefined;
  try {
    [image, second] = (await Promise.all(photosFor(view).map(load))) as [
      HTMLImageElement,
      HTMLImageElement?,
    ];
  } catch {
    return;
  }
  if (!isCurrent()) return;
  onScreen(screens.inner, rolled, (context, width, height) => {
    if (view === 1 && second) {
      const half = width / 2;
      photoApp(context, image, [0, 0, half, height]);
      article(context, second, [half, 0, half, height], locale);
      context.fillStyle = '#000';
      context.fillRect(half - 7, 0, 14, height);
    } else if (view === 2)
      article(context, image, [0, 0, width, height], locale);
    else if (view === 4) player(context, image, width, height);
    else lockScreen(context, image, width, height, locale);
  });
  onScreen(screens.outer, rolled, (context, width, height) => {
    if (view === 3) music(context, image, width, height);
    else lockScreen(context, image, width, height, locale, 0.1);
  });
}
