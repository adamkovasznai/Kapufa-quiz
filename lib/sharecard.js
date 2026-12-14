// Eredménykártya megosztása (Ádám, 2026-12-14): a Megosztás gomb képet is küld, nem csak szöveget.
// A kártya egy 1080×1350-es PNG (4:5, Messenger/WhatsApp/Insta jól mutatja), az app színeivel és betűivel.
// Telefonon a rendszer megosztó menüje nyílik (kép + szöveg); ahol fájlt nem lehet megosztani (pl. asztali
// böngésző), a kép letöltődik és a szöveg a vágólapra kerül.
/* eslint-disable */
import { ic } from './icons.js';

const W = 1080, H = 1350, PAD = 84;
/* Gyep stílus (2026-12-14): csíkos zöld pálya, fehér szöveg, sárga kiemelés */
const C = { bg: '#1E9B57', bg2: '#23A75F', sf: 'rgba(255,255,255,.18)', ln: 'rgba(255,255,255,.35)', tx: '#FFFFFF', mu: 'rgba(255,255,255,.85)', ok: '#FFFFFF', ac: '#FFC21A', er: '#E53935' };
const SQ = { ok: '🟩', ac: '🟨', er: '🟥' };

const appUrl = () => { try { return location.origin + '/'; } catch (e) { return ''; } };
const fam = (v, fb) => { try { const f = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return f ? `${f}, ${fb}` : fb; } catch (e) { return fb; } };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* card: { mode, sub, score, max, sq: ['ok'|'ac'|'er'...], rows: [[bal, jobb, saját?]...], text? } */
export function shareText(card) {
  if (card.text) return card.text;
  const sq = (card.sq || []).map((k) => SQ[k] || '').join('');
  const head = ['Kapufa', card.mode, card.sub, card.score != null ? (card.max != null ? `${card.score}/${card.max}` : `${card.score} ${card.unit || ''}`.trim()) : ''].filter(Boolean).join(' · ');
  const rows = (card.rows || []).slice(0, 5).map((r, i) => `${i + 1}. ${r[0]} ${r[1]}`).join('\n');
  return `${head}${sq ? ' ' + sq : ''}${rows ? '\n' + rows : ''}\nJátssz te is: ${appUrl()}`;
}

/* gomb bármelyik eredményképernyőre; a kattintást az engine kezeli (data-share) */
export const shareBtn = (card, cls = 'btn y') => `<button class="${cls}" data-share="${esc(JSON.stringify(card))}">${ic('share', 18)} Megosztás</button>`;

function fit(x, s, max) {
  if (x.measureText(s).width <= max) return s;
  while (s.length > 1 && x.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s + '…';
}
function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

export function drawCard(card) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), D = fam('--f-d', 'Arial Narrow, sans-serif'), B = fam('--f-b', 'system-ui, sans-serif');
  // háttér: a weboldal radiális fénye
  x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
  x.fillStyle = C.bg2; for (let sy = 200; sy < H; sy += 400) x.fillRect(0, sy, W, 200); // nyírt fű csíkjai
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 6; x.beginPath(); x.arc(W / 2, H / 2 + 40, 230, 0, Math.PI * 2); x.stroke();
  // fejléc: KAPUFA + kapufa-vonal
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = C.tx; x.font = `italic 800 64px ${D}`; x.fillText('KAPUFA', PAD, 150);
  x.strokeStyle = C.ac; x.lineWidth = 6; x.lineCap = 'round';
  x.beginPath(); x.moveTo(W - PAD - 120, 152); x.lineTo(W - PAD - 120, 100); x.lineTo(W - PAD, 100); x.lineTo(W - PAD, 152); x.stroke();
  x.fillStyle = C.ln; x.fillRect(PAD, 196, W - PAD * 2, 2);
  // játékmód + részletek
  x.fillStyle = C.tx; x.font = `700 76px ${D}`; x.fillText(fit(x, card.mode || '', W - PAD * 2), PAD, 300);
  if (card.sub) { x.fillStyle = C.mu; x.font = `400 38px ${B}`; x.fillText(fit(x, card.sub, W - PAD * 2), PAD, 362); }
  const rows = (card.rows || []).slice(0, 5);
  let y = rows.length ? 650 : 800;
  // nagy pontszám
  if (card.score != null) {
    const s = String(card.score), m = card.max != null ? '/' + card.max : ' ' + (card.unit || '');
    x.font = `800 300px ${D}`; const ws = x.measureText(s).width; x.font = `700 120px ${D}`; const wm = x.measureText(m).width;
    const x0 = (W - ws - wm - 10) / 2;
    x.fillStyle = C.tx; x.font = `800 300px ${D}`; x.fillText(s, x0, y);
    x.fillStyle = C.mu; x.font = `700 120px ${D}`; x.fillText(m, x0 + ws + 10, y);
  }
  // színes négyzetek
  const sq = card.sq || [];
  if (sq.length) {
    const gap = 14, sz = Math.min(72, (W - PAD * 2 - gap * (sq.length - 1)) / sq.length), tw = sq.length * sz + (sq.length - 1) * gap;
    let sx = (W - tw) / 2; const sy = y + 60;
    sq.forEach((k) => { x.fillStyle = C[k] || C.ln; rr(x, sx, sy, sz, sz, 8); x.fill(); sx += sz + gap; });
    y = sy + sz;
  }
  // lista (pl. élő meccs tabellája)
  if (rows.length) {
    let ry = y + (sq.length ? 110 : 130); const rh = 84;
    rows.forEach((r, i) => {
      if (r[2]) { x.fillStyle = C.sf; rr(x, PAD - 20, ry - 56, W - PAD * 2 + 40, rh - 8, 10); x.fill(); }
      x.textAlign = 'left'; x.fillStyle = C.mu; x.font = `700 44px ${D}`; x.fillText(`${i + 1}.`, PAD, ry);
      x.fillStyle = C.tx; x.font = `${r[2] ? 600 : 400} 40px ${B}`; x.fillText(fit(x, String(r[0]), W - PAD * 2 - 260), PAD + 80, ry);
      x.textAlign = 'right'; x.font = `700 48px ${D}`; x.fillText(String(r[1]), W - PAD, ry);
      ry += rh;
    });
    x.textAlign = 'left';
  }
  // lábléc
  x.fillStyle = C.ln; x.fillRect(PAD, H - 170, W - PAD * 2, 2);
  x.fillStyle = C.mu; x.font = `400 36px ${B}`; x.fillText('Játssz te is:', PAD, H - 92);
  x.fillStyle = C.tx; x.font = `600 36px ${B}`; x.textAlign = 'right'; x.fillText(appUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''), W - PAD, H - 92);
  return cv;
}

// szinkron PNG (a toBlob aszinkron, iPhone-on elveszhet közben a kattintás „engedélye” a megosztáshoz)
function pngFile(cv) {
  const d = cv.toDataURL('image/png'), b = atob(d.split(',')[1]), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new File([u], 'kapufa-eredmeny.png', { type: 'image/png' });
}

/* onMsg(szöveg, 'ok'|'mu') a visszajelzéshez */
export function shareResult(card, onMsg) {
  const text = shareText(card);
  let file = null;
  try { file = pngFile(drawCard(card)); } catch (e) {}
  if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], text }).catch((e) => { if (e && e.name !== 'AbortError') navigator.share({ text }).catch(() => {}); });
    return;
  }
  if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ text }).catch(() => {}); return; }
  // asztali gép: kép letöltése + szöveg a vágólapra
  if (file) { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => onMsg(file ? 'A kép letöltve, a szöveg kimásolva.' : 'Kimásolva, mehet a csoportba!', 'ok'))
    .catch(() => onMsg(file ? 'A kép letöltve.' : 'Nem sikerült kimásolni.', 'mu'));
}
