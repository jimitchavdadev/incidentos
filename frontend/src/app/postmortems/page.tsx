'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { SeverityBadge } from '@/components/Badges';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { PostmortemItem } from '@/lib/types';

export default function PostmortemsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<PostmortemItem[]>([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<PostmortemItem[]>('/postmortems').then(setItems);
  }, [user]);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Blameless Postmortems</h1>
        <p className="text-sm text-slate-400">Root-cause analyses, detection gaps, and corrective action items.</p>
      </div>

      <div className="space-y-4">
        {items.map((pm) => (
          <article key={pm.id} className="panel p-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {pm.incident && (
                <>
                  <Link href={`/incidents/${pm.incident.id}`} className="font-mono text-xs font-bold text-amber-400 hover:underline">
                    {pm.incident.key}
                  </Link>
                  <SeverityBadge severity={pm.incident.severity} />
                </>
              )}
              <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 text-xs text-violet-300">
                {pm.status}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-white">{pm.incident?.title ?? 'Postmortem'}</h2>
            <p className="mt-2 text-sm text-slate-300"><strong className="text-slate-200">Root cause:</strong> {pm.rootCause}</p>
            <p className="mt-1 text-sm text-slate-400"><strong className="text-slate-300">Impact:</strong> {pm.impactSummary}</p>
            {pm.actionItems && pm.actionItems.length > 0 && (
              <div className="mt-3 border-t border-slate-800 pt-3">
                <p className="mb-1.5 text-xs font-semibold uppercase text-slate-400">Action Items ({pm.actionItems.length})</p>
                <div className="flex flex-wrap gap-2">
                  {pm.actionItems.map((a) => (
                    <span key={a.id} className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">
                      {a.title} · <span className="text-amber-300">{a.status}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
        {items.length === 0 && (
          <div className="panel p-8 text-center text-sm text-slate-500">No postmortems created yet.</div>
        )}
      </div>
    </AppShell>
  );
}
