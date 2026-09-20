import { EventEmitter } from 'node:events';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mock = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }));
vi.mock('node:dns/promises', () => ({ lookup: mock.lookup }));
vi.mock('node:https', () => ({ request: mock.request }));
import { POST } from '@/app/api/experience/website/route';
const address = '93.184.216.34';
let html =
  '<html><head><title>Example &amp; Co</title></head><body><h1>A new beginning</h1><p>A story worth sharing.</p><h2>The details</h2><p>Made by you.</p></body></html>';
let responseStatus = 200;
let location: string | undefined;
beforeEach(() => {
  vi.clearAllMocks();
  responseStatus = 200;
  location = undefined;
  mock.lookup.mockResolvedValue([{ address, family: 4 }]);
  mock.request.mockImplementation((_url, _options, callback) => {
    const request = new EventEmitter() as EventEmitter & {
      end: () => void;
      destroy: (error: Error) => void;
    };
    request.end = () =>
      queueMicrotask(() => {
        const response = new EventEmitter() as EventEmitter & {
          headers: Record<string, string | undefined>;
          statusCode: number;
          resume: () => void;
        };
        response.statusCode = responseStatus;
        response.headers = { 'content-type': 'text/html', location };
        response.resume = () => {};
        callback(response);
        response.emit('data', Buffer.from(html));
        response.emit('end');
        request.emit('close');
      });
    request.destroy = (error) => {
      request.emit('error', error);
      request.emit('close');
    };
    return request;
  });
});
const call = (url: string) =>
  POST(
    new Request('https://iphoneduo.io/api/experience/website', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    })
  );
describe('website story boundary', () => {
  it('reads public content and pins the validated address to HTTPS', async () => {
    const response = await call('https://example.com');
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.title).toBe('Example & Co');
    expect(body.sections).toHaveLength(2);
    expect(body.html).toContain('<base href="https://example.com/">');
    expect(body.html).not.toMatch(/<script/i);
    const options = mock.request.mock.calls[0][1];
    expect(options.family).toBe(4);
    const callback = vi.fn();
    options.lookup('example.com', {}, callback);
    expect(callback).toHaveBeenCalledWith(null, address, 4);
  });
  it('rejects every private, link-local, loopback or mixed DNS answer before connecting', async () => {
    for (const ip of [
      '127.0.0.1',
      '10.1.2.3',
      '169.254.169.254',
      '172.16.2.1',
      '192.168.1.1',
      '198.18.0.1',
      '100.64.1.1',
    ]) {
      mock.lookup.mockResolvedValue([
        { address, family: 4 },
        { address: ip, family: 4 },
      ]);
      expect((await call('https://example.com')).status).toBe(400);
    }
    expect(mock.request).not.toHaveBeenCalled();
  });
  it('does not follow a redirect into a private address', async () => {
    responseStatus = 302;
    location = 'https://127.0.0.1/secret';
    expect((await call('https://example.com')).status).toBe(400);
    expect(mock.request).toHaveBeenCalledTimes(1);
  });
  it('rejects cross-origin calls and oversized chunked request bodies', async () => {
    expect(
      (
        await POST(
          new Request('https://iphoneduo.io/api/experience/website', {
            method: 'POST',
            headers: { Origin: 'https://elsewhere.test' },
            body: '{}',
          })
        )
      ).status
    ).toBe(403);
    expect(
      (
        await POST(
          new Request('https://iphoneduo.io/api/experience/website', {
            method: 'POST',
            body: 'x'.repeat(5000),
          })
        )
      ).status
    ).toBe(400);
    expect(mock.lookup).not.toHaveBeenCalled();
  });
  it('reports access checkpoints instead of creating fake content cards', async () => {
    const previous = html;
    html = '<title>Vercel Security Checkpoint</title><h1>Verify</h1>';
    expect((await call('https://example.com')).status).toBe(400);
    html = previous;
  });
  it('keeps page layout for the phone screen and strips scripts', async () => {
    html =
      '<html><head><title>Studio</title><script>window.x=1</script></head><body onload="x()"><h1>Hello</h1><p>Visible page.</p></body></html>';
    const response = await call('https://example.com/path');
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.html).toContain('<h1>Hello</h1>');
    expect(body.html).not.toMatch(/<script/i);
    expect(body.html).not.toMatch(/onload=/i);
  });
});
