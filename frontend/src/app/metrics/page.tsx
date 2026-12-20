'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { ReliabilityMetrics } from '@/lib/types';

export default function MetricsPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<ReliabilityMetrics | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<ReliabilityMetrics>('/metrics/reliability').then(setMetrics);
  }, [user]);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Reliability & SLA Metrics</h1>
        <p className="text-sm text-slate-400">Aggregated directly from incident detection, acknowledgement, and resolution timestamps.</p>
      </div>

      {metrics && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="panel p-4">
              <p className="text-xs text-slate-400">MTTA (Ack)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">{metrics.reliability.mttaMinutes} min</p>
            </div>
            <div className="panel p-4">
              <p className="text-xs text-slate-400">MTTR (Resolve)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">{metrics.reliability.mttrMinutes} min</p>
            </div>
            <div className="panel p-4">
              <p className="text-xs text-slate-400">SLA Compliance</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">{metrics.reliability.slaCompliancePct}%</p>
            </div>
            <div className="panel p-4">
              <p className="text-xs text-slate-400">Operational Services</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-300">{metrics.reliability.operationalServicesPct}%</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="panel p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">Incidents by Severity</h2>
              <div className="space-y-3">
                {(['SEV1', 'SEV2', 'SEV3', 'SEV4'] as const).map((sev) => {
                  const val = metrics.bySeverity[sev] || 0;
                  const pct = metrics.totals.incidents ? Math.round((val / metrics.totals.incidents) * 100) : 0;
                  return (
                    <div key={sev}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-mono text-slate-300">{sev}</span>
                        <span className="text-slate-400">{val} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800">
                        <div className="h-2 rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">Incidents by Service & Commander Load</h2>
              <div className="space-y-2">
                {metrics.byService.map((s) => (
                  <div key={s.name} className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs">
                    <span>{s.name}</span>
                    <span className="font-mono text-amber-400">{s.count}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </AppShell>
  );
}
