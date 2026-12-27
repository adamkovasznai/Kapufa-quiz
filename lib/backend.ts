// Supabase-adapter: ugyanazt a kis felületet adja, amit a játékmotor a pilotban használt
// (db.doc('players/<id>').get/set, db.collection('players').onSnapshot, user.id()).
import { mergeSz } from './szezon-core.js';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type Doc = { nick?: string; days?: Record<string, unknown>; solo?: Record<string, unknown> };
type Row = Doc & { id: string };

// A publishable kulcs nyilvánosra van szánva (a jogosultságokat az RLS szabályok adják), ezért lehet itt alapértelmezett.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tghebmwtfsluoalfbmuk.supabase.co';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ACttvi4lxO80bNfHwPKuBA_NVIt_dCp';

function toDoc(r: Row): Doc {
  return { nick: r.nick ?? undefined, days: r.days ?? {}, solo: r.solo ?? {} };
}

async function ensureUser(sb: SupabaseClient): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  if (data.session?.user) return data.session.user.id;
  const { data: d2, error } = await sb.auth.signInAnonymously();
  if (error) throw error;
  return d2.user?.id ?? null;
}

export function makeBackend() {
  if (!URL || !KEY) return undefined; // nincs beállítva: a játék offline módban megy, tabella nélkül
  const sb = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  let uidP: Promise<string | null> | null = null;
  const uid = () => (uidP = uidP || ensureUser(sb));

  const db = {
    doc(path: string) {
      const id = path.split('/')[1];
      return {
        async get() {
          const { data, error } = await sb.from('players').select('*').eq('id', id).maybeSingle();
          if (error) throw error;
          return { exists: !!data, data: () => (data ? toDoc(data as Row) : undefined) };
        },
        async set(d: Doc) {
          const { error } = await sb.from('players').upsert({ id, nick: d.nick ?? null, days: d.days ?? {}, solo: d.solo ?? {}, updated_at: new Date().toISOString() });
          if (error) throw error;
        },
      };
    },
    collection(_name: string) {
      return {
        onSnapshot(next: (s: { docs: { id: string; data: () => Doc }[] }) => void, onErr?: (e: unknown) => void) {
          let alive = true;
          const load = async () => {
            const { data, error } = await sb.from('players').select('*');
            if (!alive) return;
            if (error) { onErr?.(error); return; }
            next({ docs: (data as Row[]).map((r) => ({ id: r.id, data: () => toDoc(r) })) });
          };
          load();
          const ch = sb.channel('players-live')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, () => load())
            .subscribe();
          const poll = setInterval(load, 60000); // ha a realtime kiesne
          return () => { alive = false; clearInterval(poll); sb.removeChannel(ch); };
        },
      };
    },
  };

  // Fiók: a névtelen játékos e-mail + jelszóval menthető (ugyanaz az azonosító marad),
  // másik eszközön ugyanezzel be lehet lépni. Belépéskor az eszközön addig gyűjtött eredmény beolvad a fiókba.
  const auth = {
    async info() {
      const { data } = await sb.auth.getUser();
      const u = data.user;
      return u ? { email: u.email || '', anon: !!u.is_anonymous } : null;
    },
    async link(email: string, password: string) {
      const { error } = await sb.auth.updateUser({ email, password });
      if (error) throw error;
      const { data } = await sb.auth.getUser();
      if (data.user?.is_anonymous || data.user?.email !== email) {
        // a Supabase megerősítő levelet akar küldeni: a „Confirm email” be van kapcsolva
        throw Object.assign(new Error('confirm'), { code: 'confirm_needed' });
      }
    },
    async login(email: string, password: string) {
      const { data: cur } = await sb.auth.getUser();
      let old: Row | null = null;
      if (cur.user?.is_anonymous) {
        const { data } = await sb.from('players').select('*').eq('id', cur.user.id).maybeSingle();
        old = (data as Row) || null;
      }
      // a névtelen játékos saját bajnokságai: belépés után a fiókkal is csatlakozunk hozzájuk
      let codes: string[] = [];
      if (cur.user?.is_anonymous) {
        const { data: lg } = await sb.from('leagues').select('code');
        codes = ((lg as { code: string }[]) || []).map((x) => x.code);
      }
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      for (const c of codes) await sb.rpc('join_league', { p_code: c }).then(() => {}, () => {});
      const id = data.user.id;
      uidP = Promise.resolve(id);
      if (old && old.id !== id) {
        const { data: t } = await sb.from('players').select('*').eq('id', id).maybeSingle();
        const tgt = (t as Row) || { id };
        const days = Object.assign({}, old.days || {}, tgt.days || {});
        // a két fiók szezonjaiból hetente a jobbik marad
        if (old.days?._sz || tgt.days?._sz) (days as Record<string, unknown>)._sz = mergeSz(tgt.days?._sz, old.days?._sz);
        const solo: Record<string, unknown> = Object.assign({}, tgt.solo || {});
        for (const [k, v] of Object.entries(old.solo || {})) {
          const a = Number(solo[k]), b = Number(v);
          if (solo[k] == null || (!isNaN(a) && !isNaN(b) && b > a)) solo[k] = v;
        }
        await sb.from('players').upsert({ id, nick: tgt.nick ?? old.nick ?? null, days, solo, updated_at: new Date().toISOString() });
      }
    },
    async logout() {
      await sb.auth.signOut({ scope: 'local' });
    },
  };

  // Push-feliratkozás mentése: biztonsági függvényen át, mindig a bejelentkezett játékoshoz kötve
  type Sub = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  const push = {
    async save(s: Sub, prefs: { m?: boolean; e?: boolean }) {
      await uid();
      const { error } = await sb.rpc('save_push_sub', { p_endpoint: s.endpoint, p_p256dh: s.keys?.p256dh, p_auth: s.keys?.auth, p_morning: prefs.m !== false, p_evening: prefs.e !== false });
      if (error) throw error;
    },
    async test() {
      const { data } = await sb.auth.getSession();
      const r = await fetch('/api/push/test', { method: 'POST', headers: { authorization: `Bearer ${data.session?.access_token || ''}` } });
      if (!r.ok) throw new Error('test ' + r.status);
      return (await r.json()) as { sent: number };
    },
    async remove(endpoint: string) {
      const { error } = await sb.rpc('delete_push_sub', { p_endpoint: endpoint });
      if (error) throw error;
    },
  };

  // Saját bajnokságok: a tagság és a beállítás itt van, a pontok a players.days-ből jönnek
  type Modes = { who?: string[]; tr?: boolean };
  const leagues = {
    async mine() {
      await uid();
      const { data, error } = await sb.from('leagues').select('id, code, name, owner, modes, created_at, league_members(user_id, joined_at)').order('created_at');
      if (error) throw error;
      return data as { id: string; code: string; name: string; owner: string; modes: Modes; created_at: string; league_members: { user_id: string; joined_at: string }[] }[];
    },
    async create(name: string, modes: Modes) {
      await uid();
      const { data, error } = await sb.rpc('create_league', { p_name: name, p_modes: modes });
      if (error) throw error;
      return (Array.isArray(data) ? data[0] : data) as { id: string; code: string };
    },
    async preview(code: string) {
      await uid();
      const { data, error } = await sb.rpc('league_preview', { p_code: code });
      if (error) throw error;
      return ((data as unknown[]) || [])[0] as { id: string; name: string; modes: Modes; members: number; joined: boolean } | undefined;
    },
    async join(code: string) {
      await uid();
      const { data, error } = await sb.rpc('join_league', { p_code: code });
      if (error) throw error;
      return data as string;
    },
    async update(id: string, name: string, modes: Modes) {
      const { error } = await sb.rpc('update_league', { p_id: id, p_name: name, p_modes: modes });
      if (error) throw error;
    },
    async leave(id: string) {
      const { error } = await sb.rpc('leave_league', { p_id: id });
      if (error) throw error;
    },
    async remove(id: string) {
      const { error } = await sb.rpc('delete_league', { p_id: id });
      if (error) throw error;
    },
  };

  // Élő meccs: Realtime csatorna szobánként (broadcast + presence), adatbázis-tábla nem kell hozzá
  type LiveMeta = { id: string; nick: string; host: boolean };
  type LiveOn = { st(p: any): void; ans(p: any): void; hello(p: any): void; bye(p: any): void; presence(l: LiveMeta[]): void; status(s: string): void };
  const live = {
    me: () => uid(),
    join(code: string, meta: LiveMeta, on: LiveOn) {
      const ch = sb.channel('kapufa-live-' + code, { config: { broadcast: { self: false, ack: false }, presence: { key: meta.id } } });
      for (const ev of ['st', 'ans', 'hello', 'bye'] as const) ch.on('broadcast', { event: ev }, (m) => on[ev](m.payload));
      ch.on('presence', { event: 'sync' }, () => {
        const st = ch.presenceState() as Record<string, LiveMeta[]>;
        on.presence(Object.values(st).map((a) => a[0]).filter(Boolean));
      });
      ch.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') { await ch.track(meta); on.status('on'); }
        else on.status(status);
      });
      return {
        send(event: string, payload: unknown) { ch.send({ type: 'broadcast', event, payload }); },
        leave() { sb.removeChannel(ch); },
      };
    },
  };

  return {
    async use(name: string) {
      if (name === 'live') { await uid(); return live; }
      if (name === 'leagues') return leagues;
      if (name === 'auth') return auth;
      if (name === 'feedback') return {
        async send(r: { nick?: string; page?: string; msg: string; contact?: string }) {
          const id = await uid();
          const { error } = await sb.from('feedback').insert({ user_id: id, nick: r.nick ?? null, page: r.page ?? null, msg: r.msg, contact: r.contact || null, ua: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 200) : null });
          if (error) throw error;
          // e-mail Ádámnak (ha nem megy ki, a visszajelzés attól még el van mentve)
          sb.auth.getSession().then(({ data }) => fetch('/api/feedback/notify', { method: 'POST', headers: { authorization: `Bearer ${data.session?.access_token || ''}` } })).catch(() => {});
        },
      };
      if (name === 'push') return push;
      if (name === 'msg') return {
        async me() { return uid(); },
        async list() {
          const id = await uid();
          const { data, error } = await sb.from('messages').select('id, created_at, from_id, to_id, body, read_at').or(`from_id.eq.${id},to_id.eq.${id}`).order('created_at', { ascending: false }).limit(300);
          if (error) throw error;
          return data || [];
        },
        async send(to: string, body: string) {
          await uid();
          const { data, error } = await sb.from('messages').insert({ to_id: to, body }).select('id').single();
          if (error) throw error;
          sb.auth.getSession().then(({ data: s }) => fetch('/api/push/msg', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.session?.access_token || ''}` }, body: JSON.stringify({ id: data.id }) })).catch(() => {});
        },
        async markRead(from: string) {
          const id = await uid();
          await sb.from('messages').update({ read_at: new Date().toISOString() }).eq('to_id', id).eq('from_id', from).is('read_at', null);
        },
        // csoportos chat (ha a groups.sql még nem futott, a groups() hibát dob, és a felület elrejti)
        async groups() {
          await uid();
          const { data: mem, error } = await sb.from('chat_members').select('group_id, user_id, last_read');
          if (error) throw error;
          const ids = [...new Set((mem || []).map((x) => x.group_id))];
          if (!ids.length) return { groups: [], members: [], msgs: [] };
          const [{ data: gs }, { data: ms }] = await Promise.all([
            sb.from('chat_groups').select('id, name, created_by, created_at').in('id', ids),
            sb.from('group_messages').select('id, group_id, from_id, body, created_at').in('group_id', ids).order('created_at', { ascending: false }).limit(500),
          ]);
          return { groups: gs || [], members: mem || [], msgs: ms || [] };
        },
        async createGroup(name: string, members: string[]) {
          await uid();
          const { data, error } = await sb.rpc('create_chat_group', { p_name: name || null, p_members: members });
          if (error) throw error;
          return data as string;
        },
        async sendG(gid: string, body: string) {
          await uid();
          const { data, error } = await sb.from('group_messages').insert({ group_id: gid, body }).select('id').single();
          if (error) throw error;
          sb.auth.getSession().then(({ data: s }) => fetch('/api/push/gmsg', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.session?.access_token || ''}` }, body: JSON.stringify({ id: data.id }) })).catch(() => {});
        },
        async readG(gid: string) {
          const id = await uid();
          await sb.from('chat_members').update({ last_read: new Date().toISOString() }).eq('group_id', gid).eq('user_id', id);
        },
        async leaveG(gid: string) {
          const id = await uid();
          const { error } = await sb.from('chat_members').delete().eq('group_id', gid).eq('user_id', id);
          if (error) throw error;
        },
        subscribe(cb: () => void) {
          const ch = sb.channel('msgs-live').on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => cb())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'group_messages' }, () => cb())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_members' }, () => cb()).subscribe();
          const poll = setInterval(cb, 60000);
          return () => { clearInterval(poll); sb.removeChannel(ch); };
        },
      };
      await uid();
      if (name === 'db') return db;
      if (name === 'user') return { id: uid };
      return null;
    },
  };
}
