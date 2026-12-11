'use client';
import { useEffect, useRef } from 'react';
import DATA from '@/lib/data.json';
import { makeBackend } from '@/lib/backend';

export default function Game() {
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !ref.current) return;
    started.current = true;
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
    import('@/lib/engine').then(({ start }) => start(ref.current!, makeBackend(), DATA));
  }, []);
  return (
    <div className="app" id="app" ref={ref}>
      <p style={{ color: '#94A3B8' }}>Három halott kutya betöltése…</p>
    </div>
  );
}
