import type { Language } from '@/lib/guide/locales/config';
import type { Text } from '@/lib/guide/locales/text';
import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from 'three';

export type DemoApp = 'home' | 'read' | 'photos' | 'notes';

type ScreenOptions = {
  app: DemoApp;
  locale: Language;
  text?: Text;
  outer: boolean;
  page: number;
  note: string;
  photo: number;
};

type Context = CanvasRenderingContext2D;
type ScreenAction = DemoApp | 'next' | 'previous' | 'edit' | null;

const SANS = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
const SERIF = '"Iowan Old Style", "Songti SC", Georgia, serif';
const INK = '#253b38';
const PAPER = '#f6f3ea';

function roundRect(
  ctx: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string | CanvasGradient
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function label(
  ctx: Context,
  value: string,
  x: number,
  y: number,
  size: number,
  color = INK,
  weight = 400,
  family = SANS,
  align: CanvasTextAlign = 'left'
) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function paragraph(
  ctx: Context,
  value: string,
  x: number,
  y: number,
  width: number,
  size: number,
  lineHeight: number,
  maxLines: number,
  color = INK,
  family = SANS
) {
  ctx.font = `400 ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = /[\u3400-\u9fff]/.test(value)
    ? Array.from(value)
    : value.split(/(?<=\s)/);
  let line = '';
  let count = 0;
  for (const word of words) {
    if (word.includes('\n')) {
      const parts = word.split('\n');
      line += parts[0];
      ctx.fillText(line, x, y + count * lineHeight);
      count += 1;
      line = parts.slice(1).join(' ');
    } else if (ctx.measureText(line + word).width > width && line) {
      ctx.fillText(line.trimEnd(), x, y + count * lineHeight);
      line = word.trimStart();
      count += 1;
    } else {
      line += word;
    }
    if (count >= maxLines) return;
  }
  if (line && count < maxLines) {
    ctx.fillText(line.trimEnd(), x, y + count * lineHeight);
  }
}

function arrow(ctx: Context, x: number, y: number, direction: -1 | 1) {
  ctx.beginPath();
  ctx.moveTo(x - direction * 7, y - 13);
  ctx.lineTo(x + direction * 7, y);
  ctx.lineTo(x - direction * 7, y + 13);
  ctx.stroke();
}

function chrome(ctx: Context, w: number, light: boolean, home = false) {
  const color = light ? '#ffffff' : INK;
  const margin = w > 1000 ? 68 : 48;
  label(ctx, '9:41', margin, 57, 25, color, 600);
  const right = w - margin;
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    roundRect(ctx, right - 105 + i * 8, 52 - i * 4, 5, 7 + i * 4, 2, color);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(right - 51, 53, 16, -Math.PI * 0.76, -Math.PI * 0.24);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(right - 51, 53, 9, -Math.PI * 0.76, -Math.PI * 0.24);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(right - 51, 53, 2.2, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, right - 27, 35, 38, 21, 5);
  ctx.globalAlpha = 0.7;
  ctx.stroke();
  ctx.globalAlpha = 1;
  roundRect(ctx, right - 24, 38, 30, 15, 3, color);
  roundRect(ctx, right + 13, 42, 3, 8, 1, color);
  if (!home) roundRect(ctx, w / 2 - 83, 1048, 166, 7, 4, color);
}

// These are original, deterministic screen illustrations, not Apple assets.
function silkWallpaper(ctx: Context, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#113d43');
  bg.addColorStop(0.4, '#487f7a');
  bg.addColorStop(1, '#172e38');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.scale(w / 1536, h / 1080);

  const glow = ctx.createRadialGradient(270, 230, 0, 280, 320, 860);
  glow.addColorStop(0, '#a5d4bb');
  glow.addColorStop(0.35, '#73a89a');
  glow.addColorStop(1, '#254b4b00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1536, 1080);

  const ribbons = [
    {
      x: -650,
      y: -145,
      slope: 0.44,
      colors: ['#e4d7ad', '#a6c3ad', '#345f58', '#113e40'],
    },
    {
      x: -290,
      y: 10,
      slope: 0.43,
      colors: ['#f1e1b8', '#b0cdb4', '#3f796e', '#174e50'],
    },
    {
      x: 180,
      y: 170,
      slope: 0.42,
      colors: ['#f1d2a2', '#ddb487', '#769e8c', '#204b4a'],
    },
    {
      x: 705,
      y: 360,
      slope: 0.4,
      colors: ['#f4deb6', '#ccb18b', '#709186', '#143d44'],
    },
  ];
  for (const ribbon of ribbons) {
    ctx.save();
    ctx.translate(ribbon.x, ribbon.y);
    ctx.rotate(-ribbon.slope);
    const grad = ctx.createLinearGradient(0, -140, 0, 600);
    grad.addColorStop(0, ribbon.colors[0]);
    grad.addColorStop(0.08, ribbon.colors[1]);
    grad.addColorStop(0.33, ribbon.colors[2]);
    grad.addColorStop(0.81, ribbon.colors[3]);
    grad.addColorStop(1, '#0b303800');
    ctx.shadowColor = '#052b3990';
    ctx.shadowBlur = 80;
    ctx.shadowOffsetY = 24;
    ctx.beginPath();
    ctx.moveTo(-900, 900);
    ctx.bezierCurveTo(-150, -100, 320, -310, 840, 0);
    ctx.bezierCurveTo(1230, 235, 1660, 125, 2110, -300);
    ctx.lineTo(2500, 960);
    ctx.lineTo(-900, 1500);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const edge = ctx.createLinearGradient(0, -120, 1250, 80);
    edge.addColorStop(0, '#fcf4d600');
    edge.addColorStop(0.36, '#fff8d69c');
    edge.addColorStop(0.75, '#f6dba55c');
    edge.addColorStop(1, '#cfe9da00');
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-900, 900);
    ctx.bezierCurveTo(-150, -100, 320, -310, 840, 0);
    ctx.bezierCurveTo(1230, 235, 1660, 125, 2110, -300);
    ctx.stroke();
    ctx.restore();
  }
  const vignette = ctx.createLinearGradient(0, 420, 0, 1080);
  vignette.addColorStop(0, '#092b3200');
  vignette.addColorStop(1, '#082d3c80');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1536, 1080);
  ctx.restore();
}

function landscape(
  ctx: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  photo: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1000, h / 720);
  ctx.beginPath();
  ctx.rect(0, 0, 1000, 720);
  ctx.clip();
  const index = ((photo % 3) + 3) % 3;
  const palettes = [
    [
      '#aac2c3',
      '#e7e0c9',
      '#f0d6a1',
      '#b3c3b8',
      '#78938b',
      '#486d69',
      '#264e50',
      '#142f39',
    ],
    [
      '#526880',
      '#b6a8ac',
      '#ebc4a6',
      '#a3a7b4',
      '#6f7f92',
      '#455d79',
      '#2d445c',
      '#152d42',
    ],
    [
      '#c9d9d4',
      '#eef0dc',
      '#efd5a7',
      '#abb9a2',
      '#7e9478',
      '#56765e',
      '#2d5147',
      '#153b36',
    ],
  ];
  const p = palettes[index];
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, p[0]);
  sky.addColorStop(0.72, p[1]);
  sky.addColorStop(1, p[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1000, 720);
  const sunX = [730, 260, 690][index];
  const halo = ctx.createRadialGradient(sunX, 225, 8, sunX, 225, 195);
  halo.addColorStop(0, '#fff0c2b0');
  halo.addColorStop(1, '#ffdeb700');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 1000, 440);
  ctx.fillStyle = '#fff5d8';
  ctx.beginPath();
  ctx.arc(sunX, 225, index === 1 ? 27 : 20, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 5; layer++) {
    const baseline = 285 + layer * 39;
    const amplitude = 53 + layer * 17;
    ctx.beginPath();
    ctx.moveTo(-30, 510);
    for (let px = -30; px <= 1030; px += 5) {
      const n =
        Math.sin(px / (96 + layer * 13) + layer * 1.1 + index * 2) * 0.58 +
        Math.sin(px / 47 + layer * 2.3) * 0.2 +
        Math.sin(px / 21 + layer) * 0.07;
      ctx.lineTo(px, baseline - n * amplitude);
    }
    ctx.lineTo(1030, 520);
    ctx.closePath();
    const mountain = ctx.createLinearGradient(0, baseline - amplitude, 0, 520);
    mountain.addColorStop(0, p[3 + layer]);
    mountain.addColorStop(1, layer < 3 ? p[4] : p[7]);
    ctx.fillStyle = mountain;
    ctx.fill();
  }

  const water = ctx.createLinearGradient(0, 468, 0, 720);
  water.addColorStop(0, p[4]);
  water.addColorStop(0.43, p[5]);
  water.addColorStop(1, p[7]);
  ctx.fillStyle = water;
  ctx.fillRect(0, 465, 1000, 255);
  for (let i = 0; i < 94; i++) {
    const yy = 472 + i * 2.6;
    const spread = 28 + i * 1.8;
    ctx.globalAlpha = 0.03 + Math.sin(i * 7.1) * 0.025;
    ctx.strokeStyle = '#fff1c8';
    ctx.lineWidth = 1.5 + i / 120;
    ctx.beginPath();
    ctx.moveTo(sunX - spread + Math.sin(i * 5.2) * 15, yy);
    ctx.lineTo(sunX + spread + Math.cos(i * 2.6) * 19, yy);
    ctx.stroke();
    ctx.globalAlpha = 0.09;
    const length = 18 + ((i * 71) % 140);
    const xx = (i * 173) % 1000;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx + length, yy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Small pines add scale to the receding mountain silhouettes.
  ctx.fillStyle = p[7];
  for (let i = 0; i < 90; i++) {
    const px = i * 13 - 70;
    const py = 494 + Math.sin(px / 160 + index) * 27;
    const height = 15 + (Math.sin(i * 10) + 1) * 19;
    if (px > 180 && px < 780) continue;
    ctx.beginPath();
    ctx.moveTo(px, py - height);
    ctx.lineTo(px - height * 0.2, py);
    ctx.lineTo(px + height * 0.2, py);
    ctx.closePath();
    ctx.fill();
  }
  const mist = ctx.createLinearGradient(0, 405, 0, 500);
  mist.addColorStop(0, '#e9e5c900');
  mist.addColorStop(0.48, '#e3d7b529');
  mist.addColorStop(1, '#e9e5c900');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 400, 1000, 110);
  ctx.fillStyle = '#112e34';
  ctx.beginPath();
  ctx.moveTo(476, 588);
  ctx.quadraticCurveTo(507, 598, 538, 588);
  ctx.lineTo(526, 603);
  ctx.lineTo(489, 603);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#17323a';
  ctx.beginPath();
  ctx.moveTo(508, 591);
  ctx.lineTo(508, 574);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(508, 568, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function appIcon(
  ctx: Context,
  app: DemoApp,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 7;
  ctx.shadowColor = '#102e3c30';
  roundRect(ctx, x, y, size, size, size * 0.235, '#fffdf5');
  ctx.shadowColor = 'transparent';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.034;
  if (app === 'read') {
    ctx.strokeStyle = '#386353';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.5, y + size * 0.31);
    ctx.quadraticCurveTo(
      x + size * 0.28,
      y + size * 0.18,
      x + size * 0.2,
      y + size * 0.29
    );
    ctx.lineTo(x + size * 0.2, y + size * 0.71);
    ctx.quadraticCurveTo(
      x + size * 0.34,
      y + size * 0.62,
      x + size * 0.5,
      y + size * 0.74
    );
    ctx.quadraticCurveTo(
      x + size * 0.66,
      y + size * 0.62,
      x + size * 0.8,
      y + size * 0.71
    );
    ctx.lineTo(x + size * 0.8, y + size * 0.29);
    ctx.quadraticCurveTo(
      x + size * 0.72,
      y + size * 0.18,
      x + size * 0.5,
      y + size * 0.31
    );
    ctx.lineTo(x + size * 0.5, y + size * 0.73);
    ctx.stroke();
  } else if (app === 'photos') {
    const colors = [
      '#e39464',
      '#ddb977',
      '#adbe8c',
      '#74a790',
      '#779fac',
      '#7d91b0',
      '#ad92ad',
      '#d79b99',
    ];
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.rotate((Math.PI * i) / 4);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.17, size * 0.12, size * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff3d9';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size * 0.105, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e7bc6f';
    ctx.fillRect(x, y + size * 0.23, size, size * 0.18);
    ctx.strokeStyle = '#a39c87';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + size * 0.2, y + size * (0.52 + i * 0.13));
      ctx.lineTo(x + size * 0.8, y + size * (0.52 + i * 0.13));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function homeScreen(ctx: Context, w: number, zh: boolean, t: Text) {
  silkWallpaper(ctx, w, 1080);
  chrome(ctx, w, true, true);
  label(
    ctx,
    zh ? '9月15日 星期二' : t('Tuesday, September 15'),
    w / 2,
    191,
    30,
    '#eef5e9',
    500,
    SANS,
    'center'
  );
  label(
    ctx,
    '9:41',
    w / 2,
    355,
    w > 1000 ? 190 : 177,
    '#f1f5e8',
    300,
    SANS,
    'center'
  );
  label(
    ctx,
    zh ? '留一点空间，给自己。' : t('A little room for possibility.'),
    w / 2,
    420,
    25,
    '#d2e1d4',
    400,
    SANS,
    'center'
  );

  const iconSize = w > 1000 ? 116 : 112;
  const apps: DemoApp[] = ['read', 'photos', 'notes'];
  const names = zh
    ? ['读一会儿', '光影集', '备忘录']
    : [t('Journal'), t('Gallery'), t('Notes')];
  roundRect(ctx, w * 0.13, 724, w * 0.74, 198, 44, '#dceae71c');
  for (let i = 0; i < 3; i++) {
    const center = w * (0.255 + i * 0.245);
    appIcon(ctx, apps[i], center - iconSize / 2, 748, iconSize);
    label(ctx, names[i], center, 900, 22, '#f9f9ee', 500, SANS, 'center');
  }
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w / 2 - 15 + i * 15, 976, 3.3, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#ffffff' : '#ffffff60';
    ctx.fill();
  }
  roundRect(ctx, w / 2 - 83, 1048, 166, 7, 4, '#f2f6ee');
}

function appHeader(ctx: Context, w: number, title: string, trailing: string) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, 1080);
  chrome(ctx, w, false);
  const margin = w > 1000 ? 68 : 48;
  ctx.strokeStyle = '#45645b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  arrow(ctx, margin + 2, 115, -1);
  label(ctx, title, margin + 26, 125, 27, INK, 500);
  label(ctx, trailing, w - margin, 122, 21, '#76827a', 400, SANS, 'right');
  ctx.fillStyle = '#334d391a';
  ctx.fillRect(margin, 153, w - margin * 2, 1);
}

function readingScreen(ctx: Context, w: number, options: ScreenOptions) {
  const zh = options.locale === 'zh';
  const page = ((options.page % 3) + 3) % 3;
  appHeader(
    ctx,
    w,
    zh ? '读一会儿' : 'Journal',
    zh ? '慢一点，刚刚好' : 'THE SLOW ISSUE'
  );
  const titles = zh
    ? ['给生活，多一点空间。', '把目光，留给远方。', '灵感，就在此刻。']
    : [
        'A little\nmore room.',
        'The art of\nlooking up.',
        'Make space\nfor a thought.',
      ];
  const bodies = zh
    ? [
        '有时候，我们需要的只是一点空间。让一张照片完整铺开，让一句话从容落下，让平凡的一天，留下一点值得记住的光。',
        '走出熟悉的路线，沿着湖边慢慢往前。山峰没有催促，微风也没有。世界很大，今天可以慢一点。',
        '好想法不总是准时出现。它可能藏在旅途中的一抹颜色，也可能是一句没说完的话。留一页空白，等它来。',
      ]
    : [
        'Some moments deserve a wider view. A photograph you can disappear into. A story with room to breathe. A quiet corner of an otherwise ordinary day.',
        'Take the longer route. Follow the water for a while. The mountains are in no hurry, and neither are you. There is a whole world just beyond the familiar.',
        'A good idea rarely arrives on schedule. It might be a color you notice on a train, or the beginning of a sentence. Keep a little space for whatever comes next.',
      ];
  const m = w > 1000 ? 78 : 53;
  const textWidth = w > 1000 ? w * 0.41 : w - m * 2;
  const titleSize = w > 1000 ? (zh ? 60 : 76) : zh ? 48 : 66;
  label(
    ctx,
    `0${page + 1}  /  ${zh ? '片刻' : 'PERSPECTIVES'}`,
    m,
    227,
    21,
    '#7f8877',
    500
  );
  if (zh) {
    paragraph(
      ctx,
      titles[page],
      m,
      326,
      textWidth,
      titleSize,
      titleSize * 1.28,
      2,
      INK,
      SERIF
    );
  } else {
    const lines = titles[page].split('\n');
    lines.forEach((line, i) => {
      label(ctx, line, m, 328 + i * 87, titleSize, INK, 400, SERIF);
    });
  }
  if (w > 1000) {
    paragraph(
      ctx,
      bodies[page],
      m,
      513,
      textWidth - 22,
      zh ? 30 : 29,
      45,
      7,
      '#667267',
      SERIF
    );
    label(
      ctx,
      zh ? '向远方，也向内心。' : 'Less hurry. More here.',
      m,
      850,
      24,
      '#7b8475',
      400,
      SERIF
    );
    const photoX = w * 0.535;
    ctx.save();
    roundRect(ctx, photoX, 191, w - photoX - 63, 686, 15);
    ctx.clip();
    landscape(ctx, photoX, 191, w - photoX - 63, 686, page);
    ctx.restore();
    label(
      ctx,
      zh ? '光落在湖面上的时候' : 'Where the light finds you.',
      photoX,
      916,
      19,
      '#7b8475',
      400,
      SERIF
    );
  } else {
    ctx.save();
    roundRect(ctx, m, 457, w - m * 2, 242, 12);
    ctx.clip();
    landscape(ctx, m, 457, w - m * 2, 242, page);
    ctx.restore();
    paragraph(
      ctx,
      bodies[page],
      m,
      752,
      textWidth,
      zh ? 25 : 25,
      36,
      5,
      '#667267',
      SERIF
    );
  }
  ctx.fillStyle = '#334d391a';
  ctx.fillRect(m, 951, w - m * 2, 1);
  ctx.strokeStyle = '#45645b';
  ctx.lineWidth = 3;
  arrow(ctx, m + 10, 993, -1);
  arrow(ctx, w - m - 10, 993, 1);
  label(
    ctx,
    `${String(page + 1).padStart(2, '0')} / 03`,
    w / 2,
    1001,
    22,
    '#788176',
    400,
    SANS,
    'center'
  );
}

function photosScreen(ctx: Context, w: number, options: ScreenOptions) {
  const zh = options.locale === 'zh';
  const photo = ((options.photo % 3) + 3) % 3;
  const names = zh
    ? ['湖上的第一束光', '日落，慢慢来', '山间的呼吸']
    : ['First light', 'After the sun', 'A quieter place'];
  appHeader(ctx, w, zh ? '光影集' : 'Gallery', `0${photo + 1} / 03`);
  const m = w > 1000 ? 66 : 44;
  label(ctx, names[photo], m, 218, w > 1000 ? 42 : 36, INK, 400, SERIF);
  label(
    ctx,
    zh ? '原创光景 · 拖慢时间' : 'AN ORIGINAL STUDY IN LIGHT',
    m,
    257,
    18,
    '#879084',
    500
  );
  ctx.save();
  roundRect(ctx, m, 291, w - m * 2, 513, 15);
  ctx.clip();
  landscape(ctx, m, 291, w - m * 2, 513, photo);
  ctx.restore();
  for (const direction of [-1, 1] as const) {
    const x = direction === -1 ? m + 37 : w - m - 37;
    ctx.beginPath();
    ctx.arc(x, 550, 23, 0, Math.PI * 2);
    ctx.fillStyle = '#102e3445';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffffd9';
    arrow(ctx, x, 550, direction);
  }
  const thumbW = w > 1000 ? 146 : 132;
  const gap = 14;
  const start = w / 2 - (thumbW * 3 + gap * 2) / 2;
  for (let i = 0; i < 3; i++) {
    const x = start + i * (thumbW + gap);
    ctx.save();
    roundRect(ctx, x, 844, thumbW, 94, 9);
    ctx.clip();
    landscape(ctx, x, 844, thumbW, 94, i);
    ctx.restore();
    if (photo === i) {
      roundRect(ctx, x - 5, 839, thumbW + 10, 104, 12);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#648573';
      ctx.stroke();
    }
  }
  label(
    ctx,
    zh
      ? '轻点两侧，看看下一片风景'
      : 'Tap either side to wander a little further',
    w / 2,
    997,
    21,
    '#818c80',
    400,
    SANS,
    'center'
  );
}

function notesScreen(ctx: Context, w: number, options: ScreenOptions) {
  const zh = options.locale === 'zh';
  appHeader(
    ctx,
    w,
    zh ? '备忘录' : 'Notes',
    zh ? '只留在此设备' : 'ON THIS DEVICE'
  );
  const m = w > 1000 ? 83 : 56;
  label(
    ctx,
    zh ? '今天的小想法' : 'A thought for today',
    m,
    241,
    w > 1000 ? 58 : 48,
    INK,
    400,
    SERIF
  );
  label(
    ctx,
    zh ? '9月15日  ·  私人手记' : 'SEPTEMBER 15  ·  PERSONAL NOTE',
    m,
    286,
    20,
    '#8b907f',
    500
  );
  const lineWidth = w - m * 2;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#a8b19a29';
    ctx.fillRect(m, 401 + i * 62, lineWidth, 1);
  }
  const defaultNote = zh
    ? '给自己留一点时间。\n去看一片新的风景，\n记住一个转瞬即逝的念头。\n\n今天，从这里开始。'
    : 'Leave a little room in the day.\nFind somewhere new to wander.\nWrite down the thought before it goes.\n\nBegin here.';
  paragraph(
    ctx,
    options.note,
    m + 5,
    386,
    lineWidth - 20,
    w > 1000 ? 34 : 29,
    62,
    8,
    '#5a6b5c',
    SERIF
  );
  roundRect(ctx, m, 920, zh ? 209 : 205, 61, 30, '#e7eadb');
  label(
    ctx,
    zh ? '写下你的想法' : 'Make it yours',
    m + 102,
    960,
    24,
    '#466451',
    500,
    SANS,
    'center'
  );
  label(
    ctx,
    zh ? '轻点编辑 · 自动保存在本机' : 'Tap to edit · Saved locally',
    w - m,
    960,
    20,
    '#8a9283',
    400,
    SANS,
    'right'
  );
}

export function createScreenTexture(options: ScreenOptions): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = options.outer ? 768 : 1536;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('A 2D canvas is required for the demo display.');
  switch (options.app) {
    case 'home':
      homeScreen(
        ctx,
        canvas.width,
        options.locale === 'zh',
        options.text ?? ((key) => key)
      );
      break;
    case 'read':
      readingScreen(ctx, canvas.width, options);
      break;
    case 'photos':
      photosScreen(ctx, canvas.width, options);
      break;
    case 'notes':
      notesScreen(ctx, canvas.width, options);
      break;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  return texture;
}

export function screenAction(
  app: DemoApp,
  outer: boolean,
  uv: { x: number; y: number }
): ScreenAction {
  const x = uv.x;
  const y = 1 - uv.y;
  if (x < 0 || x > 1 || y < 0 || y > 1) return null;
  if (y > 0.955) return 'home';
  if (app !== 'home' && x < (outer ? 0.32 : 0.2) && y < 0.148) {
    return 'home';
  }
  if (app === 'home' && y > 0.65 && y < 0.87) {
    if (x > 0.14 && x < 0.38) return 'read';
    if (x >= 0.38 && x < 0.62) return 'photos';
    if (x >= 0.62 && x < 0.86) return 'notes';
  }
  if (app === 'read' && y > 0.875 && y < 0.955) {
    if (x < 0.35) return 'previous';
    if (x > 0.65) return 'next';
  }
  if (app === 'photos' && y > 0.27 && y < 0.9) {
    if (x < 0.45) return 'previous';
    if (x > 0.55) return 'next';
  }
  if (app === 'notes' && y > 0.2 && y < 0.92) return 'edit';
  return null;
}
