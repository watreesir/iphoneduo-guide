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
  'padding',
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
    '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1012">' +
    `<foreignObject width="1440" height="1012">${xhtml}</foreignObject></svg>`;
  const image = new Image();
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
  canvas.width = 1440;
  canvas.height = 1012;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('preview');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 1440, 1012);
  context.drawImage(image, 0, 0, 1440, 1012);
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
  frame.style.cssText =
    'position:fixed;left:0;top:0;width:1440px;height:1012px;border:0;opacity:0.01;pointer-events:none;z-index:0;';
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
    const body = frame.contentDocument?.body;
    if (!body) throw new Error('preview');
    const clone = body.cloneNode(true);
    if (!isHtmlElement(clone)) throw new Error('preview');
    inlineStyles(body, clone, { nodes: 1800 });
    clone.style.width = '1440px';
    clone.style.height = '1012px';
    clone.style.margin = '0';
    clone.style.overflow = 'hidden';
    return await svgToFile(toXhtml(clone), signal);
  } finally {
    frame.remove();
  }
}
