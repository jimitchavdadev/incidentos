'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SeverityBadge, StatusBadge } from '@/components/Badges';
import { IncidentTimeline } from '@/components/IncidentTimeline';
import { RolePanel } from '@/components/RolePanel';
import { RunbookRunner } from '@/components/RunbookRunner';
import { PostmortemPanel } from '@/components/PostmortemPanel';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAuth } from '@/lib/auth-context';
import type { ComponentStatus, IncidentItem, IncidentStatus, RunbookItem, TimelineEntryItem, UserSummary } from '@/lib/types';

const STATUS_FLOW: IncidentStatus[] = ['DETECTED', 'TRIAGED', 'MITIGATING', 'RESOLVED', 'POSTMORTEM'];

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [incident, setIncident] = useState<IncidentItem | null>(null);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [runbooks, setRunbooks] = useState<RunbookItem[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [compStatus, setCompStatus] = useState<ComponentStatus>('DEGRADED');

  const loadIncident = useCallback(async () => {
    const [inc, usr, rbs] = await Promise.all([
      apiFetch<IncidentItem>(`/incidents/${id}`),
      apiFetch<UserSummary[]>('/auth/users'),
      apiFetch<RunbookItem[]>('/runbooks'),
    ]);
    setIncident(inc);
    setUsers(usr);
    setRunbooks(rbs.filter((r) => !r.serviceId || r.serviceId === inc.service.id));
  }, [id]);

  useEffect(() => {
    if (!user) return;
    loadIncident();
    const sock = getSocket();
    sock.emit('incident:join', { incidentId: id });
    const onTimeline = (entry: TimelineEntryItem) => {
      setIncident((prev) =>
        prev && !prev.timeline?.some((t) => t.id === entry.id)
          ? { ...prev, timeline: [...(prev.timeline ?? []), entry] }
          : prev,
      );
    };
    sock.on('timeline:added', onTimeline);
    return () => {
      sock.off('timeline:added', onTimeline);
    };
  }, [user, id, loadIncident]);

  async function transitionStatus(status: IncidentStatus) {
    await apiFetch(`/incidents/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadIncident();
  }

  async function publishPublicUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!incident || !statusMsg.trim()) return;
    await apiFetch('/status-page/updates', {
      method: 'POST',
      body: JSON.stringify({
        incidentId: incident.id,
        serviceId: incident.service.id,
        title: `${incident.key}: ${incident.title}`,
        body: statusMsg,
        componentStatus: compStatus,
        isPublic: true,
      }),
    });
    setStatusMsg('');
    loadIncident();
  }

  const canEdit = user?.role !== 'VIEWER';

  if (!incident) {
    return (
      <AppShell>
        <p className="text-sm text-slate-400">Loading incident war room...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Link href="/incidents" className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Incidents
      </Link>

      <div className="panel mb-6 p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-sm font-bold text-amber-400">{incident.key}</span>
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          <span className="text-xs text-slate-400">Service: {incident.service.name}</span>
        </div>
        <h1 className="text-xl font-bold text-white">{incident.title}</h1>
        {incident.summary && <p className="mt-1.5 text-sm text-slate-300">{incident.summary}</p>}
        {canEdit && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-4">
            {STATUS_FLOW.map((st) => (
              <button
                key={st}
                type="button"
                disabled={incident.status === st}
                onClick={() => transitionStatus(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  incident.status === st
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <IncidentTimeline
            incidentId={incident.id}
            entries={incident.timeline ?? []}
            canEdit={canEdit}
            onAdded={() => loadIncident()}
          />
          <RunbookRunner
            incidentId={incident.id}
            runbooks={runbooks}
            executions={incident.runbookExecs ?? []}
            canEdit={canEdit}
            onToggled={() => loadIncident()}
          />
          <PostmortemPanel
            incidentId={incident.id}
            postmortem={incident.postmortem}
            users={users}
            canEdit={canEdit}
            onSaved={() => loadIncident()}
          />
        </div>

        <div className="space-y-6">
          <RolePanel
            incidentId={incident.id}
            roles={incident.roles ?? []}
            users={users}
            canEdit={canEdit}
            onUpdated={() => loadIncident()}
          />

          {canEdit && (
            <section className="panel p-5" aria-label="Status Page Communication">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Status Broadcast</h2>
                <Link href="/status" className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline">
                  <Globe className="h-3 w-3" /> View
                </Link>
              </div>
              <form onSubmit={publishPublicUpdate} className="space-y-3">
                <select aria-label="Component status" className="input-field text-xs" value={compStatus} onChange={(e) => setCompStatus(e.target.value as ComponentStatus)}>
                  <option value="DEGRADED">DEGRADED</option>
                  <option value="PARTIAL_OUTAGE">PARTIAL_OUTAGE</option>
                  <option value="MAJOR_OUTAGE">MAJOR_OUTAGE</option>
                  <option value="OPERATIONAL">OPERATIONAL</option>
                </select>
                <textarea rows={3} className="input-field text-xs" value={statusMsg} onChange={(e) => setStatusMsg(e.target.value)} placeholder="Customer-facing status update..." required />
                <button type="submit" className="btn-primary w-full text-xs">Publish to Public Status Page</button>
              </form>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  );
}
