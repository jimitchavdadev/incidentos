'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { ServiceStatusBadge, SeverityBadge } from '@/components/Badges';
import { apiFetch } from '@/lib/api';
import type { ComponentStatus, ServiceItem, Severity } from '@/lib/types';

interface PublicSnapshot {
  overallStatus: ComponentStatus;
  services: ServiceItem[];
  activeIncidents: Array<{
    id: string;
    key: string;
    title: string;
    severity: Severity;
    status: string;
    detectedAt: string;
    service: { name: string };
  }>;
  updates: Array<{
    id: string;
    title: string;
    body: string;
    componentStatus: ComponentStatus;
    publishedAt: string;
  }>;
}

export default function PublicStatusPage() {
  const [data, setData] = useState<PublicSnapshot | null>(null);

  useEffect(() => {
    apiFetch<PublicSnapshot>('/status-page/public').then(setData);
  }, []);

  return (
    <div className="min-h-screen bg-[#090d16] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-amber-400" />
            <h1 className="text-2xl font-bold text-white">IncidentOS System Status</h1>
          </div>
          <Link href="/" className="btn-secondary text-xs">
            <ArrowLeft className="h-3.5 w-3.5" /> War Room
          </Link>
        </div>

        {data && (
          <>
            <div className="panel flex items-center justify-between p-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Overall Platform Health</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {data.overallStatus === 'OPERATIONAL' ? 'All Systems Operational' : `Active Degradation: ${data.overallStatus.replace('_', ' ')}`}
                </p>
              </div>
              <ServiceStatusBadge status={data.overallStatus} />
            </div>

            <section className="panel p-5">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Component Status</h2>
              <div className="divide-y divide-slate-800">
                {data.services.map((svc) => (
                  <div key={svc.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-slate-100">{svc.name}</p>
                      <p className="text-xs text-slate-400">{svc.description}</p>
                    </div>
                    <ServiceStatusBadge status={svc.status} />
                  </div>
                ))}
              </div>
            </section>

            {data.activeIncidents.length > 0 && (
              <section className="panel p-5">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Active Advisories</h2>
                <div className="space-y-3">
                  {data.activeIncidents.map((inc) => (
                    <div key={inc.id} className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-400">{inc.key}</span>
                        <SeverityBadge severity={inc.severity} />
                        <span className="text-xs text-slate-400">{inc.service.name}</span>
                      </div>
                      <p className="text-sm font-medium text-white">{inc.title}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="panel p-5">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Recent Status Updates</h2>
              <div className="space-y-3">
                {data.updates.map((upd) => (
                  <article key={upd.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                    <div className="mb-1 flex items-center justify-between">
                      <h3 className="font-medium text-white">{upd.title}</h3>
                      <ServiceStatusBadge status={upd.componentStatus} />
                    </div>
                    <p className="text-sm text-slate-300">{upd.body}</p>
                    <time className="mt-2 block font-mono text-[11px] text-slate-500">
                      {new Date(upd.publishedAt).toLocaleString()}
                    </time>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
