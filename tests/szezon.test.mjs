// A Szezon tiszta logikájának tesztjei: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../lib/szezon-core.js';

const D = JSON.parse(readFileSync(new URL('../lib/szezon-data.json', import.meta.url)));
const pl = (n, r, ...pos) => ({ i: n, n: 'J' + n, r, pos });
const empty = () => Array(11).fill(null);

test('adat: minden csapatnak van neve, éve, címe, színe és kerete, az erők 50 és 99 között', () => {
  assert.ok(D.t.length >= 160);
  assert.equal(new Set(D.t.map((t) => t[0] + t[1])).size, D.t.length);
  for (const t of D.t) {
    assert.ok(t[1] >= 2000 && t[1] <= 2026 && t[2] && /^#/.test(t[3]), t[0]);
    const s = C.squad(D, D.t.indexOf(t));
    assert.ok(s.length >= 12, `${t[0]} ${t[1]}: ${s.length}`);
    for (const p of s) { assert.ok(p.n && p.r >= 50 && p.r <= 99); assert.ok(p.pos.every((x) => C.SLOTS.some((z) => z[0] === x)), p.n); }
    assert.equal(new Set(s.map((p) => p.i)).size, s.length);
  }
});

test('felállás: a több poszton játszó arrébb megy, ha kell', () => {
  let xi = C.place(empty(), pl(1, 80, 'RB', 'CB')).xi;
  const r = C.place(xi, pl(2, 85, 'RB'));
  assert.equal(r.xi[1].i, 2);
  assert.ok([2, 3].includes(r.xi.findIndex((x) => x && x.i === 1)));
  xi = C.place(empty(), pl(1, 90, 'GK')).xi;
  assert.equal(C.place(xi, pl(2, 95, 'GK')), null);
});

test('az ifista bárhol elfér, és utat ad a később jövő játékosnak', () => {
  const y = { i: -1, n: 'Ifista', r: C.YOUTH, pos: [], y: 1 };
  const xi = C.place(empty(), y).xi;
  const r = C.place(xi, pl(5, 93, 'GK'));
  assert.equal(r.xi[0].i, 5);
  assert.equal(r.xi.filter(Boolean).length, 2);
});

test('pörgetés: nem jön kétszer ugyanaz, és mindig van kit igazolni', () => {
  const rand = C.rng(7);
  for (let g = 0; g < 15; g++) {
    let xi = empty(); const used = [];
    for (let k = 0; k < 11; k++) {
      const t = C.spin(D, xi, used, [], rand); assert.ok(!used.includes(t)); used.push(t);
      const o = C.options(D, t, xi); assert.ok(o.length, D.t[t][0]);
      xi = C.place(xi, o[Math.floor(rand() * o.length)]).xi;
    }
    assert.equal(xi.filter(Boolean).length, 11);
  }
});

test('bajnokság: 38 forduló, kiegyenlített mérleg, ugyanaz a mag ugyanazt adja', () => {
  const xi = Array.from({ length: 11 }, (_, k) => pl(k, 90)), a = C.season(D, xi, 42);
  assert.deepEqual(a, C.season(D, xi, 42));
  assert.equal(a.tab.length, 20); assert.equal(a.tab[a.me].t, -1);
  for (const x of a.tab) { assert.equal(x.w + x.d + x.l, 38); assert.equal(x.p, 3 * x.w + x.d); }
  assert.equal(a.tab.reduce((s, x) => s + x.w - x.l, 0), 0);
  assert.equal(a.tab.reduce((s, x) => s + x.gf - x.ga, 0), 0);
});

test('nehézség: a jobb csapat több pontot szerez, de a cím nem jár', () => {
  const run = (r) => { let p = 0, c = 0; for (let g = 0; g < 60; g++) { const s = C.season(D, Array.from({ length: 11 }, (_, k) => pl(k, r)), g * 11 + 3); p += s.tab[s.me].p; c += s.me === 0; } return [p / 60, c / 60]; };
  const w = run(84), m = run(90), s = run(93.3);
  assert.ok(w[0] < m[0] && m[0] < s[0]);
  assert.ok(m[1] < 0.2 && s[1] > 0.15 && s[1] < 0.7, String([m, s]));
});

test('eredmény: hetente a legjobb marad, az örök rekord külön, legfeljebb 8 hét', () => {
  let r = C.addResult(C.EMPTY(), '2026-12-21', '2026-12-27', [70, 20, 10, 8]);
  assert.ok(r.week && r.all && !r.was);
  r = C.addResult(r.sz, '2026-12-21', '2026-12-27', [65, 19, 8, 11]);
  assert.ok(!r.week && !r.all); assert.deepEqual(r.sz.w['2026-12-21'], [70, 20, 10, 8]); assert.equal(r.sz.n, 2);
  r = C.addResult(r.sz, '2026-12-28', '2026-12-28', [66, 19, 9, 10]);
  assert.ok(r.week && !r.all); assert.equal(r.sz.b[0], 70);
  let z = C.EMPTY(); for (let k = 10; k < 22; k++) z = C.addResult(z, `2026-01-${k}`, 'x', [k, 1, 1, 1]).sz;
  assert.equal(Object.keys(z.w).length, 8);
});

test('két mentés egyesítése: minden hétből a jobbik', () => {
  const m = C.mergeSz({ w: { a: [50, 1, 1, 1], b: [60, 1, 1, 1] }, b: [60, 1, 1, 1, 'x'], n: 3 }, { w: { a: [55, 1, 1, 1] }, b: [55, 1, 1, 1, 'y'], n: 1 });
  assert.deepEqual([m.w.a[0], m.w.b[0], m.b[0], m.n], [55, 60, 60, 3]);
  assert.deepEqual(C.mergeSz(null, null), C.EMPTY());
});

test('rangsor: a többi játékos között, kevés e heti szezonnál az örök rekordokhoz mérve', () => {
  const z = (w, b) => ({ w: w ? { H: [w, 1, 1, 1] } : {}, b: [b, 1, 1, 1, 'x'] }), me = [80, 1, 1, 1];
  let r = C.ranking([{ nick: 'A', z: z(90, 95) }, { nick: 'B', z: z(70, 85) }, { nick: 'C', z: z(80, 80) }, { nick: 'D' }], me, 'H');
  assert.deepEqual([r.n, r.i, r.week], [4, 1, true]);
  r = C.ranking([{ nick: 'A', z: z(90, 95) }, { nick: 'B', z: z(0, 85) }], me, 'H');
  assert.deepEqual([r.n, r.i, r.week], [3, 2, false]);
  assert.deepEqual([C.ranking([], me, 'H').n, C.ranking(null, me, 'H').n], [1, 0]);
});

test('rangsor bajnokságban: csak az e heti szezonok számítanak, akárhány haver játszott', () => {
  const me = [80, 1, 1, 1], r = C.ranking([{ nick: 'A', z: { w: { H: [90, 1, 1, 1] }, b: [95, 1, 1, 1, 'x'] } }, { nick: 'B', z: { w: {}, b: [85, 1, 1, 1, 'x'] } }, { nick: 'C' }], me, 'H', true);
  assert.deepEqual([r.n, r.i, r.week], [2, 1, true]);
});

test('félkész szezon túléli az adatbővítést: a nevek alapján új sorszámot kap, a régi csapat helyett új jön', () => {
  const m = D.p.findIndex((p) => p[0] === 'Lionel Messi'), o = { t: 5, used: [5], no: [1], tries: 1, left: 1, xi: [null, { i: 9999, n: 'Lionel Messi', r: 95, pos: ['RW'] }, { i: -1, n: 'Ifista', y: 1, r: 60, pos: [] }] };
  const r = C.migrate(D, o);
  assert.deepEqual([r.t, r.used, r.xi[1].i, r.xi[2].i, r.left, r.v], [null, [], m, -1, 1, D.t.length]);
  assert.equal(C.migrate(D, r), r);
});
