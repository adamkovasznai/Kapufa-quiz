// Játék közben az app maradjon a játékban (Ádám, 2026-12-27): a lehúzás ne frissítse az oldalt, és ha mégis újratöltődik,
// a játékos ugyanoda kerüljön vissza. A pillanatkép a sessionStorage-ban él: a frissítést túléli, az app bezárását nem
// (olyankor a főoldal „Folytatom” sora viszi vissza).
/* eslint-disable */

export const GAMES = ['who', 'whoRes', 'prac', 'k3', 'solo', 'xTop', 'xAbc', 'xMc', 'fin', 'sz', 'lvRoom'];
export const inGame = (v) => GAMES.includes(v);

const KEY = 'kapufa:here';
export const snapSave = (o) => { try { o ? sessionStorage.setItem(KEY, JSON.stringify(o)) : sessionStorage.removeItem(KEY); } catch (e) {} };
export const snapLoad = () => { try { const o = JSON.parse(sessionStorage.getItem(KEY)); return o && inGame(o.v) ? o : null; } catch (e) { return null; } };

/* a lap tetején lefelé húzás indítaná a frissítést. A CSS (html.ing) Androidon elég, az iPhone kezdőképernyős appjában nem mindig,
   ezért ott a mozdulatot is elnyeljük. Nagyításnál, nyitott billentyűzet miatt eltolt képernyőnél és belső görgetőben nem nyúlunk hozzá. */
export function blockPull(active) {
  let x = 0, y = 0, on = false;
  const vv = window.visualViewport;
  const scrolled = (el) => { for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) if (el.scrollTop > 0) return true; return false; };
  document.addEventListener('touchstart', (e) => {
    on = e.touches.length === 1 && active() && !scrolled(e.target);
    if (on) { x = e.touches[0].clientX; y = e.touches[0].clientY; }
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!on || !e.cancelable || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - y, dx = Math.abs(e.touches[0].clientX - x);
    if (dy > 0 && dy > dx && window.scrollY <= 0 && !(vv && (vv.offsetTop > 1 || vv.scale > 1.01))) e.preventDefault();
  }, { passive: false });
}
