// Ismétlés elleni sorsolás (Ádám, 2026-12-27: „ismétlődnek a kérdések”).
// Előbb a még nem látott kérdések jönnek véletlen sorrendben; ha elfogytak, a legrégebben látottak.
/* eslint-disable */
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/* items: a teljes kör; key(x): a kérdés állandó azonosítója; seen: a látottak hash-ei, legrégebbi elöl */
export function pickFrom(items, n, key, seen) {
  const at = new Map((seen || []).map((h, i) => [h, i]));
  return mix(items).map((x) => [x, at.has(hash(key(x))) ? at.get(hash(key(x))) : -1]).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x);
}
export function noteSeen(items, key, seen, cap = 1500) {
  const h = items.map((x) => hash(key(x))), s = new Set(h);
  return [...(seen || []).filter((x) => !s.has(x)), ...h].slice(-cap);
}
/* a két lépés együtt, a látottak a böngészőben (LS 'seen': { kör: [hash…] }) */
export function makePick(LS) {
  const all = () => LS.get('seen', {});
  const note = (id, items, key) => { const s = all(); s[id] = noteSeen(items, key, s[id]); LS.set('seen', s); };
  return {
    peek: (id, items, n, key) => pickFrom(items, n, key, all()[id]),
    note,
    pick: (id, items, n, key) => { const r = pickFrom(items, n, key, all()[id]); note(id, r, key); return r; },
  };
}
