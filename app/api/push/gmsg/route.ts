// Push a csoport többi tagjának, ha valaki írt a csoportos chatbe. A küldő hívja; csak a saját, friss üzenetére működik.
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
  let id = 0;
  try { id = Number((await req.json()).id); } catch { /* üres törzs */ }
  if (!id) return new Response('Bad request', { status: 400 });

  const { data: m, error: e1 } = await sb.from('group_messages').select('id, group_id, from_id, body, created_at').eq('id', id).maybeSingle();
  if (e1) return Response.json({ error: 'db', code: e1.code }, { status: 500 });
  if (!m || m.from_id !== u.user.id) return new Response('Not found', { status: 404 });
  if (Date.now() - new Date(m.created_at).getTime() > 2 * 60 * 1000) return Response.json({ sent: 0, old: true });

  const [{ data: g }, { data: mem }, { data: me }] = await Promise.all([
    sb.from('chat_groups').select('name').eq('id', m.group_id).maybeSingle(),
    sb.from('chat_members').select('user_id').eq('group_id', m.group_id),
    sb.from('players').select('nick').eq('id', m.from_id).maybeSingle(),
  ]);
  const to = (mem || []).map((x) => x.user_id).filter((x) => x !== m.from_id);
  if (!to.length) return Response.json({ sent: 0 });
  const { data: subs } = await sb.from('push_subs').select('*').in('user_id', to);
  webpush.setVapidDetails('https://kapufa-quiz-ysxx.vercel.app', VAPID_PUBLIC, priv);
  const text = String(m.body).length > 110 ? String(m.body).slice(0, 107) + '…' : String(m.body);
  const payload = JSON.stringify({ title: `💬 ${g?.name || 'Csoport'}`, body: `${me?.nick || 'Valaki'}: ${text}`, tag: 'kapufa-g-' + m.group_id, url: '/#msgs' });
  let sent = 0; const dead: string[] = [];
  await Promise.all((subs || []).map(async (s) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600 }); sent++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) dead.push(s.endpoint); }
  }));
  if (dead.length) await sb.from('push_subs').delete().in('endpoint', dead);
  return Response.json({ sent });
}
