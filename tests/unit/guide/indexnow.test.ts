import {
  authorizeIndexNow,
  INDEXNOW_ENDPOINT,
  indexNowPayload,
  isIndexNowKey,
  parseIndexNowBody,
  postIndexNow,
  selectIndexNowUrls,
} from '@/lib/indexnow';
import { afterEach, describe, expect, test, vi } from 'vitest';

const allowed = ['https://iphoneduo.io/', 'https://iphoneduo.io/zh'];

describe('IndexNow', () => {
  afterEach(() => {
    delete process.env.INDEXNOW_KEY;
    delete process.env.INDEXNOW_SECRET;
  });

  test('accepts protocol keys only', () => {
    expect(isIndexNowKey('abcdef1234567890')).toBe(true);
    expect(isIndexNowKey('short')).toBe(false);
    expect(isIndexNowKey('has_underscore')).toBe(false);
  });

  test('keeps sitemap URLs and drops the rest', () => {
    expect(selectIndexNowUrls(allowed).accepted).toEqual(allowed);
    expect(
      selectIndexNowUrls(allowed, [
        'https://iphoneduo.io/',
        'https://iphoneduo.io/',
        'https://evil.example/',
      ])
    ).toEqual({
      accepted: ['https://iphoneduo.io/'],
      rejected: ['https://evil.example/'],
    });
  });

  test('parses an optional url list', () => {
    expect(parseIndexNowBody('')).toBe('empty');
    expect(parseIndexNowBody('{"host":"iphoneduo.io"}')).toEqual({});
    expect(parseIndexNowBody('{"urls":["https://iphoneduo.io/"]}')).toEqual({
      urls: ['https://iphoneduo.io/'],
    });
    expect(parseIndexNowBody('{"urls":[1]}')).toBe('invalid');
    expect(parseIndexNowBody('not-json')).toBe('invalid');
  });

  test('builds a root key location for the whole host', () => {
    process.env.INDEXNOW_KEY = 'abcdef1234567890';
    expect(
      indexNowPayload(['https://iphoneduo.io/'], 'https://iphoneduo.io/')
    ).toEqual({
      host: 'iphoneduo.io',
      key: 'abcdef1234567890',
      keyLocation: 'https://iphoneduo.io/abcdef1234567890.txt',
      urlList: ['https://iphoneduo.io/'],
    });
    delete process.env.INDEXNOW_KEY;
    expect(
      indexNowPayload(['https://iphoneduo.io/'], 'https://iphoneduo.io')
    ).toBe(undefined);
  });

  test('authorizes the bearer secret', () => {
    process.env.INDEXNOW_SECRET = 'submit-secret';
    expect(authorizeIndexNow('Bearer submit-secret')).toBe(true);
    expect(authorizeIndexNow('Bearer nope')).toBe(false);
    expect(authorizeIndexNow(null)).toBe(false);
    delete process.env.INDEXNOW_SECRET;
    expect(authorizeIndexNow('Bearer submit-secret')).toBe(false);
  });

  test('posts the JSON body to IndexNow', async () => {
    const fetchImpl = vi.fn(async () => new Response('ok', { status: 202 }));
    const payload = {
      host: 'iphoneduo.io',
      key: 'abcdef1234567890',
      keyLocation: 'https://iphoneduo.io/abcdef1234567890.txt',
      urlList: ['https://iphoneduo.io/'],
    };
    const result = await postIndexNow(payload, fetchImpl);
    expect(result).toEqual({ status: 202, body: 'ok' });
    expect(fetchImpl).toHaveBeenCalledWith(
      INDEXNOW_ENDPOINT,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(payload),
      })
    );
  });
});
