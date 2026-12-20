'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SeverityBadge, StatusBadge } from '@/components/Badges';
import { CreateIncidentModal } from '@/components/CreateIncidentModal';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { IncidentItem, ServiceItem } from '@/lib/types';

export default function IncidentsPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (severityFilter) params.set('severity', severityFilter);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const [inc, svc] = await Promise.all([
      apiFetch<IncidentItem[]>(`/incidents${qs}`),
      apiFetch<ServiceItem[]>('/services'),
    ]);
    setIncidents(inc);
    setServices(svc);
  }, [statusFilter, severityFilter]);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Incidents Directory</h1>
          <p className="text-sm text-slate-400">Filter and coordinate active and historical incidents.</p>
        </div>
        {user?.role !== 'VIEWER' && (
          <button type="button" onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Declare Incident
          </button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <select aria-label="Filter by status" className="input-field max-w-[180px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="DETECTED">DETECTED</option>
          <option value="TRIAGED">TRIAGED</option>
          <option value="MITIGATING">MITIGATING</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="POSTMORTEM">POSTMORTEM</option>
        </select>
        <select aria-label="Filter by severity" className="input-field max-w-[160px]" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="">All Severities</option>
          <option value="SEV1">SEV1</option>
          <option value="SEV2">SEV2</option>
          <option value="SEV3">SEV3</option>
          <option value="SEV4">SEV4</option>
        </select>
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Key</th>
              <th className="px-4 py-3">Incident</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Commander</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {incidents.map((inc) => (
              <tr key={inc.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 font-mono text-xs font-bold text-amber-400">
                  <Link href={`/incidents/${inc.id}`} className="hover:underline">{inc.key}</Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/incidents/${inc.id}`} className="font-medium text-slate-100 hover:text-amber-300">{inc.title}</Link>
                </td>
                <td className="px-4 py-3"><SeverityBadge severity={inc.severity} /></td>
                <td className="px-4 py-3"><StatusBadge status={inc.status} /></td>
                <td className="px-4 py-3 text-slate-300">{inc.service.name}</td>
                <td className="px-4 py-3 text-slate-400">{inc.commander?.name ?? 'Unassigned'}</td>
              </tr>
            ))}
            {incidents.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No incidents match the selected filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <CreateIncidentModal
          services={services}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            loadData();
          }}
        />
      )}
    </AppShell>
  );
}
