// Keep the navigation mark, SVG favicon, legacy ICO and Apple touch icon in sync.
const fs = require('node:fs/promises');
const { createRequire } = require('node:module');
const nextRequire = createRequire(require.resolve('next/package.json'));
const sharp = nextRequire('sharp');
async function main() {
  const svg = await fs.readFile('public/guide/brand-mark.svg');
  await fs.writeFile('src/app/icon.svg', svg);
  await sharp(svg).resize(180, 180).png().toFile('src/app/apple-icon.png');
  const sizes = [16, 32, 48];
  const frames = await Promise.all(
    sizes.map((size) => sharp(svg).resize(size, size).png().toBuffer())
  );
  const header = Buffer.alloc(6 + frames.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = header.length;
  frames.forEach((frame, index) => {
    const entry = 6 + index * 16;
    header[entry] = sizes[index];
    header[entry + 1] = sizes[index];
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(frame.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += frame.length;
  });
  await fs.writeFile('src/app/favicon.ico', Buffer.concat([header, ...frames]));
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
