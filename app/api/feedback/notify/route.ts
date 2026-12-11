// E-mail Ádámnak minden új visszajelzésről (Resend). A kliens a beküldés után hívja a saját Supabase-tokenjével;
// a levél tartalma az adatbázisból jön (a játékos legutóbbi, 2 percnél frissebb visszajelzése), nem a kérésből.
// Titkok (Vercel env): RESEND_API_KEY, FEEDBACK_EMAIL vagy NEXT_PUBLIC_FEEDBACK_EMAIL (címzett), SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tghebmwtfsluoalfbmuk.supabase.co';
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY, to = (process.env.FEEDBACK_EMAIL || process.env.NEXT_PUBLIC_FEEDBACK_EMAIL || '').trim(), svc = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !to || !svc) return Response.json({ error: 'not configured', resend: !!key, to: !!to, svc: !!svc }, { status: 500 });
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!jwt) return new Response('Unauthorized', { status: 401 });
  const sb = createClient(URL_, svc, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await sb.auth.getUser(jwt);
  if (ue || !u.user) return new Response('Unauthorized', { status: 401 });

  const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const { data: rows, error } = await sb.from('feedback').select('*').eq('user_id', u.user.id).gte('created_at', since).order('id', { ascending: false }).limit(1);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const f = rows?.[0];
  if (!f) return Response.json({ sent: 0 });

  const when = new Intl.DateTimeFormat('hu-HU', { timeZone: 'Europe/Budapest', dateStyle: 'short', timeStyle: 'short' }).format(new Date(f.created_at));
  const html = `<p><b>${esc(f.nick || 'névtelen')}</b> · ${esc(when)}${f.page ? ' · oldal: ' + esc(f.page) : ''}</p>
<p style="white-space:pre-wrap;font-size:15px">${esc(f.msg)}</p>
${f.contact ? `<p>Elérhetőség: ${esc(f.contact)}</p>` : ''}
<p style="color:#888;font-size:12px">#${esc(f.id)} · ${esc(f.ua)}</p>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.FEEDBACK_FROM || 'Kapufa <onboarding@resend.dev>', to: [to], subject: `Kapufa visszajelzés: ${String(f.msg).slice(0, 60)}`, html }),
  });
  if (!r.ok) return Response.json({ error: 'resend ' + r.status, detail: (await r.text()).slice(0, 300) }, { status: 502 });
  return Response.json({ sent: 1 });
}
