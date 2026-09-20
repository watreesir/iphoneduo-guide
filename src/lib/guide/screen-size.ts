// Standard rectangular diagonals and pixel dimensions, Apple specs, 2026-09-16.
export const comparisonScreens = [
  { name: 'Duo · inner', diagonal: 7.58, longPixels: 2670, shortPixels: 1878 },
  { name: 'Duo · outer', diagonal: 5.36, longPixels: 2034, shortPixels: 1398 },
  {
    name: 'iPhone 18 Pro Max',
    diagonal: 6.86,
    longPixels: 2868,
    shortPixels: 1320,
  },
  {
    name: 'iPad mini (A17 Pro)',
    diagonal: 8.3,
    longPixels: 2266,
    shortPixels: 1488,
  },
] as const;

export function fitVideo(
  screen: { diagonal: number; longPixels: number; shortPixels: number },
  ratio: number,
  portrait = false
) {
  const scale =
    screen.diagonal / Math.hypot(screen.longPixels, screen.shortPixels);
  const width = (portrait ? screen.shortPixels : screen.longPixels) * scale;
  const height = (portrait ? screen.longPixels : screen.shortPixels) * scale;
  const videoWidth = Math.min(width, height * ratio);
  const videoHeight = videoWidth / ratio;
  return {
    width,
    height,
    videoWidth,
    videoHeight,
    area: videoWidth * videoHeight,
    diagonal: Math.hypot(videoWidth, videoHeight),
    fill: (videoWidth * videoHeight) / (width * height),
  };
}
