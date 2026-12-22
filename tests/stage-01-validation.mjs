import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(root,p),'utf8');
const inventory = JSON.parse(read('data/drafts/cyberlab-inventory.json'));

// Synthetic specification fixture only, NOT a production comparison engine.
function coverage(target, candidate, scopeApproved = true) {
  if (!scopeApproved || !Array.isArray(target) || !target.length) return null;
  let lower = 0, upper = 0, known = 0, total = 0, criticalGap = false, criticalUnknown = false;
  const seen = new Set();
  for (const { id, weight, depth, critical = false } of target) {
    if (!id || seen.has(id) || !Number.isFinite(weight) || weight <= 0 ||
        ![1,2,3].includes(depth)) return null;
    seen.add(id);
    const d = Object.hasOwn(candidate,id) ? candidate[id] : null;
    if (d !== null && ![0,1,2,3].includes(d)) return null;
    total += weight;
    if (d === null) {
      upper += weight;
      if (critical) criticalUnknown = true;
    } else {
      const contribution = weight * Math.min(1,d/depth);
      lower += contribution;
      upper += contribution;
      known += weight;
      if (critical && d < depth) criticalGap = true;
    }
  }
  return { L:100*lower/total, U:100*upper/total, E:100*known/total, criticalGap, criticalUnknown };
}
const eligible = (r, current = true, modalityCompatible = true) =>
  Boolean(r && current && modalityCompatible && r.E >= 90 && r.L >= 75 && !r.criticalGap && !r.criticalUnknown);

test('inventory draft contains exactly 24 unique title and URL records, 8/10/6 issuer tiers', () => {
  const r = inventory.records;
  assert.equal(inventory.datasetStatus,'draft_not_for_public_scoring');
  assert.equal(r.length,24);
  for (const field of ['name','slug','profileUrl']) assert.equal(new Set(r.map(x=>x[field])).size,24);
  const counts = Object.fromEntries(['foundational','professional','specialist'].map(t=>[t,r.filter(x=>x.providerTier===t).length]));
  assert.deepEqual(counts,{foundational:8,professional:10,specialist:6});
  assert.equal(r.reduce((a,x)=>a+x.statedObjectiveCount,0),927);
  for (const x of r) {
    assert.match(x.name,/^CyberLAB Certified /);
    assert.match(x.profileUrl,/^https:\/\/thegenesisera\.com\/certyfikaty\//);
    assert.match(x.syllabusUrl,/^https:\/\/thegenesisera\.com\//);
    assert.equal(x.sourceReview.profileTitleMatched,true);
    assert.equal(x.sourceReview.detailedScopeLocated,true);
    assert.equal(x.sourceReview.liveAvailability,'not_verified');
    assert.equal(x.atlasLevel,null);
    assert.equal(x.comparisonStatus,'not_mapped');
    assert.ok(!('score' in x)&&!('price' in x)&&!('deliveryMode' in x));
  }
});

test('taxonomy has 20 distinct slugs and all proposed inventory domains exist', () => {
  const taxonomy = read('docs/stage-01/requirements.md').split('## Taxonomy proposal (20 domains)')[1].split('A primary domain')[0];
  const domains = [...taxonomy.matchAll(/^([a-z-]+) — /gm)].map(m=>m[1]);
  assert.equal(domains.length,20);
  assert.equal(new Set(domains).size,20);
  assert.ok(inventory.records.every(r=>domains.includes(r.proposedPrimaryDomain)));
});

test('roadmap lists exactly 18 sequential steps and README references exist', () => {
  assert.deepEqual([...read('docs/stage-01/roadmap.md').matchAll(/^\| (\d{2}) \|/gm)].map(m=>Number(m[1])),Array.from({length:18},(_,i)=>i+1));
  for (const m of read('README.md').matchAll(/\]\((docs\/[^)]+|data\/[^)]+)\)/g)) assert.ok(existsSync(resolve(root,m[1])),m[1]);
});

const target = [{id:'a',weight:2,depth:2},{id:'b',weight:1,depth:2},{id:'c',weight:1,depth:1}];
test('unknown outcome creates interval and suppresses recommendations below completeness gate', () => {
  const r=coverage(target,{a:2,b:1,c:null});
  assert.deepEqual(r,{L:62.5,U:87.5,E:75,criticalGap:false,criticalUnknown:false});
  assert.equal(eligible(r),false);
});
test('known depth contributes proportionally; confirmed gap differs from unknown', () => {
  const full=coverage(target,{a:2,b:1,c:1});
  assert.equal(full.L,87.5); assert.equal(full.U,87.5); assert.equal(full.E,100); assert.equal(eligible(full),true);
  const gap=coverage(target,{a:2,b:1,c:0});
  assert.equal(gap.L,62.5); assert.equal(gap.U,62.5); assert.equal(gap.E,100); assert.equal(eligible(gap),false);
});
test('direction is asymmetric and excess depth is capped', () => {
  const a=[{id:'a',weight:1,depth:1},{id:'b',weight:1,depth:1}];
  const b=[{id:'a',weight:1,depth:1}];
  assert.equal(coverage(a,{a:1,b:0}).L,50);
  assert.equal(coverage(b,{a:3,b:1}).L,100);
});
test('critical gap, unknown critical requirement, incompatible format and retired versions gate recommendations', () => {
  const s=[{id:'a',weight:99,depth:1},{id:'b',weight:1,depth:1,critical:true}];
  for (const d of [0,null]) {
    const r=coverage(s,{a:1,b:d});
    assert.equal(r.L,99); assert.equal(eligible(r),false);
  }
  const r=coverage(s,{a:1,b:1});
  assert.equal(eligible(r,false),false);
  assert.equal(eligible(r,true,false),false);
});
test('invalid input, duplicate IDs, empty or unapproved target are not scored', () => {
  for (const x of [[],[{id:'a',weight:0,depth:1}], [{id:'a',weight:1,depth:4}],[target[0],target[0]]]) assert.equal(coverage(x,{a:1}),null);
  assert.equal(coverage(target,{a:5}),null);
  assert.equal(coverage(target,{a:2},false),null);
});
test('provider-independent input mathematics — no provider field consumed', () => {
  assert.deepEqual(coverage(target,{a:2,b:2,c:1,provider:'Issuer One'}),coverage(target,{a:2,b:2,c:1,provider:'Issuer Two'}));
});
test('bounded, monotonic coverage for all depth states for a three-skill fixture', () => {
  const states=[null,0,1,2,3];
  for (const a of states) for(const b of states) for(const c of states) {
    const r=coverage(target,{a,b,c});
    assert.ok(r.L>=0 && r.L<=r.U && r.U<=100 && r.E>=0 && r.E<=100);
    if(a!==null && a<3) assert.ok(coverage(target,{a:a+1,b,c}).L>=r.L);
    if(a!==null && b!==null && c!==null) { assert.equal(r.L,r.U); assert.equal(r.E,100); }
  }
});
