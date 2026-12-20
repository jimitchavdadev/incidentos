'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { PostmortemItem, UserSummary } from '@/lib/types';

interface Props {
  incidentId: string;
  postmortem?: PostmortemItem | null;
  users: UserSummary[];
  canEdit: boolean;
  onSaved: () => void;
}

export function PostmortemPanel({ incidentId, postmortem, users, canEdit, onSaved }: Props) {
  const [rootCause, setRootCause] = useState(postmortem?.rootCause || '');
  const [impactSummary, setImpactSummary] = useState(postmortem?.impactSummary || '');
  const [lessonsLearned, setLessonsLearned] = useState(postmortem?.lessonsLearned || '');
  const [status, setStatus] = useState<'DRAFT' | 'IN_REVIEW' | 'PUBLISHED'>(postmortem?.status || 'DRAFT');
  const [actionTitle, setActionTitle] = useState('');
  const [actionOwnerId, setActionOwnerId] = useState(users[0]?.id || '');
  const [saving, setSaving] = useState(false);

  async function savePostmortem(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/postmortems', {
        method: 'POST',
        body: JSON.stringify({ incidentId, status, rootCause, impactSummary, lessonsLearned }),
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  async function addAction(e: React.FormEvent) {
    e.preventDefault();
    if (!postmortem || !actionTitle.trim()) return;
    await apiFetch(`/postmortems/${postmortem.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ title: actionTitle, ownerId: actionOwnerId || users[0]?.id, priority: 'HIGH' }),
    });
    setActionTitle('');
    onSaved();
  }

  return (
    <section className="panel p-5" aria-label="Blameless Postmortem">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Blameless Postmortem</h2>
      <form onSubmit={savePostmortem} className="space-y-3">
        <div>
          <label htmlFor="pm-rc" className="mb-1 block text-xs text-slate-400">Root Cause</label>
          <textarea id="pm-rc" rows={2} disabled={!canEdit} className="input-field" value={rootCause} onChange={(e) => setRootCause(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="pm-imp" className="mb-1 block text-xs text-slate-400">Impact Summary</label>
          <textarea id="pm-imp" rows={2} disabled={!canEdit} className="input-field" value={impactSummary} onChange={(e) => setImpactSummary(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="pm-les" className="mb-1 block text-xs text-slate-400">Lessons Learned</label>
          <input id="pm-les" disabled={!canEdit} className="input-field" value={lessonsLearned} onChange={(e) => setLessonsLearned(e.target.value)} />
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <select aria-label="Postmortem status" className="input-field max-w-[160px]" value={status} onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED')}>
              <option value="DRAFT">DRAFT</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="PUBLISHED">PUBLISHED</option>
            </select>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : postmortem ? 'Update Postmortem' : 'Create Postmortem'}
            </button>
          </div>
        )}
      </form>

      {postmortem && (
        <div className="mt-4 border-t border-slate-800 pt-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Follow-up Action Items</h3>
          <ul className="mb-3 space-y-1.5">
            {(postmortem.actionItems ?? []).map((item) => (
              <li key={item.id} className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs">
                <span>{item.title}</span>
                <span className="font-mono text-slate-400">{item.owner.name} · {item.status}</span>
              </li>
            ))}
          </ul>
          {canEdit && users.length > 0 && (
            <form onSubmit={addAction} className="flex gap-2">
              <input aria-label="New action item" className="input-field text-xs" value={actionTitle} onChange={(e) => setActionTitle(e.target.value)} placeholder="Add remediation action item..." />
              <select aria-label="Action owner" className="input-field max-w-[150px] text-xs" value={actionOwnerId || users[0].id} onChange={(e) => setActionOwnerId(e.target.value)}>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
              <button type="submit" className="btn-secondary text-xs shrink-0">Add</button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
