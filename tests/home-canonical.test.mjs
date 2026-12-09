import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {unstable_getResponseFromNextConfig: match} = require('next/experimental/testing/server');
const loadConfig = require('next/dist/server/config').default;
const {PHASE_PRODUCTION_SERVER} = require('next/constants');
const projectDir = fileURLToPath(new URL('../', import.meta.url));
const nextConfig = await loadConfig(PHASE_PRODUCTION_SERVER, projectDir, {silent: true});

test('main / and www / permanently resolve to the canonical Korean home in one hop', async () => {
  for (const host of ['koreavisalaw.com', 'www.koreavisalaw.com']) {
    const query = 'utm_source=naver&lang=ko&ref=visa%20guide';
    const response = await match({url: `https://${host}/?${query}`, nextConfig});
    assert.equal(response.status, 308);
    const destination = new URL(response.headers.get('location'));
    assert.equal(destination.origin + destination.pathname, 'https://koreavisalaw.com/ko');
    assert.deepEqual([...destination.searchParams], [...new URLSearchParams(query)]);
    const koreanHome = await match({url: destination.href, nextConfig});
    assert.equal(koreanHome.headers.get('location'), null);
  }
});

test('main-home rule leaves localized homes, review checkout and preview intact', async () => {
  for (const url of [
    'https://koreavisalaw.com/en',
    'https://koreavisalaw.com/zh',
    'https://koreavisalaw.com/ja',
    'https://review.koreavisalaw.com/?lang=en&plan=question',
    'https://review.koreavisalaw.com/visa-review?lang=zh&plan=documents',
    'https://visa-korea-example.vercel.app/',
    'https://example.com/',
  ]) {
    const response = await match({url, nextConfig});
    assert.equal(response.headers.get('location'), null, url);
  }
});
