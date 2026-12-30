import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, lstat } from 'node:fs/promises';
import { COURSES, TRANCHE } from '../calculator.js';
import { readScenario, deckLink } from '../deck/scenario.js';
import { sections, byId } from '../deck/catalogue.js';
import { deckFiles } from '../scripts/deck-files.mjs';

const sample = { id:'data-science', local:12, foreign:3, older:4, rate:50, on:true };
const share = deckLink([sample], 312345);
const hash = new URL(share).hash;

test('all six sections use existing GrantCalc identifiers, prices and programme links', () => {
  assert.equal(sections.length, 6);
  assert.equal(sections.flatMap(s => s.courses).length, 24);
  assert.equal(byId.size, COURSES.length);
  for (const {id, fee, source} of COURSES) {
    const c = byId.get(id);
    assert.equal(c.fee, fee);
    assert.equal(c.url, source);
    assert.equal(new URL(c.url).origin, 'https://verticalinstitute.com');
    assert.ok(c.title && c.outcome && c.modules.length);
    assert.deepEqual(Object.keys(c).sort(), ['fee','id','modules','outcome','title','url']);
  }
});

test('one canonical public address and seven scenario values, no free text', () => {
  assert.equal(share, 'https://grantcalc.vercel.app/deck/#course=data-science&subsidy=50&sfec=100&balance=3123.45&local=12&foreign=3&citizens40=4');
  assert.equal(deckLink([{...sample, company:'Example', registered:true, held:88}],312345),share);
  const incoming = readScenario(hash + '&company=Example&gst=true&other=private');
  assert.deepEqual(incoming, {phases:[sample],wallet:312345});
  assert.equal(deckLink(incoming.phases, incoming.wallet), share);
});

test('the visible estimate round-trips all courses, subsidy bands, switches and cents', () => {
  for (const {id} of COURSES) for (const rate of [0,50,70]) for (const on of [true,false]) {
    const p = {...sample, id, rate, on};
    for (const wallet of [0,1,29999,TRANCHE]) {
      const result = readScenario(new URL(deckLink([p],wallet)).hash);
      assert.deepEqual(result, {wallet,phases:[{...p,older:rate===50?4:0}]});
    }
  }
});

test('multi-course links retain the ordered plan and a single opening balance', () => {
  const phases = COURSES.slice(0,4).map(({id},i)=>({...sample,id,foreign:i,on:i%2===0}));
  const url = new URL(deckLink(phases,TRANCHE));
  assert.deepEqual(readScenario(url.hash), {phases,wallet:TRANCHE});
  assert.equal(readScenario(url.hash.replaceAll('p3.','p4.')),null);
  assert.throws(()=>deckLink([...phases,sample],TRANCHE));
});

test('invalid, incomplete, ambiguous or out-of-bounds estimates never partially apply', () => {
  for (const bad of [
    '', '#course=data-science', hash+'&course=training', hash+'&p2.course=training',
    hash+'&p5.local=1', hash.replace('data-science','unknown'), hash.replace('data-science','%3Cscript%3E'),
    hash.replace('sfec=100','sfec=99'), hash.replace('subsidy=50','subsidy=80'),
    hash.replace('local=12','local=3'), hash.replace('foreign=3','foreign=10000'),
    hash.replace('3123.45','10000.01'), hash.replace('3123.45','-1'),
    hash.replace('3123.45','1e3'), hash.replace('local=12','local='),
    hash.replace('3123.45','0.004'),hash+'x'.repeat(1024)
  ]) assert.equal(readScenario(bad),null,bad.slice(0,100));
  assert.throws(()=>deckLink([{...sample,local:NaN}],0));
  assert.throws(()=>deckLink([{...sample,id:'unknown'}],0));
  assert.throws(()=>deckLink([],TRANCHE));
});

test('published assets are explicit, local and independent of accounts, storage and API calls', async () => {
  assert.equal(new Set(deckFiles).size,deckFiles.length);
  for (const file of deckFiles) {
    assert.match(file,/^deck\/(?:images\/|fonts\/)?[\w-]+\.(html|css|js|ttf|txt|svg|webp)$/);
    assert.ok((await lstat(file)).isFile());
    if (/\.(webp|ttf|txt)$/.test(file)) continue;
    const source = await readFile(file, 'utf8');
    assert.doesNotMatch(source,/localhost|127\.0\.0\.1|\/api\/|\/Users\/|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|fetch\(|sendBeacon|contenteditable|<iframe/i);
    if (/\.svg$/.test(file)) assert.doesNotMatch(source,/<(?:script|image|foreignObject)|\bhref=["'](?!#)|\bon\w+=|@import|url\(["']?https?:/i);
    if (/\.html$/.test(file)) {
      assert.match(source,/connect-src 'none'/);
      assert.match(source,/name="referrer" content="no-referrer"/);
      assert.deepEqual(source.match(/<script[^>]*>/g),['<script type="module" src="/deck/view.js">']);
    }
  }
});
