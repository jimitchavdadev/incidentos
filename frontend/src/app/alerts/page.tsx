'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ArrowUpRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AlertStatusBadge, SeverityBadge } from '@/components/Badges';
import { AlertIntakeModal } from '@/components/AlertIntakeModal';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { AlertItem, IncidentItem, ServiceItem } from '@/lib/types';

export default function AlertsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [showIntake, setShowIntake] = useState(false);

  const loadData = useCallback(async () => {
    const [al, svc] = await Promise.all([
      apiFetch<AlertItem[]>('/alerts'),
      apiFetch<ServiceItem[]>('/services'),
    ]);
    setAlerts(al);
    setServices(svc);
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  async function promoteAlert(alertId: string) {
    const inc = await apiFetch<IncidentItem>(`/alerts/${alertId}/promote`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    router.push(`/incidents/${inc.id}`);
  }

  async function suppressAlert(alertId: string) {
    await apiFetch(`/alerts/${alertId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SUPPRESSED' }),
    });
    loadData();
  }

  const canEdit = user?.role !== 'VIEWER';

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert Intake & Triage</h1>
          <p className="text-sm text-slate-400">Fingerprint-deduplicated webhook alerts from Prometheus, Datadog, and PagerDuty.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowIntake(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Send Alert Webhook
          </button>
        )}
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Alert</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {alerts.map((al) => (
              <tr key={al.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-100">{al.title}</p>
                  <p className="font-mono text-[11px] text-slate-500">fp:{al.fingerprint}</p>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-300">{al.source}</td>
                <td className="px-4 py-3"><SeverityBadge severity={al.severity} /></td>
                <td className="px-4 py-3"><AlertStatusBadge status={al.status} /></td>
                <td className="px-4 py-3 text-slate-300">{al.service.name}</td>
                <td className="px-4 py-3">
                  {al.incident ? (
                    <button type="button" onClick={() => router.push(`/incidents/${al.incident!.id}`)} className="inline-flex items-center gap-1 font-mono text-xs text-amber-400 hover:underline">
                      {al.incident.key} <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  ) : canEdit ? (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => promoteAlert(al.id)} className="btn-primary px-2.5 py-1 text-xs">
                        Escalate
                      </button>
                      {al.status === 'FIRING' && (
                        <button type="button" onClick={() => suppressAlert(al.id)} className="btn-secondary px-2.5 py-1 text-xs">
                          Suppress
                        </button>
                      )}
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showIntake && (
        <AlertIntakeModal
          services={services}
          onClose={() => setShowIntake(false)}
          onIngested={() => {
            setShowIntake(false);
            loadData();
          }}
        />
      )}
    </AppShell>
  );
}
