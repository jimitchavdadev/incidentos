'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Clock, Plus, ShieldAlert, Zap } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AlertStatusBadge, ServiceStatusBadge, SeverityBadge, StatusBadge } from '@/components/Badges';
import { CreateIncidentModal } from '@/components/CreateIncidentModal';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAuth } from '@/lib/auth-context';
import type { AlertItem, IncidentItem, ReliabilityMetrics, ServiceItem } from '@/lib/types';

export default function WarRoomPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [metrics, setMetrics] = useState<ReliabilityMetrics | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const loadAll = useCallback(async () => {
    const [inc, al, svc, met] = await Promise.all([
      apiFetch<IncidentItem[]>('/incidents'),
      apiFetch<AlertItem[]>('/alerts'),
      apiFetch<ServiceItem[]>('/services'),
      apiFetch<ReliabilityMetrics>('/metrics/reliability'),
    ]);
    setIncidents(inc);
    setAlerts(al);
    setServices(svc);
    setMetrics(met);
  }, []);

  useEffect(() => {
    if (!user) return;
    loadAll();
    const sock = getSocket();
    const handler = () => {
      loadAll();
    };
    sock.on('incident:created', handler);
    sock.on('alert:ingested', handler);
    sock.on('global:update', handler);
    return () => {
      sock.off('incident:created', handler);
      sock.off('alert:ingested', handler);
      sock.off('global:update', handler);
    };
  }, [user, loadAll]);

  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'POSTMORTEM');
  const firingAlerts = alerts.filter((a) => a.status === 'FIRING');
  const canEdit = user?.role !== 'VIEWER';

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Operations War Room</h1>
          <p className="text-sm text-slate-400">Live production incident coordination, alert triage, and service health.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Declare Incident
          </button>
        )}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Incidents</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{metrics?.totals.activeIncidents ?? activeIncidents.length}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Firing Alerts</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-300">{metrics?.totals.firingAlerts ?? firingAlerts.length}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Mean Time to Ack</span>
            <Zap className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{metrics?.reliability.mttaMinutes ?? 0}m</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Mean Time to Resolve</span>
            <Clock className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{metrics?.reliability.mttrMinutes ?? 0}m</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="panel p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Active Incident Queue</h2>
            <Link href="/incidents" className="text-xs text-amber-400 hover:underline">View all ({incidents.length})</Link>
          </div>
          <div className="space-y-3">
            {activeIncidents.length === 0 && <p className="text-sm text-slate-500">All systems nominal. No active incidents.</p>}
            {activeIncidents.map((inc) => (
              <Link key={inc.id} href={`/incidents/${inc.id}`} className="block rounded-lg border border-slate-800 bg-slate-950/70 p-4 transition hover:border-amber-500/40">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-amber-400">{inc.key}</span>
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                  <span className="ml-auto text-xs text-slate-400">{inc.service.name}</span>
                </div>
                <p className="font-medium text-slate-100">{inc.title}</p>
                <p className="mt-1 text-xs text-slate-400">Commander: {inc.commander?.name ?? 'Unassigned'}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Service Health</h2>
            <Link href="/status" className="text-xs text-amber-400 hover:underline">Status Page</Link>
          </div>
          <div className="space-y-2.5">
            {services.map((svc) => (
              <div key={svc.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-200">{svc.name}</p>
                  <p className="text-[11px] text-slate-500">{svc.ownerTeam}</p>
                </div>
                <ServiceStatusBadge status={svc.status} />
              </div>
            ))}
          </div>
          {firingAlerts.length > 0 && (
            <div className="mt-5 border-t border-slate-800 pt-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Unacknowledged Alerts</h3>
              <div className="space-y-2">
                {firingAlerts.slice(0, 3).map((al) => (
                  <Link key={al.id} href="/alerts" className="flex items-center justify-between rounded border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-xs">
                    <span className="truncate font-medium text-slate-200">{al.title}</span>
                    <AlertStatusBadge status={al.status} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {showCreate && (
        <CreateIncidentModal
          services={services}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            loadAll();
          }}
        />
      )}
    </AppShell>
  );
}
