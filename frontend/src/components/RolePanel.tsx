'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { IncidentRole, UserSummary } from '@/lib/types';

interface Props {
  incidentId: string;
  roles: Array<{ id: string; role: IncidentRole; user: UserSummary }>;
  users: UserSummary[];
  canEdit: boolean;
  onUpdated: () => void;
}

const ROLE_LABELS: Array<{ role: IncidentRole; label: string }> = [
  { role: 'COMMANDER', label: 'Incident Commander' },
  { role: 'OPS_LEAD', label: 'Operations Lead' },
  { role: 'COMMS_LEAD', label: 'Communications Lead' },
  { role: 'SCRIBE', label: 'Scribe' },
];

export function RolePanel({ incidentId, roles, users, canEdit, onUpdated }: Props) {
  const [role, setRole] = useState<IncidentRole>('OPS_LEAD');
  const [userId, setUserId] = useState(users[0]?.id || '');
  const [saving, setSaving] = useState(false);

  async function assignRole(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    try {
      await apiFetch(`/incidents/${incidentId}/roles`, {
        method: 'POST',
        body: JSON.stringify({ role, userId }),
      });
      onUpdated();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel p-5" aria-label="Incident Roles">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Command Roles</h2>
      <div className="space-y-2">
        {ROLE_LABELS.map((item) => {
          const assigned = roles.find((r) => r.role === item.role);
          return (
            <div key={item.role} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs">
              <span className="text-slate-400">{item.label}</span>
              <span className="font-medium text-slate-100">{assigned ? assigned.user.name : 'Unassigned'}</span>
            </div>
          );
        })}
      </div>

      {canEdit && users.length > 0 && (
        <form onSubmit={assignRole} className="mt-4 space-y-2 border-t border-slate-800 pt-3">
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="Select role" className="input-field text-xs" value={role} onChange={(e) => setRole(e.target.value as IncidentRole)}>
              {ROLE_LABELS.map((r) => (
                <option key={r.role} value={r.role}>{r.label}</option>
              ))}
            </select>
            <select aria-label="Select responder" className="input-field text-xs" value={userId || users[0].id} onChange={(e) => setUserId(e.target.value)}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={saving} className="btn-secondary w-full text-xs">
            {saving ? 'Assigning...' : 'Assign / Handoff Role'}
          </button>
        </form>
      )}
    </section>
  );
}
