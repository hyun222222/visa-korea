import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';
import {statusReviewApplication, statusReviewOptions} from '../app/visa-review/topics/[topic]/status-review-options.ts';
import {planPrice} from '../app/visa-review/review-copy.ts';

const require = createRequire(import.meta.url);
const topicDir = new URL('../app/visa-review/topics/[topic]/', import.meta.url);
const origin = 'https://review.koreavisalaw.com';
const read = (name) => readFileSync(new URL(name, topicDir), 'utf8');
const route = read('page.tsx');
const output = ts.transpileModule(read('status-review-section.tsx'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX},
}).outputText;
const exports = {};
vm.runInNewContext(output, {exports, require: (name) => {
  if (name.endsWith('.css')) return {default: {}};
  if (name === '@/lib/visa-review-ko-topics') return {koreanReviewTopicUrl: (slug) => origin + '/ko/' + slug};
  if (name === '../../review-copy') return {planPrice};
  if (name === './status-review-options') return {statusReviewOptions, statusReviewApplication};
  if (name === 'react/jsx-runtime') return require(name);
  throw new Error('Unexpected dependency: ' + name);
}});
const html = renderToStaticMarkup(exports.StatusReviewSection());

test('the status guide exposes official lookup before recommendations, and waiting requires no purchase', () => {
  assert.match(route, /href=\{sources\[0\]\.url\}[^>]*>대한민국 비자포털에서 조회</);
  assert.ok(route.indexOf('대한민국 비자포털에서 조회') < route.indexOf('<StatusReviewSection/>'));
  assert.match(html, /심사 중이거나 조회 결과가 없어요/);
  assert.ok(html.indexOf('단순 조회에는 결제가 필요 없습니다') < html.indexOf('review_source='));
  assert.match(html, /수임을 확정한 때부터 24시간 이내/);
});

test('scoped services route to the Korean consent screen on the same host without carrying visitor data', () => {
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
  const paid = hrefs.filter(href => href.startsWith('/visa-review?'));
  assert.equal(paid.length, 2);
  for (const [i, plan] of ['question','documents'].entries()) {
    const url = new URL(paid[i], origin);
    assert.equal(url.origin, origin);
    assert.equal(url.pathname, '/visa-review');
    assert.equal(url.hash, '#apply');
    assert.deepEqual(Object.fromEntries(url.searchParams), {lang:'ko',plan,review_source:'visa-status-check'});
    assert.ok(html.includes('US$' + planPrice[plan]));
  }
  assert.doesNotMatch(html, /paypal\.com|<input|<form/);
  assert.match(html, /600자 이내/);
  assert.match(html, /첨부 없이/);
  assert.match(html, /한 사람·한 체류자격/);
  assert.match(html, /1~2개\(총 5쪽 이내\)/);
  assert.ok(hrefs.includes(origin + '/ko/visa-refusal'));
});
