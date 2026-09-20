export const filmPoses = [
  {
    id: 'cover',
    en: 'The cover',
    zh: '封面',
    angle: 0,
    tilt: -0.09,
    turn: 0.22,
    roll: -0.05,
  },
  {
    id: 'reveal',
    en: 'The reveal',
    zh: '展开揭晓',
    angle: 110,
    tilt: -0.15,
    turn: 0.35,
    roll: -0.12,
  },
  {
    id: 'wide',
    en: 'Wide open',
    zh: '全景',
    angle: 180,
    tilt: 0.08,
    turn: -0.2,
    roll: 0.03,
  },
  {
    id: 'portrait',
    en: 'A new perspective',
    zh: '换个角度',
    angle: 180,
    tilt: -0.06,
    turn: 0.18,
    roll: Math.PI / 2,
  },
  {
    id: 'seated',
    en: 'Take a seat',
    zh: '桌面时刻',
    angle: 100,
    tilt: -0.45,
    turn: 0.6,
    roll: -0.15,
  },
  {
    id: 'finale',
    en: 'One last look',
    zh: '片尾',
    angle: 0,
    tilt: 0.07,
    turn: -0.28,
    roll: 0.08,
  },
] as const;
export type FilmPose = {
  angle: number;
  tilt: number;
  turn: number;
  roll: number;
};
export type FilmTemplate = 'tour' | 'reveal' | 'loop';
export const sequences: Record<FilmTemplate, number[]> = {
  tour: [0, 1, 2, 3, 4, 5],
  reveal: [0, 1, 2, 2, 5],
  loop: [0, 1, 2, 1, 0],
};
export function filmFrame(progress: number, template: FilmTemplate) {
  const sequence = sequences[template];
  const position = Math.min(1, Math.max(0, progress)) * (sequence.length - 1);
  const step = Math.floor(position);
  const local = position - step;
  // Hold each composed shot before travelling to the next one.
  const t = Math.min(1, Math.max(0, (local - 0.38) / 0.62));
  const ease = t * t * (3 - 2 * t);
  const from = filmPoses[sequence[step]];
  const to = filmPoses[sequence[Math.min(step + 1, sequence.length - 1)]];
  const mix = (a: number, b: number) => a + (b - a) * ease;
  return {
    shot: sequence[ease < 0.5 ? step : Math.min(step + 1, sequence.length - 1)],
    pose: {
      angle: mix(from.angle, to.angle),
      tilt: mix(from.tilt, to.tilt),
      turn: mix(from.turn, to.turn),
      roll: mix(from.roll, to.roll),
    },
  };
}
export type FilmAsset = {
  id: string;
  name: string;
  url: string;
  kind: 'image' | 'video';
  source: HTMLImageElement | HTMLVideoElement;
  width: number;
  height: number;
};
export type FilmCrop = {
  fit: 'cover' | 'contain';
  zoom: number;
  x: number;
  y: number;
};
export function fittedMediaRect(
  canvasWidth: number,
  canvasHeight: number,
  mediaWidth: number,
  mediaHeight: number,
  crop: FilmCrop
) {
  const rotate =
    canvasWidth > canvasHeight && mediaWidth > 0 && mediaHeight > mediaWidth;
  const fittedWidth = rotate ? mediaHeight : mediaWidth;
  const fittedHeight = rotate ? mediaWidth : mediaHeight;
  const scale =
    (crop.fit === 'cover'
      ? Math.max(canvasWidth / fittedWidth, canvasHeight / fittedHeight)
      : Math.min(canvasWidth / fittedWidth, canvasHeight / fittedHeight)) *
    crop.zoom;
  const width = fittedWidth * scale;
  const height = fittedHeight * scale;
  return {
    rotate,
    x: (canvasWidth - width) / 2 + (crop.x * canvasWidth) / 2,
    y: (canvasHeight - height) / 2 + (crop.y * canvasHeight) / 2,
    width,
    height,
  };
}
export function drawFilmAsset(
  context: CanvasRenderingContext2D,
  asset: FilmAsset | undefined,
  crop: FilmCrop,
  title: string,
  subtitle: string,
  storyLabel = 'DUO / YOUR STORY'
) {
  const { width, height } = context.canvas;
  context.fillStyle = '#101820';
  context.fillRect(0, 0, width, height);
  if (asset) {
    const rect = fittedMediaRect(
      width,
      height,
      asset.width,
      asset.height,
      crop
    );
    if (rect.rotate) {
      context.save();
      context.translate(rect.x + rect.width / 2, rect.y + rect.height / 2);
      context.rotate(Math.PI / 2);
      context.drawImage(
        asset.source,
        -rect.height / 2,
        -rect.width / 2,
        rect.height,
        rect.width
      );
      context.restore();
    } else
      context.drawImage(asset.source, rect.x, rect.y, rect.width, rect.height);
    return;
  }
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#113a48');
  gradient.addColorStop(0.5, '#487c7a');
  gradient.addColorStop(1, '#e7d1ae');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#ffffff26';
  context.lineWidth = width * 0.003;
  for (let i = 0; i < 9; i++) {
    context.beginPath();
    context.ellipse(
      width * 0.72,
      height * 0.8,
      width * (0.15 + i * 0.055),
      height * 0.55,
      -0.5,
      0,
      Math.PI * 2
    );
    context.stroke();
  }
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.font = `500 ${width * 0.034}px system-ui`;
  context.fillText(storyLabel, width / 2, height * 0.16);
  context.font = `600 ${width * 0.115}px Georgia`;
  context.fillText(title.slice(0, 22), width / 2, height * 0.45, width * 0.86);
  context.font = `400 ${width * 0.038}px system-ui`;
  context.fillText(
    subtitle.slice(0, 45),
    width / 2,
    height * 0.56,
    width * 0.82
  );
}
