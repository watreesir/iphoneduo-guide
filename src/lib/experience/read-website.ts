import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { connect, isIP } from 'node:net';
import tls from 'node:tls';
import type { ClientRequest, IncomingMessage } from 'node:http';

function publicAddress(address: string) {
  if (isIP(address) !== 4) return false;
  const [a, b] = address.split('.').map(Number);
  return !(
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && [0, 2, 168].includes(b)) ||
    (a === 198 && [18, 19, 51].includes(b)) ||
    (a === 203 && b === 0)
  );
}

function isFakeIp(address: string) {
  const [a, b] = address.split('.').map(Number);
  return a === 198 && (b === 18 || b === 19);
}

function localProxyPorts() {
  const ports: number[] = [];
  const env =
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.ALL_PROXY ||
    process.env.all_proxy;
  if (env) {
    try {
      const proxy = new URL(env.includes('://') ? env : `http://${env}`);
      if (
        (proxy.hostname === '127.0.0.1' || proxy.hostname === 'localhost') &&
        proxy.port
      )
        ports.push(Number(proxy.port));
    } catch {
      // Ignore malformed proxy URLs and keep scanning local defaults.
    }
  }
  ports.push(7897, 7890, 7893, 6152, 7891, 1080);
  return [...new Set(ports.filter((port) => port > 0 && port < 65536))];
}

let cachedProxyPort: number | undefined;

function connectProxy(hostname: string, port: number) {
  return new Promise<tls.TLSSocket>((resolve, reject) => {
    const socket = connect({ host: '127.0.0.1', port });
    const fail = (error: Error) => {
      socket.destroy();
      reject(error);
    };
    const timer = setTimeout(
      () => fail(new Error('The website took too long to respond.')),
      2500
    );
    let header = Buffer.alloc(0);
    socket.once('error', fail);
    socket.once('connect', () => {
      socket.write(
        `CONNECT ${hostname}:443 HTTP/1.1\r\nHost: ${hostname}:443\r\n\r\n`
      );
    });
    socket.on('data', (chunk: Buffer) => {
      header = Buffer.concat([header, chunk]);
      const split = header.indexOf('\r\n\r\n');
      if (split < 0) return;
      socket.removeAllListeners('data');
      if (!/^HTTP\/1\.[01] 200/i.test(header.subarray(0, split).toString())) {
        fail(new Error('This address is not supported.'));
        return;
      }
      const tlsSocket = tls.connect({ socket, servername: hostname }, () => {
        clearTimeout(timer);
        resolve(tlsSocket);
      });
      tlsSocket.once('error', fail);
    });
  });
}

async function tlsThroughLocalProxy(hostname: string) {
  const ports = cachedProxyPort ? [cachedProxyPort] : localProxyPorts();
  for (const port of ports) {
    try {
      const socket = await connectProxy(hostname, port);
      cachedProxyPort = port;
      return socket;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (!/ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH/i.test(message))
        throw publicFetchError(error);
    }
  }
  throw new Error('This address is not supported.');
}

function publicFetchError(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  if (
    /socket disconnected|TLS|ECONNRESET|certificate|ENOTFOUND|getaddrinfo/i.test(
      message
    )
  )
    return new Error(
      'This page could not be read. Try a public article or upload screenshots.'
    );
  return error instanceof Error
    ? error
    : new Error('Unable to read this webpage.');
}

function collectHtml(
  req: ClientRequest,
  res: IncomingMessage,
  url: URL,
  redirects: number,
  resolve: (html: string) => void,
  reject: (error: Error) => void
) {
  if (
    [301, 302, 303, 307, 308].includes(res.statusCode || 0) &&
    res.headers.location
  ) {
    res.resume();
    readWebsite(new URL(res.headers.location, url), redirects + 1).then(
      resolve,
      reject
    );
    return;
  }
  if (
    res.statusCode !== 200 ||
    !res.headers['content-type']?.includes('text/html')
  ) {
    res.resume();
    reject(
      new Error(
        'This page could not be read. Try a public article or upload screenshots.'
      )
    );
    return;
  }
  const chunks: Buffer[] = [];
  let bytes = 0;
  res.on('data', (chunk: Buffer) => {
    bytes += chunk.length;
    if (bytes > 1_500_000) {
      req.destroy(new Error('Page is too large. Try a shorter page.'));
      return;
    }
    chunks.push(chunk);
  });
  res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  res.on('error', reject);
}

export async function readWebsite(url: URL, redirects = 0): Promise<string> {
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    (url.port && url.port !== '443') ||
    redirects > 3
  )
    throw new Error('Use a public HTTPS webpage.');
  const hostname = url.hostname.toLowerCase();
  if (
    isIP(hostname) ||
    !hostname.includes('.') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  )
    throw new Error('Use a public website domain.');
  const records = await lookup(hostname, { family: 4, all: true });
  const fakeIpOnly =
    records.length > 0 && records.every((r) => isFakeIp(r.address));
  if (fakeIpOnly && process.env.NODE_ENV === 'development')
    return readThroughProxy(url, redirects);
  if (!records.length || records.some((r) => !publicAddress(r.address)))
    throw new Error('This address is not supported.');
  return new Promise((resolve, reject) => {
    const req = httpsRequest(
      url,
      {
        method: 'GET',
        family: 4,
        headers: {
          'User-Agent': 'DuoStudio/1.0 (public page preview)',
          Accept: 'text/html',
        },
        lookup: (_host, _options, callback) =>
          callback(null, records[0].address, 4),
      },
      (res) => collectHtml(req, res, url, redirects, resolve, reject)
    );
    const timer = setTimeout(
      () => req.destroy(new Error('The website took too long to respond.')),
      6500
    );
    req.on('close', () => clearTimeout(timer));
    req.on('error', reject);
    req.end();
  });
}

function readThroughProxy(url: URL, redirects: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const fail = (error: unknown) => reject(publicFetchError(error));
    void tlsThroughLocalProxy(url.hostname.toLowerCase()).then((socket) => {
      const req = httpRequest(
        {
          hostname: url.hostname,
          port: 443,
          path: `${url.pathname}${url.search}`,
          method: 'GET',
          headers: {
            'User-Agent': 'DuoStudio/1.0 (public page preview)',
            Accept: 'text/html',
            Host: url.hostname,
          },
          createConnection: () => socket,
        },
        (res) => collectHtml(req, res, url, redirects, resolve, fail)
      );
      const timer = setTimeout(
        () => req.destroy(new Error('The website took too long to respond.')),
        6500
      );
      req.on('close', () => clearTimeout(timer));
      req.on('error', fail);
      req.end();
    }, fail);
  });
}
