// Supabase-adapter: ugyanazt a kis felületet adja, amit a játékmotor a pilotban használt
// (db.doc('players/<id>').get/set, db.collection('players').onSnapshot, user.id()).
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

  return {
    async use(name: string) {
      await uid();
      if (name === 'db') return db;
      if (name === 'user') return { id: uid };
      return null;
    },
  };
}
