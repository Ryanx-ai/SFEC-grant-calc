import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { companyName, readTag, shareOrigin, taggedHash } from '../deck/entity.js';
import { deckLink, readScenario } from '../deck/scenario.js';

const company = 'Example & Co. (Asia)';
const phase = {rate:50, local:17, foreign:1, older:2, on:true};

test('company labels use bounded Unicode text and company punctuation', () => {
  assert.equal(companyName('  Ｅxample  &   Co. (Asia)   '), company);
  assert.equal(companyName('星云科技 研究院'), '星云科技 研究院');
  assert.equal(companyName("O'Example-Sample 3D"), "O'Example-Sample 3D");
  assert.equal(companyName('A'.repeat(65)), 'A'.repeat(65));
  assert.equal(companyName('A'.repeat(66)), '');
  assert.equal(taggedHash(company), '#entity=Example+%26+Co.+%28Asia%29');
  assert.equal(readTag(taggedHash(company)).name, company);
});

test('no contact details, markup, controls, addresses or repeated tags', () => {
  for (const raw of [null, '', '12345', 'a@example.invalid', 'TEST 123-4567',
    'Test +65 1234 5678', 'example.invalid', 'https://example.invalid',
    '<img onerror=alert(1)>', 'x" onclick="y', 'Example\nOther',
    'Example\u202eX', 'Example\u200bX', 'Company%40Other', 'Test #account']) {
    assert.equal(companyName(raw), '');
    assert.equal(taggedHash(raw), '');
  }
  for (const hash of ['#entity=A&entity=B', '#entity=%C3%28', '#entity=x%40example.invalid']) {
    assert.equal(readTag(hash).rejected,true);
    assert.equal(readTag(hash).name,'');
  }
});

test('tagging is lossless for existing estimates and unknown input is excluded', () => {
  const phases = ['training','data-science','cybersecurity','power-bi'].map(id => ({...phase,id}));
  for (let count = 1; count <= 4; count++) {
    const slice = phases.slice(0,count);
    const hash = new URL(deckLink(slice, 321567)).hash;
    const tagged = taggedHash(company,hash + '&entity=Unwanted&gst=1&notes=private');
    assert.equal(tagged,taggedHash(company) + '&' + hash.slice(1));
    const { name, params } = readTag(tagged);
    assert.equal(name,company);
    assert.equal(hash,'#' + params);
    assert.deepEqual(readScenario(params.toString()), {phases:slice,wallet:321567});
    assert.equal(taggedHash('',hash),hash);
  }
});

test('only the two recognised HTTPS origins can appear in copied alias links', () => {
  const home = 'https://grantcalc.vercel.app';
  const second = 'https://ryanvi.vercel.app';
  assert.equal(shareOrigin(second),second);
  assert.equal(shareOrigin(home),home);
  for (const origin of [second+'.example.invalid', second+'@example.invalid', 'http://ryanvi.vercel.app', 'null', '']) {
    assert.equal(shareOrigin(origin),home);
  }
});

test('only Studio routes proxy to the protected app and both static routes stay exact', async () => {
  const config = JSON.parse(await readFile('vercel.json','utf8'));
  assert.equal(config.redirects,undefined);
  assert.deepEqual(config.rewrites, [
    {source:'/proposal-studio',destination:'https://vi-proposal-studio-xi.vercel.app/proposal-studio'},
    {source:'/proposal-studio/:path*',destination:'https://vi-proposal-studio-xi.vercel.app/proposal-studio/:path*'},
    {source:'/grantcalc',destination:'/index.html'},
    {source:'/corpdeck',destination:'/deck/index.html'}
  ]);
});
