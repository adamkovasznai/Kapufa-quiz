// Próbaértesítés: csak a bejelentkezett játékos saját feliratkozásaira megy (Fiók → Értesítések → Próbaértesítés).
import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tghebmwtfsluoalfbmuk.supabase.co';
const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 'BA3sE27QiCBorV3fyA1qMMNl3Eax1CUiiuvZVb1zHmAmKuO6zqMMqwkSPNYLYC1dhLQRd8HZJGhCJj05FHj-3kA';

export async function POST(req: Request) {
  const priv = process.env.VAPID_PRIVATE_KEY, svc = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!priv || !svc) return Response.json({ error: 'not configured' }, { status: 500 });
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!jwt) return new Response('Unauthorized', { status: 401 });
  const sb = createClient(URL_, svc, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await sb.auth.getUser(jwt);
  if (ue || !u.user) return new Response('Unauthorized', { status: 401 });

  const { data: subs, error } = await sb.from('push_subs').select('*').eq('user_id', u.user.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  webpush.setVapidDetails('https://kapufa-quiz-ysxx.vercel.app', VAPID_PUBLIC, priv);
  const payload = JSON.stringify({ title: 'Próbaértesítés ⚽', body: 'Működik! Reggel így szólunk, ha itt a mai forduló.', tag: 'kapufa-test', url: '/' });
  let sent = 0, failed = 0; const dead: string[] = [];
  await Promise.all((subs || []).map(async (s) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 600 }); sent++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) dead.push(s.endpoint); else failed++; }
  }));
  if (dead.length) await sb.from('push_subs').delete().in('endpoint', dead);
  return Response.json({ sent, gone: dead.length, failed });
}
