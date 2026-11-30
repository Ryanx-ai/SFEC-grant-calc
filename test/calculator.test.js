import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, normalizePax, TRANCHE, COURSES } from '../calculator.js';

test('matches supplied 21 SG/PR and 4 foreign training example at 70%', () => {
  const r = calculate({ subsidy: 70, training: { local: 21, foreign: 4 } });
  assert.equal(r.localGross, 3465000);
  assert.equal(r.localNet, 1039500);
  assert.equal(r.offset, 1000000);
  assert.equal(r.shortfall, 39500);
  assert.equal(r.localGst, 311850);
  assert.equal(r.localPayable, 351350);
  assert.equal(r.foreignPayable, 719400);
  assert.equal(r.totalPayable, 1070750);
});
test('one eligible training participant pays GST only at either subsidy', () => {
  for (const subsidy of [50, 70]) {
    const r = calculate({ subsidy, training: { local: 1 } });
    assert.equal(r.localPayable, 14850);
    assert.equal(r.offset, subsidy === 50 ? 82500 : 49500);
  }
});
test('fresh tranche thresholds preserve the original course rates', () => {
  for (const [subsidy, targets] of [[70, [21, 26, 26]], [50, [13, 16, 16]]]) {
    const r = calculate({ subsidy });
    assert.deepEqual(['training','automation','content'].map(id => r.rows.find(row => row.id === id).target), targets);
    for (const row of r.rows) {
      assert.ok((row.target - 1) * row.netPerPax < TRANCHE);
      assert.ok(row.target * row.netPerPax >= TRANCHE);
    }
  }
});
test('mixed courses share one credit cap, foreigners never consume it', () => {
  const r = calculate({ subsidy: 70, training: { local: 10, foreign: 4 }, automation: { local: 13, foreign: 2 } });
  assert.equal(r.localNet, 1002000);
  assert.equal(r.offset, TRANCHE);
  assert.equal(r.shortfall, 2000);
  assert.equal(r.foreignPayable, 1002800);
  assert.equal(r.remaining, 0);
  assert.equal(r.percentage, 100);
});
test('foreign-only and zero plans have no subsidies or credit usage', () => {
  const r = calculate({ subsidy: 70, automation: { foreign: 1 } });
  assert.equal(r.offset, 0);
  assert.equal(r.savings, 0);
  assert.equal(r.totalPayable, 141700);
  const empty = calculate({});
  assert.equal(empty.totalPayable, 0);
  assert.equal(empty.remaining, TRANCHE);
});
test('recommendations reach cap with the fewest additional enrolments', () => {
  for (const subsidy of [50, 70]) for (let local = 0; local < 30; local++) {
    const r = calculate({ subsidy, training: { local } });
    for (const s of r.suggestions) {
      const net = r.rows.find(row => row.id === s.id).netPerPax;
      assert.ok(s.additional * net >= r.remaining);
      if (s.additional > 0) assert.ok((s.additional - 1) * net < r.remaining);
      assert.equal(s.excess, s.additional * net - r.remaining);
    }
  }
});
test('input normalization rejects non-finite, negative, fractional and extreme counts', () => {
  assert.equal(normalizePax(-10), 0);
  assert.equal(normalizePax(''), 0);
  assert.equal(normalizePax('oops'), 0);
  assert.equal(normalizePax(Infinity), 0);
  assert.equal(normalizePax(2.9), 2);
  assert.equal(normalizePax(999999), 9999);
});
test('totals reconcile across representative course mixes', () => {
  for (const subsidy of [50, 70]) for (const count of [0, 1, 20, 21, 26, 9999]) {
    const r = calculate({ subsidy, training: { local: count, foreign: 3 }, automation: { local: count, foreign: 2 } });
    assert.equal(r.localGross + r.foreignGross - r.savings - r.offset + r.localGst + r.foreignGst, r.totalPayable);
    assert.equal(r.localPayable + r.foreignPayable, r.totalPayable);
    assert.equal(r.remaining + r.offset, TRANCHE);
    for (const amount of [r.offset, r.totalPayable, r.localGst, r.foreignGst]) assert.ok(Number.isSafeInteger(amount));
  }
});

test('old SFEC reimburses 90% and distinguishes net cost from upfront cash', () => {
  const r = calculate({ subsidy:70, sfec:90, training:{local:21,foreign:4} });
  assert.equal(r.offset,1000000);
  assert.equal(r.localOffset,935550);
  assert.equal(r.foreignOffset,64450);
  assert.equal(r.shortfall,103950);
  assert.equal(r.localPayable,415800);
  assert.equal(r.totalPayable,1070750);
  assert.equal(r.totalUpfront,2070750);
  assert.equal(r.remaining,0);
});
test('old SFEC thresholds consume the full tranche at both subsidy rates', () => {
  for (const [subsidy,targets] of [[70,[23,29,29]],[50,[14,18,18]]]) {
    const r = calculate({ subsidy,sfec:90 });
    assert.deepEqual(['training','automation','content'].map(id=>r.rows.find(row=>row.id===id).target),targets);
    for (const row of r.rows) {
      const before=calculate({ subsidy,sfec:90,[row.id]:{local:row.target-1} });
      const after=calculate({ subsidy,sfec:90,[row.id]:{local:row.target} });
      assert.ok(before.offset<TRANCHE);
      assert.equal(after.offset,TRANCHE);
      assert.equal(after.totalUpfront-after.totalPayable,TRANCHE);
    }
  }
});
test('new scheme remains default while only old SFEC supports foreign employees', () => {
  const input={subsidy:50,automation:{local:1,foreign:2}};
  const old=calculate({...input,sfec:90});
  const current=calculate(input);
  assert.equal(current.sfec,100);
  assert.equal(current.totalUpfront,current.totalPayable);
  assert.equal(current.foreignPayable,283400);
  assert.equal(old.foreignPayable,49400);
  assert.equal(old.offset,292500);
  assert.equal(old.localPayable,18200);
});

test('partly used balance caps new-scheme claims and changes pax target', () => {
  const r = calculate({ balance:250000, subsidy:70, training:{local:6,foreign:2} });
  assert.equal(r.rows[0].target,6);
  assert.equal(r.offset,250000);
  assert.equal(r.shortfall,47000);
  assert.equal(r.localPayable,136100);
  assert.equal(r.foreignPayable,359700);
  assert.equal(r.totalUpfront,495800);
  assert.equal(r.remaining,0);
});
test('old scheme uses reduced balance while preserving upfront payment', () => {
  const r = calculate({ balance:250000, sfec:90, subsidy:70, training:{local:6} });
  assert.equal(r.rows[0].target,6);
  assert.equal(r.offset,250000);
  assert.equal(r.totalPayable,136100);
  assert.equal(r.totalUpfront,386100);
  const under = calculate({ balance:250000, sfec:90, training:{local:5} });
  assert.equal(under.offset,222750);
  assert.equal(under.remaining,27250);
});
test('zero balance leaves all fees payable and has a finite empty meter', () => {
  for (const sfec of [90,100]) {
    const r=calculate({balance:0,sfec,training:{local:1,foreign:1}});
    assert.equal(r.offset,0);
    assert.equal(r.remaining,0);
    assert.equal(r.percentage,0);
    assert.equal(r.totalPayable,r.totalUpfront);
    assert.equal(r.localPayable,64350);
    assert.ok(r.rows.every(row=>row.target===0));
    assert.ok(r.suggestions.every(row=>row.additional===0));
  }
});
test('fractional-dollar balances preserve cents and normalize out-of-range values', () => {
  const r=calculate({balance:123456,training:{local:3}});
  assert.equal(r.balance,123456);
  assert.equal(r.offset,123456);
  assert.equal(r.localPayable,69594);
  assert.equal(calculate({balance:-1}).balance,0);
  assert.equal(calculate({balance:1000001}).balance,TRANCHE);
  assert.equal(calculate({balance:NaN}).balance,0);
  assert.equal(calculate({balance:123456.49}).balance,123456);
  assert.equal(calculate({}).balance,TRANCHE);
});
test('reduced-balance targets are minimal for every course and both rates', () => {
  for (const balance of [1,44550,49500,123456,250000,999999]) for (const sfec of [90,100]) for (const subsidy of [50,70]) {
    const r=calculate({balance,sfec,subsidy});
    for (const row of r.rows) {
      assert.ok((row.target-1)*row.offsetPerPax<balance);
      assert.ok(row.target*row.offsetPerPax>=balance);
      const filled=calculate({balance,sfec,subsidy,[row.id]:{local:row.target}});
      assert.equal(filled.offset,balance);
      assert.equal(filled.percentage,100);
    }
  }
});

test('0% subsidy uses full fees with both courses and SFEC rates', () => {
  for (const [id,fee,gst,targets] of [['training',165000,14850,[7,6]],['automation',130000,11700,[8,8]],['content',130000,11700,[8,8]]]) {
    for (const [index,sfec] of [100,90].entries()) {
      const r=calculate({subsidy:0,sfec,[id]:{local:1,foreign:1}});
      assert.equal(r.subsidy,0);
      assert.equal(r.savings,0);
      assert.equal(r.localNet,fee);
      assert.equal(r.offset,fee*sfec/100*(sfec===90?2:1));
      assert.equal(r.localPayable,fee-r.localOffset+gst);
      assert.equal(r.foreignPayable,fee+gst-(sfec===90?fee*.9:0));
      assert.equal(r.rows.find(row=>row.id===id).target,targets[index]);
      assert.equal(r.totalUpfront,sfec===100?r.totalPayable:(fee+gst)*2);
    }
  }
});
test('0% subsidy respects reduced and zero SFEC balances', () => {
  for (const sfec of [90,100]) {
    const r=calculate({subsidy:'0',sfec,balance:250000,training:{local:2}});
    assert.equal(r.offset,250000);
    assert.equal(r.rows[0].target,2);
    assert.equal(r.localPayable,109700);
    const zero=calculate({subsidy:0,sfec,balance:0,training:{local:1}});
    assert.equal(zero.localPayable,179850);
    assert.equal(zero.rows[0].target,0);
  }
  assert.equal(calculate({}).subsidy,70);
});

test('eligible older citizens receive 20 percentage points off full fees', () => {
  for (const [id,fee] of [['training',165000],['automation',130000],['content',130000]]) for (const subsidy of [50]) for (const sfec of [90,100]) {
    const r=calculate({subsidy,sfec,[id]:{local:10,localOlder:7,eligibleOlder:5,foreign:4,foreignOlder:3}});
    const row=r.rows.find(c=>c.id===id);
    assert.equal(row.localNet,fee*(100-subsidy)/100*10-fee*.2*5);
    assert.equal(row.ageSavings,fee);
    assert.equal(r.offset,Math.min(TRANCHE,Math.round((row.localNet+(sfec===90?fee*4:0))*sfec/100)));
    assert.equal(r.localGst,fee*.09*10);
    assert.equal(r.foreignPayable,fee*4*1.09-r.foreignOffset);
    assert.deepEqual(row.localAges,{younger:3,older:7,eligible:5});
    assert.deepEqual(row.foreignAges,{younger:1,older:3,eligible:0});
  }
});
test('older PRs, foreign participants and zero-baseline plans get no age top-up', () => {
  const base=calculate({training:{local:5,foreign:5}});
  const older=calculate({training:{local:5,localOlder:5,eligibleOlder:0,foreign:5,foreignOlder:5}});
  assert.equal(older.totalPayable,base.totalPayable);
  const zero=calculate({subsidy:0,training:{local:5,localOlder:5,eligibleOlder:5}});
  assert.equal(zero.localNet,825000);
  assert.equal(zero.rows[0].ageSavings,0);
});
test('invalid age counts are clamped to each participant total', () => {
  const r=calculate({training:{local:3,localOlder:8,eligibleOlder:9,foreign:2,foreignOlder:7},automation:{local:1,localOlder:-1,eligibleOlder:5}});
  assert.deepEqual(r.rows[0].localAges,{younger:0,older:3,eligible:3});
  assert.deepEqual(r.rows[0].foreignAges,{younger:0,older:2,eligible:0});
  assert.deepEqual(r.rows.find(row=>row.id==='automation').localAges,{younger:1,older:0,eligible:0});
});
test('all-older cohort targets account for the smaller net fee', () => {
  for (const [sfec,targets] of [[100,[21,26,26]],[90,[23,29,29]]]) {
    const r=calculate({sfec,subsidy:70,training:{local:10,localOlder:10,eligibleOlder:10},automation:{local:10,localOlder:10,eligibleOlder:10}});
    assert.deepEqual(['training','automation','content'].map(id=>r.rows.find(row=>row.id===id).target),targets);
  }
});
test('mixed-age targets reach balance and preserve whole-person age proportions', () => {
  for (const sfec of [90,100]) for (const subsidy of [0,50,70]) for (const balance of [0,1,123456,TRANCHE]) {
    for (const [local,older,eligible] of [[0,0,0],[10,7,5],[21,15,11],[3,3,3]]) {
      const r=calculate({sfec,subsidy,balance,training:{local,localOlder:older,eligibleOlder:eligible}});
      const row=r.rows[0];
      const target=row.target;
      const next=calculate({sfec,subsidy,balance,training:{local:target,localOlder:row.targetAges.older,eligibleOlder:row.targetAges.eligible}});
      assert.equal(next.offset,balance);
      assert.equal(row.targetAges.younger+row.targetAges.older,target);
      assert.ok(row.targetAges.eligible<=row.targetAges.older);
      if(target>0) {
        const before=calculate({sfec,subsidy,balance,training:{local:target-1,localOlder:local?Math.floor((target-1)*older/local):0,eligibleOlder:local?Math.floor((target-1)*eligible/local):0}});
        assert.ok(before.offset<balance);
      }
    }
  }
});

 test('70% funding is the cap even with eligible citizens aged 40+', () => {
  for (const {id} of COURSES) for (const sfec of [90,100]) for (const subsidy of [0,70]) {
    const base=calculate({subsidy,sfec,[id]:{local:10,foreign:4}});
    const older=calculate({subsidy,sfec,[id]:{local:10,localOlder:10,eligibleOlder:10,foreign:4}});
    assert.equal(older.enhancedSubsidy,subsidy);
    assert.equal(older.localNet,base.localNet);
    assert.equal(older.totalPayable,base.totalPayable);
    assert.deepEqual(older.rows.map(r=>r.target),base.rows.map(r=>r.target));
    assert.equal(older.rows.find(r=>r.id===id).ageSavings,0);
  }
});


test('old SFEC foreign-only claims use full fees without SSG or GST funding', () => {
  for (const [id,fee] of [['training',165000],['automation',130000],['content',130000]]) for (const subsidy of [0,50,70]) {
    const r=calculate({sfec:90,subsidy,[id]:{foreign:1}});
    assert.equal(r.savings,0);
    assert.equal(r.localOffset,0);
    assert.equal(r.foreignOffset,fee*.9);
    assert.equal(r.foreignShortfall,fee*.1);
    assert.equal(r.foreignPayable,fee*.19);
    assert.equal(r.totalUpfront,fee*1.09);
    assert.equal(r.totalUpfront-r.totalPayable,r.offset);
  }
});
test('old SFEC uses one shared cap with zero, reduced, and exhausted balances', () => {
  for (const balance of [0,1,123456,TRANCHE]) for (const local of [0,1,21,9999]) for (const foreign of [0,1,7,9999]) {
    const r=calculate({sfec:90,subsidy:70,balance,training:{local,foreign}});
    assert.equal(r.offset,Math.min(balance,local*44550+foreign*148500));
    assert.equal(r.localOffset+r.foreignOffset,r.offset);
    assert.ok(r.foreignOffset>=0 && r.foreignOffset<=foreign*148500);
    assert.equal(r.localPayable+r.foreignPayable,r.totalPayable);
    assert.equal(r.totalUpfront-r.totalPayable,r.offset);
    assert.equal(r.remaining+r.offset,balance);
  }
});
test('old SFEC targets include entered foreign pax and remain minimal', () => {
  for (const {id} of COURSES) for (const subsidy of [0,50,70]) for (const foreign of [0,1,4,9]) for (const balance of [0,123456,TRANCHE]) {
    const input={sfec:90,subsidy,balance};
    const r=calculate({...input,[id]:{local:10,localOlder:4,eligibleOlder:4,foreign}});
    const row=r.rows.find(c=>c.id===id);
    const filled=calculate({...input,[id]:{local:row.target,localOlder:row.targetAges.older,eligibleOlder:row.targetAges.eligible,foreign}});
    assert.equal(filled.offset,balance);
    if(row.target>0) {
      const eligible=Math.floor((row.target-1)*4/10);
      const before=calculate({...input,[id]:{local:row.target-1,localOlder:eligible,eligibleOlder:eligible,foreign}});
      assert.ok(before.offset<balance);
    }
  }
});
test('100% foreign costs and targets remain independent of foreign headcount', () => {
  for (const {id} of COURSES) for (const subsidy of [0,50,70]) for (const balance of [0,123456,TRANCHE]) {
    const input={sfec:100,subsidy,balance};
    const base=calculate({...input,[id]:{local:10,localOlder:4,eligibleOlder:4}});
    const mixed=calculate({...input,[id]:{local:10,localOlder:4,eligibleOlder:4,foreign:9}});
    assert.equal(mixed.foreignOffset,0);
    assert.equal(mixed.foreignPayable,mixed.foreignGross+mixed.foreignGst);
    assert.equal(mixed.localPayable,base.localPayable);
    assert.equal(mixed.offset,base.offset);
    assert.equal(mixed.rows.find(r=>r.id===id).target,base.rows.find(r=>r.id===id).target);
  }
});


test('catalogue fees calculate correctly for every course and subsidy tier', () => {
  assert.equal(COURSES.length,24);
  assert.equal(new Set(COURSES.map(c=>c.id)).size,COURSES.length);
  assert.deepEqual(COURSES.slice(0,3).map(c=>c.id),['training','content','automation']);
  for(const course of COURSES) for(const subsidy of [0,50,70]) for(const sfec of [90,100]) {
    const r=calculate({subsidy,sfec,[course.id]:{local:1,foreign:1}});
    assert.equal(r.localGross,course.fee);
    assert.equal(r.foreignGross,course.fee);
    assert.equal(r.localNet,course.fee*(100-subsidy)/100);
    assert.equal(r.localGst,course.fee*.09);
    assert.equal(r.foreignOffset,sfec===90?course.fee*.9:0);
    assert.equal(r.totalUpfront-r.totalPayable,sfec===90?r.offset:0);
    assert.ok(course.category && course.source.startsWith('https://verticalinstitute.com/'));
  }
});


test('SFEC off preserves subsidies, ages and balance without targets or claims', () => {
  for (const sfec of [0, '0']) for (const subsidy of [0, 50, 70]) {
    const input = { sfec, subsidy, balance: 432150, training: { local: 21, foreign: 4, localOlder: 5, eligibleOlder: 5 } };
    const off = calculate(input);
    const on = calculate({ ...input, sfec: 100 });
    assert.equal(off.sfec, 0);
    assert.equal(off.offset, 0);
    assert.equal(off.localOffset, 0);
    assert.equal(off.foreignOffset, 0);
    assert.equal(off.remaining, input.balance);
    assert.equal(off.percentage, 0);
    assert.equal(off.localNet, on.localNet);
    assert.equal(off.totalPayable, off.localNet + off.foreignGross + off.localGst + off.foreignGst);
    assert.equal(off.totalUpfront, off.totalPayable);
    assert.equal(off.totalPayable - on.totalPayable, on.offset);
    for (const row of off.rows) assert.equal(row.target, 0);
    for (const suggestion of off.suggestions) assert.deepEqual(suggestion, { id: suggestion.id, additional: 0, excess: 0 });
  }
});
