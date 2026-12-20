'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { IncidentItem, ServiceItem, Severity } from '@/lib/types';

interface Props {
  services: ServiceItem[];
  onClose: () => void;
  onCreated: (inc: IncidentItem) => void;
}

export function CreateIncidentModal({ services, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [severity, setSeverity] = useState<Severity>('SEV2');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [impactScope, setImpactScope] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) {
      setError('Incident title must be at least 3 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await apiFetch<IncidentItem>('/incidents', {
        method: 'POST',
        body: JSON.stringify({ title, summary, severity, serviceId, impactScope }),
      });
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to declare incident');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Declare Incident">
      <div className="panel w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Declare Production Incident</h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-sm text-rose-300">{error}</p>}
          <div>
            <label htmlFor="inc-title" className="mb-1 block text-xs font-medium text-slate-300">Incident Title</label>
            <input id="inc-title" className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Checkout API latency spike above 2.5s" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="inc-sev" className="mb-1 block text-xs font-medium text-slate-300">Severity</label>
              <select id="inc-sev" className="input-field" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
                <option value="SEV1">SEV1 (Critical)</option>
                <option value="SEV2">SEV2 (Major)</option>
                <option value="SEV3">SEV3 (Moderate)</option>
                <option value="SEV4">SEV4 (Minor)</option>
              </select>
            </div>
            <div>
              <label htmlFor="inc-svc" className="mb-1 block text-xs font-medium text-slate-300">Impacted Service</label>
              <select id="inc-svc" className="input-field" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="inc-impact" className="mb-1 block text-xs font-medium text-slate-300">Customer Impact Scope</label>
            <input id="inc-impact" className="input-field" value={impactScope} onChange={(e) => setImpactScope(e.target.value)} placeholder="e.g., 15% of EU checkout requests failing" />
          </div>
          <div>
            <label htmlFor="inc-summary" className="mb-1 block text-xs font-medium text-slate-300">Initial Summary</label>
            <textarea id="inc-summary" rows={3} className="input-field" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Observed symptoms and initial telemetry..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Declaring...' : 'Declare Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
