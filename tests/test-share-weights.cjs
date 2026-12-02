// tests/test-share-weights.cjs — acceptance tests for the share-weight calculation (DC spec, 2026-11-29)
require('../public/engine.js');
const E = globalThis.HIEngine;

let ok = true;
const check = (name, cond) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) ok = false; };
const money = (c) => (c / 100).toFixed(2);

function card(id, name, basePct) {
  return { id, name, role: '服务员', basePct, active: true };
}
function pick(id, shiftPct, deductions = []) {
  return { empId: id, hours: '', shiftPct: shiftPct === undefined ? '' : String(shiftPct), deductions, bigConfirmed: false };
}
function state(library, picks, pool) {
  return {
    library,
    roles: ['服务员', '厨房', '传菜员', '收银员', '其他'],
    rolePcts: { 服务员: 50, 厨房: 30, 传菜员: 20, 收银员: 0, 其他: 0 },
    mode: 'A',
    draft: { date: '2026-11-29', shift: '午市', sales: '', sc: String(pool), tips: '0', source: 'manual', verifiedKey: null, picks }
  };
}

// 例 1 · Example 1: pool $1,000, David 80%, three at 100%, one at 70%. S = 450. No blocking.
{
  const lib = [card('d', 'David', 80), card('a', 'A', 100), card('b', 'B', 100), card('c', 'C', 100), card('e', 'E', 70)];
  const picks = [pick('d'), pick('a'), pick('b'), pick('c'), pick('e')];
  const r = E.calculate(state(lib, picks, 1000));
  const g = Object.fromEntries(r.lines.map((l) => [l.empId, l.grossC]));
  check('ex1 has no errors (weights add to 450, not blocked)', r.errors.length === 0);
  check('ex1 David = $177.78', g.d === 17778);
  check('ex1 each 100% person = $222.22', g.a === 22222 && g.b === 22222 && g.c === 22222);
  check('ex1 70% person = $155.56', g.e === 15556);
  check('ex1 gross total = $1,000.00 exactly', r.lines.reduce((a, l) => a + l.grossC, 0) === 100000);
  check('ex1 reconciled to the cent', r.reconciled === true);
  console.log('     ex1 gross:', r.lines.map((l) => l.name + ' $' + money(l.grossC)).join(', '));
}

// 例 2 · Example 2: pool $1,000, 100% and 50%. S = 150. Results $666.67 and $333.33.
{
  const lib = [card('x', 'X', 100), card('y', 'Y', 50)];
  const r = E.calculate(state(lib, [pick('x'), pick('y')], 1000));
  const g = Object.fromEntries(r.lines.map((l) => [l.empId, l.grossC]));
  check('ex2 has no errors', r.errors.length === 0);
  check('ex2 100% person = $666.67', g.x === 66667);
  check('ex2 50% person = $333.33', g.y === 33333);
  check('ex2 total = $1,000.00', g.x + g.y === 100000);
}

// 非整数池 · Non-round pool $1,437.50 with 2 staff (100% and 70%): no blocking, exact total.
{
  const lib = [card('p', 'P', 100), card('q', 'Q', 70)];
  const r = E.calculate(state(lib, [pick('p'), pick('q')], 1437.5));
  check('non-round pool has no errors', r.errors.length === 0);
  check('non-round pool gross total = $1,437.50', r.lines.reduce((a, l) => a + l.grossC, 0) === 143750);
  check('non-round pool reconciled', r.reconciled === true);
}

// 扣款 · Deduction 10% kept by the house, applied after the share.
{
  const lib = [card('d', 'David', 80), card('a', 'A', 100)];
  const r = E.calculate(state(lib, [pick('d', undefined, [{ id: 'k1', pct: '10', reason: '其他', note: '', dest: 'house' }]), pick('a')], 1000));
  const d = r.lines.find((l) => l.empId === 'd');
  check('house deduction: David gross still $',  d.grossC === Math.round(100000 * 80 / 180));
  check('house deduction: net = gross - 10%', d.netC === d.grossC - Math.round(d.grossC * 0.1));
  check('house deduction: reconciled (net + house = pool)', r.reconciled === true);
}

// 送回池 · Deduction 10% back to pool: redistributed by share weights to the others.
{
  const lib = [card('d', 'David', 80), card('a', 'A', 100), card('e', 'E', 70)];
  const r = E.calculate(state(lib, [pick('d', undefined, [{ id: 'k2', pct: '10', reason: '迟到', note: '', dest: 'pool' }]), pick('a'), pick('e')], 1000));
  check('back-to-pool: no errors', r.errors.length === 0);
  check('back-to-pool: reconciled', r.reconciled === true);
  const a = r.lines.find((l) => l.empId === 'a'), e = r.lines.find((l) => l.empId === 'e');
  check('back-to-pool: others gain in proportion to weights (100 : 70)', Math.abs(a.redistC / e.redistC - 100 / 70) < 0.01);
}

// 不阻挡 · Never blocks on the weight total (even very large or small totals).
{
  const lib = [card('a', 'A', 1), card('b', 'B', 2)];
  const r = E.calculate(state(lib, [pick('a', 1), pick('b', 2)], 300));
  check('small total (3%) does not block', r.errors.length === 0);
  check('small total splits 100 : 200 of $300', r.lines[0].grossC === 10000 && r.lines[1].grossC === 20000);
}

// 两班分开 · Two shifts are calculated separately (own pool and people each).
{
  const lib = [card('a', 'A', 100), card('b', 'B', 100)];
  const lunch = E.calculate(state(lib, [pick('a')], 500));
  const dinner = E.calculate(state(lib, [pick('a'), pick('b')], 800));
  check('lunch alone: $500.00 to A', lunch.lines[0].grossC === 50000);
  check('dinner separate: $400.00 each', dinner.lines[0].grossC === 40000 && dinner.lines[1].grossC === 40000);
}

// 无人上班 · Nobody picked -> a readable error, not a crash.
{
  const r = E.calculate(state([card('a', 'A', 100)], [], 1000));
  check('no staff gives an error message', r.errors.length > 0);
}

// 验收 · Acceptance check (DC, 2026-12-02): pool $1,800; A at 10% share = $180 gross;
// a 10% mistake deduction = $18. House: A net $162, house line $18. Pool: A net $162, others +$18 in total.
{
  const lib = [card('a', 'A', 10), card('b', 'B', 90)];
  const house = E.calculate(state(lib, [pick('a', undefined, [{ id: 'v1', pct: '10', reason: '其他', note: '', dest: 'house' }]), pick('b')], 1800));
  const ha = house.lines.find((l) => l.empId === 'a'), hb = house.lines.find((l) => l.empId === 'b');
  check('acceptance: A gross = $180.00', ha.grossC === 18000);
  check('acceptance: house deduction = $18.00', ha.dedC === 1800);
  check('acceptance: house case A net = $162.00', ha.netC === 16200);
  check('acceptance: house case house line = $18.00', house.houseC === 1800);
  check('acceptance: house case reconciled', house.reconciled === true);

  const pool = E.calculate(state(lib, [pick('a', undefined, [{ id: 'v2', pct: '10', reason: '其他', note: '', dest: 'pool' }]), pick('b')], 1800));
  const pa = pool.lines.find((l) => l.empId === 'a'), pb = pool.lines.find((l) => l.empId === 'b');
  check('acceptance: pool case A net = $162.00', pa.netC === 16200);
  check('acceptance: pool case others gain exactly $18.00', pb.netC - hb.netC === 1800);
  check('acceptance: pool case reconciled', pool.reconciled === true);
  check('acceptance: pool case has no house line', pool.houseC === 0);
}

console.log(ok ? 'ALL PASS' : 'SOME FAILED');
process.exit(ok ? 0 : 1);
