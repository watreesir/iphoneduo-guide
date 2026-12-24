import { websiteApi } from './website-api';
function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

function waitForLoad(target: HTMLImageElement | HTMLLinkElement) {
  return new Promise<void>((resolve) => {
    if ('complete' in target && target.complete) {
      resolve();
      return;
    }
    if ('sheet' in target && target.rel === 'stylesheet' && target.sheet) {
      resolve();
      return;
    }
    target.addEventListener('load', () => resolve(), { once: true });
    target.addEventListener('error', () => resolve(), { once: true });
  });
}

const STYLE_PROPS = [
  'display',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'z-index',
  'float',
  'clear',
  'width',
  'height',
  'min-width',
  'min-height',
  'max-width',
  'max-height',
  'box-sizing',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-radius',
  'overflow',
  'overflow-x',
  'overflow-y',
  'background',
  'background-color',
  'background-image',
  'background-size',
  'background-position',
  'background-repeat',
  'color',
  'opacity',
  'visibility',
  'font',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-decoration',
  'text-transform',
  'white-space',
  'word-break',
  'overflow-wrap',
  'vertical-align',
  'flex-direction',
  'flex-wrap',
  'justify-content',
  'align-items',
  'align-content',
  'align-self',
  'gap',
  'flex',
  'grid-template-columns',
  'grid-template-rows',
  'object-fit',
  'object-position',
  'list-style',
  'box-shadow',
  'transform',
  'transform-origin',
  'filter',
] as const;

function isHtmlElement(node: Node): node is HTMLElement {
  return node.nodeType === 1 && 'style' in node;
}

const CAPTURE_WIDTH = 1440;
const CAPTURE_HEIGHT = 1012;

// Desktop pages often sit in a max-width column. Map that column onto the
// inner screen so landscape playback is filled and centered, not left-aligned.
export function pageFitTransform(
  left: number,
  width: number,
  canvasWidth = CAPTURE_WIDTH
) {
  if (width < canvasWidth * 0.42 || width >= canvasWidth * 0.88) return null;
  const scale = canvasWidth / width;
  return { x: -left * scale, y: 0, scale };
}

function mainColumn(doc: Document) {
  let best: DOMRect | null = null;
  for (const node of doc.body.querySelectorAll('*')) {
    const rect = node.getBoundingClientRect();
    if (rect.height < 120 || rect.bottom <= 40 || rect.top >= CAPTURE_HEIGHT)
      continue;
    const ratio = rect.width / CAPTURE_WIDTH;
    if (ratio < 0.42 || ratio > 0.86) continue;
    if (!best || rect.width * rect.height > best.width * best.height)
      best = rect;
  }
  return best;
}

function fitPage(clone: HTMLElement, doc: Document) {
  const column = mainColumn(doc);
  const fit = column && pageFitTransform(column.left, column.width);
  if (!fit) return;
  clone.style.transformOrigin = '0 0';
  clone.style.transform = `translate(${fit.x}px, ${fit.y}px) scale(${fit.scale})`;
}

// A rasterized SVG cannot reach the network, so every picture the capture keeps
// has to travel back through our reader and land in the markup as a data URL.
const MEDIA_LIMIT = 16;
const MEDIA_BUDGET = 15000;
const MEDIA_BYTES = 6_000_000;
type MediaTarget = { url: string; frame: boolean };

function absolute(value: string | null | undefined, base: string) {
  if (!value) return '';
  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function pictureUrl(image: HTMLImageElement) {
  if (image.currentSrc) return image.currentSrc;
  if (image.getAttribute('src')) return image.src;
  // Lazy images never loaded, so read the candidates they left behind.
  const widest = (image.getAttribute('srcset') || '')
    .split(',')
    .map((part) => part.trim().split(/\s+/)[0])
    .filter(Boolean)
    .at(-1);
  return absolute(
    widest ||
      image.getAttribute('data-src') ||
      image.getAttribute('data-original'),
    image.ownerDocument.baseURI
  );
}

function visibleMedia(doc: Document) {
  const targets: MediaTarget[] = [];
  const ranked = [
    ...doc.querySelectorAll<HTMLImageElement | HTMLVideoElement>('img, video'),
  ]
    .map((node) => ({ node, rect: node.getBoundingClientRect() }))
    // Only what the capture frame actually shows is worth fetching.
    .filter(
      ({ rect }) =>
        rect.width >= 16 &&
        rect.height >= 16 &&
        rect.top < CAPTURE_HEIGHT &&
        rect.bottom > 0 &&
        rect.left < CAPTURE_WIDTH &&
        rect.right > 0
    )
    .sort(
      (a, b) => b.rect.width * b.rect.height - a.rect.width * a.rect.height
    );
  for (const { node, rect } of ranked) {
    if (targets.length >= MEDIA_LIMIT) break;
    // These nodes live in the frame, so their constructors are not ours.
    const video =
      node.tagName === 'VIDEO' ? (node as HTMLVideoElement) : undefined;
    const poster = video ? absolute(video.poster, doc.baseURI) : '';
    const url = video
      ? poster || absolute(video.currentSrc || video.src, doc.baseURI)
      : pictureUrl(node as HTMLImageElement);
    if (!url) continue;
    node.setAttribute('data-duo-media', String(targets.length));
    markPlaceholders(node, rect);
    targets.push({ url, frame: Boolean(video) && !poster });
  }
  return targets;
}

// Pages hide their loading shimmer once media arrives. That script is gone, so
// an empty layer sitting over the media would paint across the picture.
function markPlaceholders(node: Element, rect: DOMRect) {
  const view = node.ownerDocument.defaultView;
  if (!view) return;
  for (const sibling of node.parentElement?.children || []) {
    if (sibling === node || sibling.children.length) continue;
    if (sibling.textContent?.trim()) continue;
    const style = view.getComputedStyle(sibling);
    if (style.position !== 'absolute' && style.position !== 'fixed') continue;
    const box = sibling.getBoundingClientRect();
    if (box.width >= rect.width * 0.85 && box.height >= rect.height * 0.85)
      sibling.setAttribute('data-duo-cover', '');
  }
}

async function videoFrame(clip: string, signal?: AbortSignal) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  // Decoding from a blob is far quicker than from the data URL it arrived as.
  const source = URL.createObjectURL(await (await fetch(clip)).blob());
  video.src = source;
  try {
    await Promise.race([
      new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => reject(new Error('preview'));
      }),
      wait(3500, signal).then(() => {
        throw new Error('preview');
      }),
    ]);
    if (!video.videoWidth) return '';
    // The opening frame is often black, so step just past it.
    if (video.duration > 0.6) {
      video.currentTime = Math.min(0.4, video.duration / 3);
      await Promise.race([
        new Promise<void>((resolve) => {
          video.onseeked = () => resolve();
        }),
        wait(1500, signal),
      ]);
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return '';
    context.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(source);
  }
}

// Every picture ends up inside one data URL, so large ones are re-encoded at
// screen size. Small ones stay untouched to keep logos and their transparency.
const SHRINK_ABOVE = 240_000;
const SHRINK_EDGE = 900;
async function shrink(picture: string) {
  if (picture.length < SHRINK_ABOVE) return picture;
  const image = new Image();
  image.src = picture;
  try {
    await image.decode();
  } catch {
    return picture;
  }
  const edge = Math.max(image.naturalWidth, image.naturalHeight);
  if (!edge) return picture;
  const scale = Math.min(1, SHRINK_EDGE / edge);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) return picture;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const smaller = canvas.toDataURL('image/jpeg', 0.85);
  return smaller.length < picture.length ? smaller : picture;
}

async function readAsset(
  url: string,
  clip: 'head' | 'whole' | undefined,
  signal?: AbortSignal
) {
  const response = await fetch(websiteApi('/api/experience/website/asset'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, clip }),
    signal,
  });
  if (!response.ok) return '';
  const { dataUrl } = await response.json();
  return typeof dataUrl === 'string' ? dataUrl : '';
}

async function frameOf(data: string, signal?: AbortSignal) {
  try {
    return data ? await videoFrame(data, signal) : '';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError')
      throw error;
    return '';
  }
}

async function clipFrame(url: string, deadline: number, signal?: AbortSignal) {
  const frame = await frameOf(await readAsset(url, 'head', signal), signal);
  // Clips that keep their index at the end only decode as a whole file, which
  // is worth the wait while there is time left for the rest of the page.
  if (frame || Date.now() + 6000 > deadline) return frame;
  return frameOf(await readAsset(url, 'whole', signal), signal);
}

async function loadMedia(targets: MediaTarget[], signal?: AbortSignal) {
  const pictures = new Map<number, string>();
  const queue = targets.map((target, index) => ({ ...target, index }));
  const deadline = Date.now() + MEDIA_BUDGET;
  let bytes = 0;
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      if (signal?.aborted || Date.now() > deadline || bytes > MEDIA_BYTES)
        return;
      try {
        const picture = await shrink(
          item.frame
            ? await clipFrame(item.url, deadline, signal)
            : await readAsset(item.url, undefined, signal)
        );
        if (!picture) continue;
        bytes += picture.length;
        pictures.set(item.index, picture);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError')
          return;
        // One missing picture should not cost the whole page.
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return pictures;
}

function applyMedia(clone: HTMLElement, pictures: Map<number, string>) {
  for (const cover of [...clone.querySelectorAll('[data-duo-cover]')])
    cover.remove();
  for (const node of [
    ...clone.querySelectorAll<HTMLElement>('[data-duo-media]'),
  ]) {
    const picture = pictures.get(Number(node.getAttribute('data-duo-media')));
    node.removeAttribute('data-duo-media');
    if (!picture) continue;
    // Pages often reveal media with a script we dropped, so undo that. Editing
    // the text keeps the declarations the capture already renders correctly.
    const style = `${node.getAttribute('style') || ''};opacity:1;visibility:visible`;
    const target =
      node.tagName === 'VIDEO'
        ? // A video cannot play in a capture, so its frame becomes a still.
          node.ownerDocument.createElement('img')
        : node;
    if (target !== node) node.replaceWith(target);
    target.removeAttribute('srcset');
    target.removeAttribute('sizes');
    target.setAttribute('style', style);
    target.setAttribute('src', picture);
  }
}

function inlineStyles(
  source: Element,
  clone: Element,
  remaining: { nodes: number }
) {
  if (!isHtmlElement(source) || !isHtmlElement(clone)) return;
  if (remaining.nodes <= 0) return;
  remaining.nodes -= 1;
  const view = source.ownerDocument.defaultView;
  if (!view) return;
  const computed = view.getComputedStyle(source);
  clone.setAttribute(
    'style',
    STYLE_PROPS.map(
      (prop) => `${prop}:${computed.getPropertyValue(prop)}`
    ).join(';')
  );
  const from = source.children;
  const to = clone.children;
  for (let i = 0; i < from.length && i < to.length; i++)
    inlineStyles(from[i], to[i], remaining);
}

function toXhtml(node: HTMLElement) {
  node.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  node
    .querySelectorAll('script, iframe, object, embed, link, style')
    .forEach((el) => {
      el.remove();
    });
  return new XMLSerializer()
    .serializeToString(node)
    .replace(
      /<(img|br|hr|input|meta|source|col|base|area|param|wbr)(\s[^>]*)?>/gi,
      (tag) => (/\/\s*>$/.test(tag) ? tag : `${tag.slice(0, -1)} />`)
    );
}

async function waitForFrame(frame: HTMLIFrameElement, signal?: AbortSignal) {
  const doc = frame.contentDocument;
  if (!doc) throw new Error('preview');
  const images = [...doc.images];
  const sheets = [
    ...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  ];
  await Promise.race([
    Promise.all([...images, ...sheets].map(waitForLoad)),
    wait(2500, signal),
  ]);
  await wait(200, signal);
}

async function svgToFile(xhtml: string, signal?: AbortSignal) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CAPTURE_WIDTH}" height="${CAPTURE_HEIGHT}">` +
    `<foreignObject width="${CAPTURE_WIDTH}" height="${CAPTURE_HEIGHT}">${xhtml}</foreignObject></svg>`;
  const image = new Image();
  // Only a data URL keeps the canvas exportable; a blob URL taints it.
  await Promise.race([
    new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('preview'));
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }),
    wait(6000, signal).then(() => {
      throw new Error('preview');
    }),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = CAPTURE_WIDTH;
  canvas.height = CAPTURE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('preview');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
  context.drawImage(image, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) throw new Error('preview');
  return new File([blob], 'website-preview.png', { type: 'image/png' });
}

export async function rasterizeWebsite(
  html: string,
  signal?: AbortSignal
): Promise<File> {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:0;top:0;width:${CAPTURE_WIDTH}px;min-width:${CAPTURE_WIDTH}px;max-width:${CAPTURE_WIDTH}px;height:${CAPTURE_HEIGHT}px;border:0;opacity:0.01;pointer-events:none;z-index:0;`;
  const loaded = new Promise<void>((resolve, reject) => {
    frame.onload = () => resolve();
    frame.onerror = () => reject(new Error('preview'));
  });
  document.body.appendChild(frame);
  try {
    frame.srcdoc = html;
    await Promise.race([
      loaded,
      wait(6000, signal).then(() => {
        throw new Error('preview');
      }),
    ]);
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    await waitForFrame(frame, signal);
    const doc = frame.contentDocument;
    const body = doc?.body;
    if (!doc || !body) throw new Error('preview');
    const pictures = await loadMedia(visibleMedia(doc), signal);
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const clone = body.cloneNode(true);
    if (!isHtmlElement(clone)) throw new Error('preview');
    inlineStyles(body, clone, { nodes: 1800 });
    applyMedia(clone, pictures);
    clone.style.width = `${CAPTURE_WIDTH}px`;
    clone.style.height = `${CAPTURE_HEIGHT}px`;
    clone.style.margin = '0';
    clone.style.overflow = 'hidden';
    fitPage(clone, doc);
    return await svgToFile(toXhtml(clone), signal);
  } finally {
    frame.remove();
  }
}
