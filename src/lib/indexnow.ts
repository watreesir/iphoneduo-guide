import { timingSafeEqual } from 'node:crypto';

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/;
const MAX_URLS = 10_000;
const MAX_BODY_CHARS = 1_000_000;

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export interface IndexNowSelection {
  accepted: string[];
  rejected: string[];
}

export function isIndexNowKey(value: string) {
  return KEY_PATTERN.test(value);
}

export function indexNowKey() {
  const key = process.env.INDEXNOW_KEY?.trim();
  return key && isIndexNowKey(key) ? key : undefined;
}

export function authorizeIndexNow(authorization: string | null) {
  const secret = process.env.INDEXNOW_SECRET;
  if (!secret) return false;
  const header = authorization ?? '';
  const expected = `Bearer ${secret}`;
  const left = Buffer.from(header);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function parseIndexNowBody(
  text: string
): { urls?: string[] } | 'empty' | 'invalid' {
  if (text.length > MAX_BODY_CHARS) return 'invalid';
  if (!text.trim()) return 'empty';
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return 'invalid';
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    return 'invalid';
  const urls = (parsed as { urls?: unknown }).urls;
  if (urls === undefined) return {};
  if (
    !Array.isArray(urls) ||
    urls.length > MAX_URLS ||
    urls.some((url) => typeof url !== 'string')
  )
    return 'invalid';
  return { urls };
}

export function selectIndexNowUrls(
  allowed: readonly string[],
  requested?: readonly string[]
): IndexNowSelection {
  if (!requested) return { accepted: [...allowed], rejected: [] };
  const allow = new Set(allowed);
  const accepted: string[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  for (const url of requested) {
    if (seen.has(url)) continue;
    seen.add(url);
    if (allow.has(url)) accepted.push(url);
    else rejected.push(url);
  }
  return { accepted, rejected };
}

export function indexNowPayload(
  urls: string[],
  origin: string
): IndexNowPayload | undefined {
  const key = indexNowKey();
  if (!key) return undefined;
  const base = origin.replace(/\/$/, '');
  return {
    host: new URL(base).host,
    key,
    keyLocation: `${base}/${key}.txt`,
    urlList: urls,
  };
}

export async function postIndexNow(
  payload: IndexNowPayload,
  fetchImpl: typeof fetch = fetch
) {
  const response = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  return { status: response.status, body: await response.text() };
}
