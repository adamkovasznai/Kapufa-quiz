// Napi push értesítések. A Vercel Cron hívja (vercel.json):
//   reggel: ?kind=morning – „Itt a mai forduló”
//   este:   ?kind=evening – csak annak, aki ma még nem játszott
// Titkok (Vercel env): VAPID_PRIVATE_KEY, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET. Ezek nincsenek a repóban.
import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tghebmwtfsluoalfbmuk.supabase.co';
const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 'BA3sE27QiCBorV3fyA1qMMNl3Eax1CUiiuvZVb1zHmAmKuO6zqMMqwkSPNYLYC1dhLQRd8HZJGhCJj05FHj-3kA';

type Sub = { endpoint: string; user_id: string; p256dh: string; auth: string; morning: boolean; evening: boolean };

// a mai nap Budapesten, a játék dátumformátumában (ÉÉÉÉ-HH-NN)
function todayBudapest() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

const MSG = {
  morning: { title: 'Itt a mai forduló ⚽', body: 'Új Ki vagyok? játékosok minden szinten, és új napi átigazolás-lista. Szerezd meg az első helyet a tabellán!', tag: 'kapufa-morning' },
  evening: { title: 'Még nem játszottál ma', body: 'Éjfélig van időd a mai fordulóra. Pár perc az egész!', tag: 'kapufa-evening' },
};

export async function GET(req: Request) {
  const secret = (process.env.CRON_SECRET || '').trim();
  // a hibaüzenet megmondja, hiányzik-e a változó (az értékét nem árulja el)
  if (!secret) return new Response('Unauthorized: CRON_SECRET is not set on this deployment', { status: 401 });
  if ((req.headers.get('authorization') || '').trim() !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 });
  const priv = process.env.VAPID_PRIVATE_KEY, svc = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!priv || !svc) return Response.json({ error: 'missing VAPID_PRIVATE_KEY or SUPABASE_SERVICE_ROLE_KEY' }, { status: 500 });

  const q = new URL(req.url).searchParams;
  // kind=custom: egyedi üzenet mindenkinek (csak a CRON_SECRET birtokában, kézzel indítva)
  const custom = q.get('kind') === 'custom' ? { title: (q.get('title') || 'Kapufa').slice(0, 80), body: (q.get('body') || '').slice(0, 200), tag: 'kapufa-custom-' + Date.now() } : null;
  const kind = q.get('kind') === 'evening' ? 'evening' : 'morning';
  // on=ÉÉÉÉ-HH-NN: csak azon a napon (Budapest) küld – egyszeri, időzített üzenetekhez a vercel.json-ban
  const on = q.get('on');
  if (on && on !== todayBudapest()) return Response.json({ skipped: true, on, today: todayBudapest() });
  const dry = new URL(req.url).searchParams.get('dry') === '1';
  webpush.setVapidDetails('https://kapufa-quiz-ysxx.vercel.app', VAPID_PUBLIC, priv);
  const sb = createClient(URL_, svc, { auth: { persistSession: false, autoRefreshToken: false } });

  const base = sb.from('push_subs').select('*');
  const { data: subs, error } = await (custom ? base : base.eq(kind, true));
  if (error) return Response.json({ error: error.message }, { status: 500 });
  let list = (subs || []) as Sub[];

  // kind=custom&nick=…: csak az adott becenevű játékos(ok) eszközeire
  const nick = custom ? (q.get('nick') || '').trim() : '';
  if (nick) {
    const { data: ps, error: e3 } = await sb.from('players').select('id').ilike('nick', nick);
    if (e3) return Response.json({ error: e3.message }, { status: 500 });
    const ids = new Set((ps || []).map((p) => p.id));
    list = list.filter((s) => ids.has(s.user_id));
    if (dry) return Response.json({ kind: 'custom', nick, players: ids.size, would_send: list.length });
  }
  // kind=custom&except=…: mindenkinek, kivéve az adott becenevű játékos(oka)t
  const except = custom ? (q.get('except') || '').trim() : '';
  if (except) {
    const { data: ps, error: e4 } = await sb.from('players').select('id').ilike('nick', except);
    if (e4) return Response.json({ error: e4.message }, { status: 500 });
    const ids = new Set((ps || []).map((p) => p.id));
    list = list.filter((s) => !ids.has(s.user_id));
  }
  // kind=custom&dry=1&who=1: a feliratkozók becenevei (eszközszámmal), hogy lássuk, kinek menne
  if (custom && dry && q.get('who') === '1') {
    const ids = [...new Set(list.map((s) => s.user_id))];
    const { data: ps } = await sb.from('players').select('id, nick').in('id', ids);
    const nickOf = new Map((ps || []).map((p) => [p.id, p.nick || '(nincs becenév)']));
    const who: Record<string, number> = {};
    for (const s of list) { const n = nickOf.get(s.user_id) || '(nincs játékos sor)'; who[n] = (who[n] || 0) + 1; }
    return Response.json({ kind: 'custom', except, would_send: list.length, who });
  }

  if (!custom && kind === 'evening' && list.length) {
    // aki ma már bármit játszott a Bajnokságban (Ki vagyok? vagy napi átigazolás-lista), az nem kap emlékeztetőt
    const today = todayBudapest();
    const ids = [...new Set(list.map((s) => s.user_id))];
    const { data: ps, error: e2 } = await sb.from('players').select('id, days').in('id', ids);
    if (e2) return Response.json({ error: e2.message }, { status: 500 });
    const played = new Set((ps || []).filter((p) => Object.values((p.days || {}) as Record<string, { d?: string }>).some((v) => v && v.d === today)).map((p) => p.id));
    list = list.filter((s) => !played.has(s.user_id));
  }
  if (dry) return Response.json({ kind: custom ? 'custom' : kind, would_send: list.length });

  const payload = JSON.stringify({ ...(custom || MSG[kind]), url: '/' });
  let sent = 0, gone = 0, failed = 0;
  const dead: string[] = [];
  await Promise.all(list.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 6 * 3600, urgency: 'normal' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { dead.push(s.endpoint); gone++; } else failed++;
    }
  }));
  if (dead.length) await sb.from('push_subs').delete().in('endpoint', dead);
  return Response.json({ kind: custom ? 'custom' : kind, sent, gone, failed });
}
