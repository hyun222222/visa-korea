import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingLinks} from '../lib/decision-reading.ts';

// Search Console, 2026-12-04. The 22nd URL is /ko, handled by the canonical redirect.
const targets = {
  ko: ['/blog/deportation-order-objection','/blog/foreign-corporate-setup-pitfalls','/blog/responding-to-immigration-rfe-and-refusal','/ko/medical-visa','/ko/medical-visa-remedy','/ko/attraction-registration','/ko/sns-medical-ad-compliance'],
  en: ['/en/blog/e7-termination-d10-en','/en/visa-refusal-remedy','/en/medical-visa-korea','/en/medical-visa','/en/blog/medical-visa-compliance-en','/en/blog/d8-visa-direct-incorporation-pitfalls-en'],
  zh: ['/zh/medical-visa','/zh/refund-dispute','/zh/investing-in-korea'],
  ja: ['/ja/refund-dispute','/ja/blog/d8-visa-rejection-reasons-ja','/ja/medical-visa','/ja/blog/medical-visa-compliance-ja','/ja/investing-in-korea'],
};
const posts=Object.values(targets).flat().filter(path=>path.includes('/blog/')).map(path=>({slug:path.split('/').at(-1)}));
test('reader guides cover the 21 outstanding content pages once each in the correct language',()=>{
  for (const [lang, paths] of Object.entries(targets)) {
    const results=readingLinks(lang,'index',posts);
    assert.deepEqual(results.map(item=>item.href).sort(),[...paths].sort());
    assert.ok(results.every(item=>item.label.length>12));
  }
});
test('an unpublished CMS post disappears from home, blog and contextual links',()=>{
  const check='/en/blog/d8-visa-direct-incorporation-pitfalls-en';
  const removed=posts.filter(p=>!check.endsWith('/'+p.slug));
  for(const context of ['home','index',{slug:'d8-visa-guide-en'}]){
    assert.ok(readingLinks('en',context,posts).some(l=>l.href===check));
    assert.ok(!readingLinks('en',context,removed).some(l=>l.href===check));
  }
});
test('English home leads directly to E-7 job loss; article links stay relevant and avoid self-links',()=>{
  const href='/en/blog/e7-termination-d10-en';
  assert.equal(readingLinks('en','home',posts)[0].href,href);
  assert.equal(readingLinks('en',{slug:'e7-skilled-worker-en'},posts)[0].href,href);
  assert.deepEqual(readingLinks('en',{slug:'e7-termination-d10-en'},posts),[]);
  assert.deepEqual(readingLinks('ko',{slug:'f2-points-system'},posts),[]);
  for(const lang of Object.keys(targets)) assert.ok(readingLinks(lang,'home',posts).length<=3);
});
test('server templates emit ordinary anchors without requiring browser state or a CMS update',()=>{
  for (const path of ['app/blog/page.tsx','app/[lang]/blog/page.tsx','app/blog/[slug]/page.tsx','app/[lang]/blog/[slug]/page.tsx','components/blog/PublishedDecisionGuides.tsx']) {
    assert.match(readFileSync(new URL('../'+path,import.meta.url),'utf8'),/<DecisionReading /);
  }
  const nav=readFileSync(new URL('../components/blog/DecisionReading.tsx',import.meta.url),'utf8');
  assert.match(nav,/<a .*?href=\{link.href\}/);
  assert.doesNotMatch(nav,/use client|useEffect/);
});
